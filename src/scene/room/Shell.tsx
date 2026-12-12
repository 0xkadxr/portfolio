import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, MeshBasicMaterial, MeshStandardMaterial, Object3D, Path, Shape, type InstancedMesh, type SpotLight } from 'three'
import { cityDay, cityNight, floorPlanks, plaster } from '../tex'
import { mixNum, useThemed } from '../theme'
import { Box, ROOM, Rod, type V3 } from './parts'

const { W, D, H } = ROOM
const TRIM = '#d6d1c7'

/** A wall as a flat shape (with optional rectangular holes) in its own XY plane. UVs are in meters. */
function wallShape(w: number, h: number, holes: [number, number, number, number][] = []) {
  const s = new Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(w / 2, h)
  s.lineTo(-w / 2, h)
  s.closePath()
  holes.forEach(([x0, y0, x1, y1]) => {
    const p = new Path()
    p.moveTo(x0, y0)
    p.lineTo(x0, y1)
    p.lineTo(x1, y1)
    p.lineTo(x1, y0)
    p.closePath()
    s.holes.push(p)
  })
  return s
}

// window on the left wall, in world z / y
export const WINDOW = { z0: 0.6, z1: 2.2, y0: 0.82, y1: 2.42 }
// door on the front wall, in world x / y
const DOOR = { x0: 0.75, x1: 1.65, y1: 2.12 }

const WALL_NIGHT = new Color('#2f2f2f')
const WALL_DAY = new Color('#f6f3ed')
const CEIL_NIGHT = new Color('#3a3835')
const CEIL_DAY = new Color('#f4f1eb')

function Blinds() {
  const ref = useRef<InstancedMesh>(null)
  const count = 44
  const span = WINDOW.y1 - WINDOW.y0 - 0.08
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new Object3D()
    for (let i = 0; i < count; i++) {
      o.position.set(0, WINDOW.y1 - 0.08 - (i + 0.5) * (span / count), 0)
      o.rotation.set(0, 0, 0.72)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }, [span])
  const zc = (WINDOW.z0 + WINDOW.z1) / 2
  const zw = WINDOW.z1 - WINDOW.z0 - 0.04
  return (
    <group position={[-W / 2 + 0.07, 0, zc]}>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow>
        <boxGeometry args={[0.0025, span / count + 0.006, zw]} />
        <meshStandardMaterial color="#3d3f41" roughness={0.45} metalness={0.4} />
      </instancedMesh>
      <Box size={[0.05, 0.05, zw + 0.02]} position={[0, WINDOW.y1 - 0.05, 0]} color="#2c2e30" roughness={0.5} metalness={0.3} />
      {[-0.5, 0, 0.5].map((z) => (
        <Rod key={z} from={[0.012, WINDOW.y0 + 0.02, z]} to={[0.012, WINDOW.y1 - 0.08, z]} r={0.0012} color="#5a5c5e" shadow={false} />
      ))}
    </group>
  )
}

function Window() {
  const night = useMemo(() => new MeshBasicMaterial({ map: cityNight(), transparent: true }), [])
  const day = useMemo(() => new MeshBasicMaterial({ map: cityDay(), transparent: true, depthWrite: false }), [])
  useThemed((m) => {
    night.opacity = 1 - m
    day.opacity = m
    night.visible = m < 0.999
    day.visible = m > 0.001
  })
  const zc = (WINDOW.z0 + WINDOW.z1) / 2
  const yc = (WINDOW.y0 + WINDOW.y1) / 2
  const zw = WINDOW.z1 - WINDOW.z0
  const yh = WINDOW.y1 - WINDOW.y0
  const x = -W / 2
  return (
    <group>
      {/* reveal (wall thickness) */}
      <Box size={[0.16, 0.02, zw]} position={[x - 0.08, WINDOW.y1, zc]} color="#202020" />
      <Box size={[0.16, 0.02, zw]} position={[x - 0.08, WINDOW.y0, zc]} color="#202020" />
      <Box size={[0.16, yh, 0.02]} position={[x - 0.08, yc, WINDOW.z0]} color="#202020" />
      <Box size={[0.16, yh, 0.02]} position={[x - 0.08, yc, WINDOW.z1]} color="#202020" />
      {/* frame + mullion */}
      <Box size={[0.05, 0.05, zw]} position={[x - 0.14, WINDOW.y1 - 0.025, zc]} color={TRIM} roughness={0.5} />
      <Box size={[0.05, 0.05, zw]} position={[x - 0.14, WINDOW.y0 + 0.025, zc]} color={TRIM} roughness={0.5} />
      <Box size={[0.05, yh, 0.04]} position={[x - 0.14, yc, zc]} color={TRIM} roughness={0.5} />
      {/* sill */}
      <Box size={[0.12, 0.03, zw + 0.12]} position={[x + 0.04, WINDOW.y0 - 0.015, zc]} color={TRIM} roughness={0.45} />
      {/* the view outside: night city or daytime Béjaïa */}
      <mesh position={[x - 1.1, 1.55, zc]} rotation-y={Math.PI / 2} material={night}>
        <planeGeometry args={[4.2, 3]} />
      </mesh>
      <mesh position={[x - 1.09, 1.55, zc]} rotation-y={Math.PI / 2} material={day}>
        <planeGeometry args={[4.2, 3]} />
      </mesh>
      <Blinds />
    </group>
  )
}

/** Ceiling track with three real spotlights aimed at the framed photos. */
export const FRAME_Z = [-0.72, -1.32, -1.92]

function TrackSpot({ at, target }: { at: V3; target: V3 }) {
  const head = useRef<Object3D>(null)
  const light = useRef<SpotLight>(null)
  useLayoutEffect(() => {
    head.current?.lookAt(...target)
    if (light.current) {
      light.current.target.position.set(...target)
      light.current.target.updateMatrixWorld()
    }
  }, [target])
  useThemed((m) => {
    if (light.current) light.current.intensity = mixNum(7, 1.5, m)
  })
  return (
    <group position={at}>
      <Box size={[0.03, 0.06, 0.03]} position={[0, -0.03, 0]} color="#0f0f0f" roughness={0.4} metalness={0.4} shadow={false} />
      <group ref={head} position={[0, -0.07, 0]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.032, 0.04, 0.12, 20]} />
          <meshStandardMaterial color="#0f0f0f" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position-z={0.061}>
          <circleGeometry args={[0.03, 20]} />
          <meshBasicMaterial color="#fff1d0" toneMapped={false} />
        </mesh>
      </group>
      <spotLight ref={light} position={[0, -0.08, 0]} angle={0.3} penumbra={0.65} distance={4} decay={2} color="#ffe0ad" />
    </group>
  )
}

export function Shell() {
  const wallMat = useMemo(() => new MeshStandardMaterial({ map: plaster(), roughness: 0.94 }), [])
  // the left wall also blocks the sun, so daylight only comes in through the window
  const leftMat = useMemo(() => new MeshStandardMaterial({ map: plaster(), roughness: 0.94 }), [])
  const ceilMat = useMemo(() => new MeshStandardMaterial({ roughness: 0.95 }), [])
  useThemed((m) => {
    wallMat.color.lerpColors(WALL_NIGHT, WALL_DAY, m)
    leftMat.color.copy(wallMat.color)
    ceilMat.color.lerpColors(CEIL_NIGHT, CEIL_DAY, m)
  })
  const floor = floorPlanks()

  const back = useMemo(() => wallShape(W, H), [])
  const side = useMemo(() => wallShape(D, H), [])
  // left wall: local x = -world z (see rotation below)
  const left = useMemo(() => wallShape(D, H, [[-WINDOW.z1, WINDOW.y0, -WINDOW.z0, WINDOW.y1]]), [])
  const front = useMemo(() => wallShape(W, H, [[-DOOR.x1, 0.002, -DOOR.x0, DOOR.y1]]), [])

  return (
    <group>
      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={floor} roughness={0.42} envMapIntensity={1.4} />
      </mesh>
      {/* ceiling */}
      <mesh rotation-x={Math.PI / 2} position-y={H} material={ceilMat}>
        <planeGeometry args={[W, D]} />
      </mesh>

      {/* walls */}
      <mesh position={[0, 0, -D / 2]} material={wallMat} receiveShadow>
        <shapeGeometry args={[back]} />
      </mesh>
      <mesh position={[-W / 2, 0, 0]} rotation-y={Math.PI / 2} material={leftMat} receiveShadow castShadow>
        <shapeGeometry args={[left]} />
      </mesh>
      <mesh position={[W / 2, 0, 0]} rotation-y={-Math.PI / 2} material={wallMat} receiveShadow>
        <shapeGeometry args={[side]} />
      </mesh>
      <mesh position={[0, 0, D / 2]} rotation-y={Math.PI} material={wallMat} receiveShadow>
        <shapeGeometry args={[front]} />
      </mesh>

      {/* door (front wall, mostly behind the camera) */}
      <group position={[(DOOR.x0 + DOOR.x1) / 2, 0, D / 2]}>
        <Box size={[DOOR.x1 - DOOR.x0 - 0.04, DOOR.y1 - 0.02, 0.04]} position={[0, (DOOR.y1 - 0.02) / 2, 0.03]} color="#1d1c1b" roughness={0.7} />
        <Box size={[0.05, DOOR.y1, 0.06]} position={[-(DOOR.x1 - DOOR.x0) / 2, DOOR.y1 / 2, -0.01]} color={TRIM} />
        <Box size={[0.05, DOOR.y1, 0.06]} position={[(DOOR.x1 - DOOR.x0) / 2, DOOR.y1 / 2, -0.01]} color={TRIM} />
        <Box size={[DOOR.x1 - DOOR.x0 + 0.05, 0.05, 0.06]} position={[0, DOOR.y1, -0.01]} color={TRIM} />
        <Rod from={[0.33, 1.0, -0.02]} to={[0.2, 1.0, -0.02]} r={0.01} color="#8d8b86" metalness={0.9} roughness={0.3} />
      </group>

      {/* baseboards */}
      {[
        [[-1.8, 0.04, -D / 2 + 0.007], [1.4, 0.08, 0.014]],
        [[1.8, 0.04, -D / 2 + 0.007], [1.4, 0.08, 0.014]],
        [[W / 2 - 0.007, 0.04, 0], [0.014, 0.08, D]],
        [[-W / 2 + 0.007, 0.04, 0], [0.014, 0.08, D]],
      ].map(([p, s], i) => (
        <Box key={i} position={p as V3} size={s as V3} color={TRIM} roughness={0.55} shadow={false} />
      ))}

      <Window />

      {/* ceiling track with three spots on the photo frames */}
      <Box size={[0.035, 0.03, 1.75]} position={[-1.4, H - 0.015, -1.32]} color="#0e0e0e" roughness={0.4} metalness={0.4} shadow={false} />
      {FRAME_Z.map((z) => (
        <TrackSpot key={z} at={[-1.4, H - 0.03, z]} target={[-W / 2, 1.9, z]} />
      ))}
    </group>
  )
}
