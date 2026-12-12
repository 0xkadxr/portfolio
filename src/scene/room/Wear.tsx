import { useMemo } from 'react'
import { RoundedBox, useTexture } from '@react-three/drei'
import { DoubleSide, ExtrudeGeometry, PlaneGeometry, SRGBColorSpace, Shape, type Texture } from 'three'
import { grayscaleOf, monsteraLeaf } from '../tex'
import { FRAME_Z } from './Shell'
import { Box, Hotspot, ROOM, Rod, type V3 } from './parts'

const { W } = ROOM
const RACK_X = -1.95
const RAIL_Y = 1.66

// ───────────────────────── Framed black-and-white photos ─────────────────────────
function Frame({ z, map }: { z: number; map: Texture }) {
  const fw = 0.44
  const fh = 0.6
  const b = 0.024
  return (
    <group position={[-W / 2 + 0.016, 1.9, z]} rotation-y={Math.PI / 2}>
      <Box size={[fw, b, 0.03]} position={[0, fh / 2 - b / 2, 0]} color="#0c0c0c" roughness={0.35} />
      <Box size={[fw, b, 0.03]} position={[0, -fh / 2 + b / 2, 0]} color="#0c0c0c" roughness={0.35} />
      <Box size={[b, fh, 0.03]} position={[-fw / 2 + b / 2, 0, 0]} color="#0c0c0c" roughness={0.35} />
      <Box size={[b, fh, 0.03]} position={[fw / 2 - b / 2, 0, 0]} color="#0c0c0c" roughness={0.35} />
      <mesh position-z={0.004} receiveShadow>
        <planeGeometry args={[fw - b * 2, fh - b * 2]} />
        <meshStandardMaterial color="#ebe7de" roughness={0.9} />
      </mesh>
      <mesh position-z={0.005}>
        <planeGeometry args={[0.3, 0.42]} />
        <meshStandardMaterial map={map} roughness={0.75} />
      </mesh>
    </group>
  )
}

/** Left-wall gallery, printed black and white: two 213wear tees and my portrait (nearest the back corner). */
const GALLERY = [
  { src: 'work/tee-soulmates.webp', key: 'bw-soulmates' },
  { src: 'work/tee-serpent.webp', key: 'bw-serpent' },
  // low-key studio portrait: lift it instead of adding contrast, so the face reads on the wall
  { src: 'work/kader-portrait.webp', key: 'bw-portrait', filter: 'grayscale(1) contrast(1.05) brightness(1.2)' },
]

function Frames() {
  const photos = useTexture(GALLERY.map((g) => g.src))
  const maps = useMemo(() => photos.map((t, i) => grayscaleOf(GALLERY[i].key, t.image as HTMLImageElement, 384, 538, GALLERY[i].filter)), [photos])
  return (
    <>
      {FRAME_Z.map((z, i) => (
        <Frame key={z} z={z} map={maps[i]} />
      ))}
    </>
  )
}

// ───────────────────────── Clothes ─────────────────────────
function teeShape() {
  const s = new Shape()
  s.moveTo(-0.075, 0)
  s.lineTo(-0.2, -0.03)
  s.lineTo(-0.34, -0.15)
  s.lineTo(-0.28, -0.255)
  s.lineTo(-0.225, -0.205)
  s.lineTo(-0.236, -0.72)
  s.quadraticCurveTo(0, -0.735, 0.236, -0.72)
  s.lineTo(0.225, -0.205)
  s.lineTo(0.28, -0.255)
  s.lineTo(0.34, -0.15)
  s.lineTo(0.2, -0.03)
  s.lineTo(0.075, 0)
  s.quadraticCurveTo(0, -0.085, -0.075, 0)
  return s
}

function hoodieShape() {
  const s = new Shape()
  s.moveTo(-0.09, 0.02)
  s.lineTo(-0.22, -0.03)
  s.quadraticCurveTo(-0.3, -0.06, -0.3, -0.15)
  s.lineTo(-0.305, -0.66)
  s.lineTo(-0.25, -0.69)
  s.lineTo(-0.246, -0.76)
  s.quadraticCurveTo(0, -0.775, 0.246, -0.76)
  s.lineTo(0.25, -0.69)
  s.lineTo(0.305, -0.66)
  s.lineTo(0.3, -0.15)
  s.quadraticCurveTo(0.3, -0.06, 0.22, -0.03)
  s.lineTo(0.09, 0.02)
  s.quadraticCurveTo(0.11, 0.17, 0, 0.18)
  s.quadraticCurveTo(-0.11, 0.17, -0.09, 0.02)
  return s
}

function useGarments() {
  return useMemo(() => {
    const opts = { depth: 0.02, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.008, bevelSegments: 2, curveSegments: 8 }
    const tee = new ExtrudeGeometry(teeShape(), opts)
    tee.translate(0, 0, -0.01)
    const hoodie = new ExtrudeGeometry(hoodieShape(), opts)
    hoodie.translate(0, 0, -0.01)
    return { tee, hoodie }
  }, [])
}

function Hanger() {
  return (
    <group>
      <Box size={[0.2, 0.014, 0.012]} position={[-0.098, -0.018, 0]} rotation={[0, 0, 0.19]} color="#8a6a46" roughness={0.5} shadow={false} />
      <Box size={[0.2, 0.014, 0.012]} position={[0.098, -0.018, 0]} rotation={[0, 0, -0.19]} color="#8a6a46" roughness={0.5} shadow={false} />
      <Rod from={[0, 0, 0]} to={[0, 0.05, 0]} r={0.0028} color="#8f8d88" metalness={0.9} roughness={0.3} shadow={false} />
      <mesh position={[0, 0.072, 0]}>
        <torusGeometry args={[0.02, 0.0028, 8, 20, Math.PI * 1.25]} />
        <meshStandardMaterial color="#8f8d88" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  )
}

const CLOTHES: { z: number; kind: 'tee' | 'hoodie'; color: string; rot: number; print?: boolean }[] = [
  { z: -0.46, kind: 'tee', color: '#121213', rot: 0.04, print: true },
  { z: -0.62, kind: 'tee', color: '#6c6b68', rot: -0.06 },
  { z: -0.78, kind: 'tee', color: '#2d2d2e', rot: 0.07 },
  { z: -0.94, kind: 'tee', color: '#22332a', rot: -0.03 },
  { z: -1.1, kind: 'tee', color: '#0f0f10', rot: 0.05 },
  { z: -1.32, kind: 'hoodie', color: '#141415', rot: -0.06 },
  { z: -1.56, kind: 'hoodie', color: '#1c1c1d', rot: 0.03 },
]

function Rack() {
  const g = useGarments()
  const mark = useTexture('brand/213-mark-white.png')
  mark.colorSpace = SRGBColorSpace
  const ends = [-0.3, -1.86]
  return (
    <group>
      {ends.map((z) => (
        <group key={z}>
          <Rod from={[RACK_X, 0.02, z]} to={[RACK_X, RAIL_Y + 0.02, z]} r={0.012} color="#111" />
          <Box size={[0.46, 0.03, 0.04]} position={[RACK_X, 0.015, z]} color="#111" roughness={0.4} metalness={0.5} />
        </group>
      ))}
      <Rod from={[RACK_X, RAIL_Y, ends[0] + 0.02]} to={[RACK_X, RAIL_Y, ends[1] - 0.02]} r={0.012} color="#111" />
      {/* low shelf */}
      <Box size={[0.36, 0.014, 1.52]} position={[RACK_X, 0.13, (ends[0] + ends[1]) / 2]} color="#141414" roughness={0.5} metalness={0.4} />

      {CLOTHES.map((c) => (
        <group key={c.z} position={[RACK_X, RAIL_Y - 0.075, c.z]} rotation-y={c.rot}>
          <Hanger />
          <mesh geometry={c.kind === 'tee' ? g.tee : g.hoodie} castShadow receiveShadow>
            <meshStandardMaterial color={c.color} roughness={0.96} />
          </mesh>
          {c.print && (
            <mesh position={[0, -0.25, 0.0195]}>
              <planeGeometry args={[0.2, 0.2 * (247 / 472)]} />
              <meshStandardMaterial map={mark} transparent alphaTest={0.2} roughness={0.9} />
            </mesh>
          )}
        </group>
      ))}

      {/* shoe boxes on the shelf, sneakers on the floor */}
      <ShoeBox position={[RACK_X, 0.137, -1.3]} color="#111" band />
      <ShoeBox position={[RACK_X + 0.01, 0.272, -1.32]} color="#a3784a" rot={0.07} />
      <ShoeBox position={[RACK_X, 0.137, -0.98]} color="#111" band />
      <Sneaker position={[RACK_X - 0.06, 0, -0.08]} rot={0.18} />
      <Sneaker position={[RACK_X + 0.08, 0, -0.04]} rot={0.05} />
    </group>
  )
}

function ShoeBox({ position, color, band = false, rot = 0 }: { position: V3; color: string; band?: boolean; rot?: number }) {
  return (
    <group position={position} rotation-y={rot}>
      <Box size={[0.34, 0.13, 0.23]} position={[0, 0.065, 0]} color={color} roughness={0.75} />
      <Box size={[0.346, 0.03, 0.236]} position={[0, 0.118, 0]} color={band ? '#e3c62f' : '#8c6640'} roughness={0.7} />
    </group>
  )
}

function Sneaker({ position, rot }: { position: V3; rot: number }) {
  return (
    <group position={position} rotation-y={rot}>
      <RoundedBox args={[0.1, 0.03, 0.28]} radius={0.012} position-y={0.015} castShadow>
        <meshStandardMaterial color="#e9e6de" roughness={0.6} />
      </RoundedBox>
      <RoundedBox args={[0.092, 0.07, 0.2]} radius={0.03} smoothness={4} position={[0, 0.06, 0.025]} castShadow>
        <meshStandardMaterial color="#121212" roughness={0.7} />
      </RoundedBox>
    </group>
  )
}

// ───────────────────────── Monstera ─────────────────────────
function Monstera({ position }: { position: V3 }) {
  const map = monsteraLeaf()
  const leaf = useMemo(() => {
    const g = new PlaneGeometry(1, 1, 10, 10)
    g.translate(0, 0.5, 0)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      p.setZ(i, -0.5 * x * x - 0.18 * y * y)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const leaves = useMemo(() => {
    const list: { base: V3; stemFrom: V3; rot: [number, number, number]; s: number }[] = []
    const n = 13
    for (let i = 0; i < n; i++) {
      const yaw = (Math.PI * 2 * i) / n + Math.sin(i * 7.3) * 0.2
      const r = 0.12 + ((i * 37) % 5) * 0.06
      const h = 0.38 + ((i * 53) % 7) * 0.11
      const dx = Math.sin(yaw)
      const dz = Math.cos(yaw)
      list.push({
        base: [dx * r, 0.42 + h, dz * r],
        stemFrom: [dx * 0.03, 0.4, dz * 0.03],
        rot: [0.55 + ((i * 29) % 5) * 0.14, yaw, Math.sin(i * 3.1) * 0.25],
        s: 0.36 + ((i * 41) % 6) * 0.045,
      })
    }
    return list
  }, [])
  return (
    <group position={position}>
      <mesh position-y={0.21} castShadow receiveShadow>
        <cylinderGeometry args={[0.21, 0.17, 0.42, 40]} />
        <meshStandardMaterial color="#121212" roughness={0.6} />
      </mesh>
      <mesh position-y={0.405} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.195, 32]} />
        <meshStandardMaterial color="#1c140e" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i}>
          <Rod from={l.stemFrom} to={l.base} r={0.006} color="#2f4d26" metalness={0} roughness={0.7} shadow={false} />
          <mesh geometry={leaf} position={l.base} rotation={[l.rot[0], l.rot[1], l.rot[2], 'YXZ']} scale={l.s}>
            <meshStandardMaterial map={map} alphaTest={0.5} side={DoubleSide} roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Wear() {
  return (
    <group>
      <Hotspot id="wear" label="The 213wear rack">
        <Frames />
        <Rack />
      </Hotspot>
      <Monstera position={[-1.62, 0, 1.15]} />
    </group>
  )
}
