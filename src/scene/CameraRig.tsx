import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { journey } from '../lib/journey'
import { fx } from '../lib/fx'
import { prefersReducedMotion } from '../lib/env'
import { useStore } from '../store/useStore'
import { SCREEN } from './room/Desk'

type V3 = [number, number, number]
type Key = { pos: V3; look: V3; shift: [number, number] }

/** True while the camera is still travelling (the canvas keeps drawing until it settles). */
export const rig = { moving: true }

/**
 * One camera shot per stop: 0 intro, then films, photos, clubs, design, 213wear, security, contact.
 * `shift` slides the picture sideways (fraction of the screen) to leave room for the text panel.
 */
const DESKTOP: Key[] = [
  { pos: [0.05, 1.42, 2.4], look: [0.05, 1.34, -2.5], shift: [0, 0] },
  { pos: [2.05, 1.62, 1.75], look: [0.4, 1.0, -1.55], shift: [0.17, 0] },
  { pos: [0.62, 1.74, -0.9], look: [2.5, 1.96, -0.95], shift: [0.2, 0] },
  { pos: [1.52, 1.25, -0.86], look: [2.5, 1.15, -0.86], shift: [0.2, 0] },
  { pos: [0.0, 1.8, -0.25], look: [0.0, 1.82, -2.5], shift: [-0.2, 0] },
  { pos: [0.3, 1.52, 0.62], look: [-2.0, 1.4, -1.15], shift: [-0.2, 0] },
  { pos: [0.3, 1.3, -0.84], look: [0.3, 1.08, -2.35], shift: [0.18, 0] },
  { pos: [2.12, 2.18, 2.12], look: [-0.45, 0.98, -1.4], shift: [0.18, 0] },
]

const LIMIT = { x: 2.32, zMin: -2.3, zMax: 2.4, yMin: 0.4, yMax: 2.6 }

/** Phones: no side panel, so pull back a little and lift the picture above the text. */
function portrait(k: Key, i: number): Key {
  const p = new Vector3(...k.pos)
  const l = new Vector3(...k.look)
  if (i > 0) p.sub(l).multiplyScalar(1.22).add(l)
  p.x = MathUtils.clamp(p.x, -LIMIT.x, LIMIT.x)
  p.y = MathUtils.clamp(p.y, LIMIT.yMin, LIMIT.yMax)
  p.z = MathUtils.clamp(p.z, LIMIT.zMin, LIMIT.zMax)
  return { pos: p.toArray() as V3, look: k.look, shift: [0, i === 0 ? 0.12 : 0.2] }
}

export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)
  const reduced = useMemo(prefersReducedMotion, [])
  const cur = useRef({ pos: new Vector3(...DESKTOP[0].pos).add(new Vector3(0, 0.05, 0.12)), look: new Vector3(...DESKTOP[0].look), sx: 0, sy: 0 })
  const tmp = useMemo(() => ({ p: new Vector3(), l: new Vector3(), a: new Vector3(), right: new Vector3() }), [])

  useFrame((state, dt) => {
    dt = Math.min(dt, 1 / 20)
    fx.glitch = Math.max(0, fx.glitch - dt * 1.4)

    const aspect = size.width / size.height
    const isPortrait = aspect < 0.85
    const fov = isPortrait ? 64 : 50
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const keys = isPortrait ? DESKTOP.map(portrait) : DESKTOP
    const launching = useStore.getState().launching
    const c = cur.current

    let sx = 0
    let sy = 0
    if (launching) {
      // fly into the main monitor until its screen covers the view
      const half = MathUtils.degToRad(fov / 2)
      const dh = SCREEN.h / 2 / Math.tan(half)
      const dw = SCREEN.w / 2 / (Math.tan(half) * aspect)
      const d = Math.min(dh, dw) * 0.92
      tmp.p.set(SCREEN.x, SCREEN.y, SCREEN.z + d)
      tmp.l.set(SCREEN.x, SCREEN.y, SCREEN.z)
    } else {
      const t = Math.min(keys.length - 1, Math.max(0, journey.t))
      const i = Math.min(keys.length - 2, Math.floor(t))
      const f = t - i
      const A = keys[i]
      const B = keys[i + 1]
      tmp.p.set(...A.pos).lerp(tmp.a.set(...B.pos), f)
      // lift the path a little between stops so the move feels like a camera on a crane
      tmp.p.y += Math.sin(f * Math.PI) * 0.18
      tmp.l.set(...A.look).lerp(tmp.a.set(...B.look), f)
      sx = A.shift[0] + (B.shift[0] - A.shift[0]) * f
      sy = A.shift[1] + (B.shift[1] - A.shift[1]) * f

      // pointer parallax, smaller up close
      if (!reduced) {
        const dist = tmp.p.distanceTo(tmp.l)
        const amt = Math.min(0.12, dist * 0.025)
        tmp.right.subVectors(tmp.l, tmp.p).cross(camera.up).normalize()
        tmp.p.addScaledVector(tmp.right, state.pointer.x * amt)
        tmp.p.y += state.pointer.y * amt * 0.5
      }
    }

    const speed = launching ? 3.2 : 4
    const k = reduced ? 1 : 1 - Math.exp(-dt * speed)
    rig.moving =
      c.pos.distanceToSquared(tmp.p) > 1e-7 || c.look.distanceToSquared(tmp.l) > 1e-7 || Math.abs(c.sx - sx) > 2e-4 || Math.abs(c.sy - sy) > 2e-4
    c.pos.lerp(tmp.p, k)
    c.look.lerp(tmp.l, k)
    c.sx += (sx - c.sx) * k
    c.sy += (sy - c.sy) * k

    camera.position.copy(c.pos)
    camera.lookAt(c.look)
    if (fx.glitch > 0.01) {
      camera.position.x += (Math.random() - 0.5) * fx.glitch * 0.012
      camera.position.y += (Math.random() - 0.5) * fx.glitch * 0.012
    }
    const w = size.width
    const h = size.height
    camera.setViewOffset(w, h, -c.sx * w, c.sy * h, w, h)
  })

  return null
}
