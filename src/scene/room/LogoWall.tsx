import { useLayoutEffect, useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import { AdditiveBlending, Color, MeshBasicMaterial, MeshStandardMaterial, Object3D, SRGBColorSpace, type InstancedMesh, type PointLight, type SpotLight, type Texture } from 'three'
import { radialGlow, slatWood, wordmark, wordmarkLit } from '../tex'
import { mixNum, useThemed } from '../theme'
import { Hotspot, ROOM } from './parts'

const { D, H } = ROOM
const BACK = -D / 2
/** The slat panel spans x ∈ [-PANEL, PANEL]. */
export const PANEL = 1.1
const WARM = new Color('#ffad3b')
const LOGO_Y = 2.2
const WORD_Y = 1.62

/** Additive glow material whose strength follows the theme (strong at night, faint by day). */
export function useGlow(map: Texture, color: string, night: number, day: number) {
  const mat = useMemo(
    () => new MeshBasicMaterial({ map, color, transparent: true, opacity: night, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
    [map, color, night],
  )
  useThemed(
    (m) => {
      mat.opacity = mixNum(night, day, m)
    },
    [mat, night, day],
  )
  return mat
}

function Slats() {
  const ref = useRef<InstancedMesh>(null)
  const count = 36
  const pitch = (PANEL * 2) / count
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new Object3D()
    const c = new Color()
    for (let i = 0; i < count; i++) {
      o.position.set(-PANEL + pitch * (i + 0.5), H / 2, BACK + 0.02 + 0.012)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      const v = 0.82 + ((i * 37) % 11) / 40
      m.setColorAt(i, c.setRGB(v, v * 0.97, v * 0.94))
    }
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [pitch])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow receiveShadow>
      <boxGeometry args={[pitch * 0.56, H, 0.024]} />
      <meshStandardMaterial map={slatWood()} roughness={0.62} />
    </instancedMesh>
  )
}

/** Warm LED strips hidden at the panel edges, with real spotlights grazing the slats and the wall. */
function EdgeLights() {
  const strip = useMemo(() => new MeshBasicMaterial({ toneMapped: false }), [])
  const left = useRef<SpotLight>(null)
  const right = useRef<SpotLight>(null)
  useLayoutEffect(() => {
    ;[left.current, right.current].forEach((l, i) => {
      if (!l) return
      const s = i === 0 ? -1 : 1
      l.target.position.set(s * (PANEL - 0.25), 0.15, BACK + 0.03)
      l.target.updateMatrixWorld()
    })
  }, [])
  useThemed((m) => {
    strip.color.copy(WARM).multiplyScalar(mixNum(4, 1.6, m))
    const v = mixNum(5, 1.4, m)
    if (left.current) left.current.intensity = v
    if (right.current) right.current.intensity = v
  })
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (PANEL + 0.006), H / 2, BACK + 0.018]} material={strip}>
          <boxGeometry args={[0.008, H - 0.04, 0.008]} />
        </mesh>
      ))}
      <mesh position={[0, H - 0.005, BACK + 0.012]} material={strip}>
        <boxGeometry args={[PANEL * 2, 0.008, 0.008]} />
      </mesh>
      {[-1, 1].map((s) => (
        <spotLight
          key={s}
          ref={s < 0 ? left : right}
          position={[s * (PANEL + 0.03), H - 0.05, BACK + 0.08]}
          angle={0.6}
          penumbra={1}
          distance={3.4}
          decay={2}
          color="#ffb04a"
        />
      ))}
    </group>
  )
}

/** The round line-art portrait, backlit. */
function LogoSign() {
  const logo = useTexture('brand/avatar.webp')
  logo.colorSpace = SRGBColorSpace
  logo.anisotropy = 8
  const halo = useGlow(radialGlow(), '#ffc21f', 0.7, 0.14)
  const face = useMemo(() => new MeshStandardMaterial({ map: logo, emissiveMap: logo, emissive: '#ffffff', roughness: 0.55 }), [logo])
  useThemed(
    (m) => {
      face.emissiveIntensity = mixNum(0.26, 0.06, m)
    },
    [face],
  )
  return (
    <group position={[0, LOGO_Y, BACK + 0.07]}>
      <mesh position-z={-0.024} material={halo}>
        <planeGeometry args={[1.45, 1.45]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.03, 96]} />
        <meshStandardMaterial color="#121212" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position-z={0.0155} material={face}>
        <circleGeometry args={[0.375, 96]} />
      </mesh>
    </group>
  )
}

/** KΛDΣR letters. Night: dark letters, backlit by a yellow halo (as in the photo).
 *  Day: the faces light up in glowing yellow, like an illuminated sign. */
const SIGN_YELLOW = new Color('#f6d838')

function Wordmark() {
  const face = wordmark(false)
  const glow = useGlow(wordmark(true), '#ffbe2e', 0.95, 0.9)
  const lit = useMemo(
    () => new MeshBasicMaterial({ map: wordmarkLit(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    [],
  )
  useThemed(
    (m) => {
      lit.opacity = m
      lit.visible = m > 0.002
      lit.color.copy(SIGN_YELLOW).multiplyScalar(mixNum(1, 1.55, m))
    },
    [lit],
  )
  const layers = [0, 1, 2, 3, 4, 5]
  return (
    <group position={[0, WORD_Y, BACK + 0.058]}>
      <mesh position-z={-0.012} material={glow}>
        <planeGeometry args={[1.7, 0.465]} />
      </mesh>
      {layers.map((i) => (
        <mesh key={i} position-z={i * 0.004}>
          <planeGeometry args={[1.7, 0.465]} />
          <meshStandardMaterial map={face} alphaTest={0.5} roughness={0.5} metalness={0.2} color={i === layers.length - 1 ? '#3a3a3a' : '#262626'} />
        </mesh>
      ))}
      <mesh position-z={layers.length * 0.004 + 0.0006} material={lit}>
        <planeGeometry args={[1.7, 0.465]} />
      </mesh>
    </group>
  )
}

/** The ٢١٣ (213wear) sign on the back wall, left of the panel. */
export function Sign213() {
  const mark = useTexture('brand/213-mark-white.png')
  mark.colorSpace = SRGBColorSpace
  mark.anisotropy = 8
  const halo = useGlow(radialGlow(), '#ffb347', 0.28, 0.05)
  return (
    <group position={[-1.82, 1.95, BACK + 0.02]}>
      <mesh position-z={-0.015} material={halo}>
        <planeGeometry args={[0.95, 0.95]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.29, 0.29, 0.025, 72]} />
        <meshStandardMaterial color="#0d0d0d" roughness={0.5} />
      </mesh>
      <mesh position-z={0.0128}>
        <ringGeometry args={[0.262, 0.276, 96]} />
        <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.35} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position-z={0.0132}>
        <planeGeometry args={[0.34, 0.34 * (247 / 472)]} />
        <meshStandardMaterial map={mark} transparent alphaTest={0.1} emissive="#ffffff" emissiveMap={mark} emissiveIntensity={0.25} roughness={0.6} />
      </mesh>
    </group>
  )
}

/** One warm light between the logo and the letters lights the slats around them. */
function SignLight() {
  const ref = useRef<PointLight>(null)
  useThemed((m) => {
    if (ref.current) ref.current.intensity = mixNum(2.2, 0.6, m)
  })
  return <pointLight ref={ref} position={[0, 1.92, BACK + 0.07]} color="#ffc23a" distance={2.4} decay={2} />
}

export function LogoWall() {
  return (
    <group>
      {/* black felt backing */}
      <mesh position={[0, H / 2, BACK + 0.01]} receiveShadow>
        <boxGeometry args={[PANEL * 2, H, 0.02]} />
        <meshStandardMaterial color="#0b0b0b" roughness={0.95} />
      </mesh>
      <Slats />
      <EdgeLights />
      <SignLight />
      <Hotspot id="design" label="The KΛDΣR identity · Design">
        <LogoSign />
        <Wordmark />
      </Hotspot>
      <Hotspot id="wear" label="٢١٣ · 213wear">
        <Sign213 />
      </Hotspot>
    </group>
  )
}
