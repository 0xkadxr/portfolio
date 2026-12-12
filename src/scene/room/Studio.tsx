import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import { DoubleSide, InstancedMesh, Object3D, SRGBColorSpace, type Group, type MeshBasicMaterial, type SpotLight } from 'three'
import { clapper, panelGlow, clockScreen, clubBadge, pegboard, pothosLeaf, walnut } from '../tex'
import { mixNum, useThemed } from '../theme'
import { CanonR6 } from './CanonR6'
import { Box, Hotspot, ROOM, Rod, type V3 } from './parts'

const { W, D } = ROOM
const RIGHT = W / 2
const BACK = -D / 2

// ───────────────────────── Print wall: six real ESTIN photos ─────────────────────────
export const PRINTS = { z: -0.95, y: 1.98 }
const PRINT_FILES = ['kl-01', 'car-01', 'estin-04', 'dz-01', 'kl-03', 'estin-01']

function PrintWall() {
  const spot = useRef<SpotLight>(null)
  useLayoutEffect(() => {
    const s = spot.current
    if (!s) return
    s.target.position.set(0, -0.05, 0)
    s.parent?.add(s.target)
  }, [])
  useThemed((m) => {
    if (spot.current) spot.current.intensity = mixNum(3.2, 0.5, m)
  })
  const maps = useTexture(PRINT_FILES.map((f) => `photos/${f}-sm.webp`))
  maps.forEach((t) => {
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
  })
  const fw = 1.0
  const fh = 0.84
  const b = 0.028
  return (
    <group position={[RIGHT - 0.017, PRINTS.y, PRINTS.z]} rotation-y={-Math.PI / 2}>
      <Box size={[fw, b, 0.032]} position={[0, fh / 2 - b / 2, 0]} color="#0b0b0b" roughness={0.35} />
      <Box size={[fw, b, 0.032]} position={[0, -fh / 2 + b / 2, 0]} color="#0b0b0b" roughness={0.35} />
      <Box size={[b, fh, 0.032]} position={[-fw / 2 + b / 2, 0, 0]} color="#0b0b0b" roughness={0.35} />
      <Box size={[b, fh, 0.032]} position={[fw / 2 - b / 2, 0, 0]} color="#0b0b0b" roughness={0.35} />
      <mesh position-z={0.004} receiveShadow>
        <planeGeometry args={[fw - b * 2, fh - b * 2]} />
        <meshStandardMaterial color="#ece8df" roughness={0.9} />
      </mesh>
      {maps.map((m, i) => (
        <mesh key={i} position={[(i % 3 - 1) * 0.29, i < 3 ? 0.18 : -0.18, 0.006]}>
          <planeGeometry args={[0.24, 0.32]} />
          <meshStandardMaterial map={m} roughness={0.6} />
        </mesh>
      ))}
      {/* two picture lights above the frame; one real spotlight lights the whole frame */}
      {[-0.25, 0.25].map((x) => (
        <PictureLight key={x} x={x} />
      ))}
      <spotLight ref={spot} position={[0, 0.47, 0.17]} angle={0.95} penumbra={0.85} distance={1.8} decay={2} color="#ffdca6" />
    </group>
  )
}

function PictureLight({ x }: { x: number }) {
  return (
    <group position={[x, 0.5, 0]}>
      <Rod from={[0, 0, 0.005]} to={[0, 0, 0.14]} r={0.006} color="#0e0e0e" />
      <mesh position={[0, -0.01, 0.15]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.018, 0.018, 0.3, 16]} />
        <meshStandardMaterial color="#0e0e0e" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, -0.028, 0.15]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[0.27, 0.01]} />
        <meshBasicMaterial color="#fff1d0" toneMapped={false} side={DoubleSide} />
      </mesh>
    </group>
  )
}

// ───────────────────────── Pegboard: club badges, cables, clapperboard ─────────────────────────
export const PEG = { z: -0.85, y: 1.17 }
const CLUBS = [
  { id: 'nexus', name: 'NEXUS' },
  { id: 'bytecraft', name: 'BYTECRAFT' },
  { id: 'ldc', name: 'LDC' },
]

function Badge({ x, id, name, tilt }: { x: number; id: string; name: string; tilt: number }) {
  const logo = useTexture(`clubs/${id}.webp`)
  const card = useMemo(() => clubBadge(id, name, logo.image as HTMLImageElement), [id, name, logo])
  return (
    <group position={[x, 0.24, 0.03]}>
      {/* peg + lanyard */}
      <Rod from={[0, 0, -0.03]} to={[0, 0, 0.02]} r={0.004} color="#8d8b86" metalness={0.9} roughness={0.3} shadow={false} />
      <group rotation-z={tilt}>
        <Box size={[0.012, 0.21, 0.002]} position={[-0.028, -0.1, 0.012]} rotation={[0, 0, -0.14]} color="#1f1f20" roughness={0.9} shadow={false} />
        <Box size={[0.012, 0.21, 0.002]} position={[0.028, -0.1, 0.012]} rotation={[0, 0, 0.14]} color="#1f1f20" roughness={0.9} shadow={false} />
        <mesh position={[0, -0.25, 0.016]} castShadow>
          <planeGeometry args={[0.13, 0.187]} />
          <meshStandardMaterial map={card} roughness={0.55} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

function PegLight() {
  const spot = useRef<SpotLight>(null)
  const head = useRef<Group>(null)
  const at: V3 = [1.95, 2.72, PEG.z]
  const target: V3 = [RIGHT, PEG.y, PEG.z]
  useLayoutEffect(() => {
    head.current?.lookAt(...target)
    if (spot.current) {
      spot.current.target.position.set(...target)
      spot.current.target.updateMatrixWorld()
    }
  }, [])
  useThemed((m) => {
    if (spot.current) spot.current.intensity = mixNum(9, 2, m)
  })
  return (
    <group>
      <group ref={head} position={at}>
        <mesh rotation-x={-Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.045, 0.1, 20]} />
          <meshStandardMaterial color="#0f0f0f" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position-z={0.051}>
          <circleGeometry args={[0.032, 20]} />
          <meshBasicMaterial color="#fff1d0" toneMapped={false} />
        </mesh>
      </group>
      <spotLight ref={spot} position={at} angle={0.42} penumbra={0.75} distance={4} decay={2} color="#ffe2b4" />
    </group>
  )
}

function Pegboard() {
  const board = pegboard()
  const slate = clapper()
  return (
    <group position={[RIGHT - 0.012, PEG.y, PEG.z]} rotation-y={-Math.PI / 2}>
      <mesh receiveShadow>
        <boxGeometry args={[1.2, 0.6, 0.012]} />
        <meshStandardMaterial map={board} roughness={0.6} />
      </mesh>
      {CLUBS.map((c, i) => (
        <Badge key={c.id} x={-0.24 + i * 0.24} id={c.id} name={c.name} tilt={[0.04, -0.03, 0.05][i]} />
      ))}
      {/* cable coils */}
      {[0.12, -0.08].map((y, i) => (
        <group key={y} position={[-0.47, y, 0.03]}>
          <Rod from={[0, 0.07, -0.03]} to={[0, 0.07, 0.02]} r={0.004} color="#8d8b86" metalness={0.9} roughness={0.3} shadow={false} />
          <mesh castShadow>
            <torusGeometry args={[0.06 - i * 0.01, 0.007, 8, 40]} />
            <meshStandardMaterial color="#0d0d0d" roughness={0.6} />
          </mesh>
          <mesh rotation-z={0.3}>
            <torusGeometry args={[0.05 - i * 0.01, 0.006, 8, 40]} />
            <meshStandardMaterial color="#151515" roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* clapperboard */}
      <group position={[0.43, 0.02, 0.022]} rotation-z={-0.05}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.206, 0.012]} />
          <meshStandardMaterial color="#0f0f10" roughness={0.6} />
        </mesh>
        <mesh position-z={0.0062}>
          <planeGeometry args={[0.24, 0.206]} />
          <meshStandardMaterial map={slate} roughness={0.7} />
        </mesh>
      </group>
      {/* lens filters on a small shelf */}
      <Box size={[0.26, 0.012, 0.09]} position={[0.42, -0.24, 0.05]} color="#141414" roughness={0.45} metalness={0.4} />
      {[0.34, 0.42, 0.5].map((x, i) => (
        <mesh key={x} position={[x, -0.2, 0.05]} rotation-x={Math.PI / 2 - 0.25}>
          <cylinderGeometry args={[0.032 - i * 0.003, 0.032 - i * 0.003, 0.012, 32]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

// ───────────────────────── LED panel on a stand ─────────────────────────
function PanelLight({ low }: { low: boolean }) {
  const head = useRef<Group>(null)
  const spot = useRef<SpotLight>(null)
  useThemed((m) => {
    if (spot.current) spot.current.intensity = mixNum(14, 6, m)
  })
  const base: V3 = [2.12, 0, -1.86]
  const top: V3 = [2.12, 1.62, -1.86]
  const target: V3 = [0.4, 0.95, -0.6]
  useLayoutEffect(() => {
    head.current?.lookAt(...target)
    if (spot.current) {
      spot.current.target.position.set(...target)
      spot.current.target.updateMatrixWorld()
    }
  }, [])
  return (
    <group>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2
        return <Rod key={i} from={[base[0], 0.55, base[2]]} to={[base[0] + Math.cos(a) * 0.28, 0.01, base[2] + Math.sin(a) * 0.28]} r={0.008} />
      })}
      <Rod from={[base[0], 0.5, base[2]]} to={top} r={0.011} />
      <group ref={head} position={[top[0], top[1] + 0.08, top[2]]}>
        <Box size={[0.42, 0.42, 0.05]} color="#161616" roughness={0.5} metalness={0.3} />
        <mesh position-z={0.026}>
          <planeGeometry args={[0.38, 0.38]} />
          <meshBasicMaterial map={panelGlow()} color={[1.9, 1.82, 1.66]} toneMapped={false} />
        </mesh>
        {/* yoke */}
        <Box size={[0.46, 0.02, 0.02]} position={[0, -0.24, -0.02]} color="#111" roughness={0.4} metalness={0.5} />
      </group>
      <spotLight
        ref={spot}
        position={[top[0] - 0.08, top[1] + 0.05, top[2] + 0.1]}
        angle={1.0}
        penumbra={1}
        distance={8}
        decay={2}
        color="#fff3e2"
        castShadow={!low}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      />
    </group>
  )
}

// ───────────────────────── Canon EOS R6 Mark II on a tripod ─────────────────────────
export const RIG: { pos: V3; target: V3 } = { pos: [1.5, 0, 0.42], target: [0.25, 1.05, -1.6] }

function FilmCamera() {
  const cam = useRef<Group>(null)
  const rec = useRef<MeshBasicMaterial>(null)
  const headY = 1.3
  useLayoutEffect(() => {
    cam.current?.lookAt(...RIG.target)
  }, [])
  // the front lamp works as the tally light while recording
  useFrame((s) => {
    if (rec.current) {
      const on = Math.sin(s.clock.elapsedTime * 3.2) > -0.2
      rec.current.color.setRGB(on ? 3 : 0.3, on ? 0.15 : 0.02, on ? 0.15 : 0.02)
    }
  })
  const [x, , z] = RIG.pos
  return (
    <group>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.9
        return <Rod key={i} from={[x, 1.12, z]} to={[x + Math.cos(a) * 0.46, 0.01, z + Math.sin(a) * 0.46]} r={0.013} color="#141414" />
      })}
      <Rod from={[x, 0.55, z]} to={[x, 1.16, z]} r={0.016} color="#161616" metalness={0.6} />
      <mesh position={[x, 1.16, z]}>
        <cylinderGeometry args={[0.05, 0.055, 0.05, 24]} />
        <meshStandardMaterial color="#161616" roughness={0.4} metalness={0.5} />
      </mesh>
      <group ref={cam} position={[x, headY, z]}>
        {/* fluid head, pan bar and quick-release plate */}
        <Box size={[0.08, 0.07, 0.1]} position={[0, -0.07, -0.02]} color="#1a1a1a" roughness={0.4} metalness={0.5} />
        <Rod from={[0.03, -0.07, -0.06]} to={[0.09, -0.12, -0.38]} r={0.009} color="#1a1a1a" />
        <Box size={[0.042, 0.008, 0.062]} position={[0, -0.031, 0]} color="#202022" roughness={0.4} metalness={0.6} />
        <CanonR6 position={[0, -0.027, 0]} lamp={rec} />
      </group>
    </group>
  )
}

// ───────────────────────── ESTIN plaque (my school) ─────────────────────────
function EstinPlaque() {
  const logo = useTexture('brand/estin-light.webp')
  logo.colorSpace = SRGBColorSpace
  logo.anisotropy = 8
  const w = 0.6
  const h = 0.25
  return (
    <group position={[1.86, 2.43, BACK + 0.035]}>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
        <Rod key={`${sx}${sy}`} from={[sx * (w / 2 - 0.03), sy * (h / 2 - 0.03), -0.035]} to={[sx * (w / 2 - 0.03), sy * (h / 2 - 0.03), 0.004]} r={0.006} color="#b9b6ae" metalness={0.9} roughness={0.25} shadow={false} />
      )))}
      <RoundedBox args={[w, h, 0.012]} radius={0.006} castShadow>
        <meshStandardMaterial color="#0c0c0c" roughness={0.18} metalness={0.2} />
      </RoundedBox>
      <mesh position-z={0.0065}>
        <planeGeometry args={[w * 0.82, w * 0.82 * (390 / 1021)]} />
        <meshStandardMaterial map={logo} transparent alphaTest={0.08} emissive="#ffffff" emissiveMap={logo} emissiveIntensity={0.35} roughness={0.5} />
      </mesh>
    </group>
  )
}

// ───────────────────────── Floating shelves ─────────────────────────
const BOOK_COLORS = ['#e7e2d6', '#191919', '#8b8578', '#c9a227', '#3a3a3a', '#d4cec1', '#5a4632', '#2a2a2a', '#efe9dc']

function Pothos({ position }: { position: V3 }) {
  const ref = useRef<InstancedMesh>(null)
  const map = pothosLeaf()
  const n = 46
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const o = new Object3D()
    for (let i = 0; i < n; i++) {
      if (i < 14) {
        // bushy top
        const a = i * 2.4
        o.position.set(Math.cos(a) * 0.08, 0.14 + (i % 4) * 0.035, Math.sin(a) * 0.07)
      } else {
        // trailing vine down the side of the shelf
        const k = (i - 14) / (n - 14)
        const vine = i % 2
        o.position.set(-0.13 - k * 0.04 + vine * 0.03, 0.06 - k * 0.72 - vine * 0.05, 0.1 + Math.sin(k * 9 + vine) * 0.03)
      }
      o.rotation.set(-0.4 + ((i * 13) % 7) * 0.15, i * 1.7, ((i * 7) % 5) * 0.3 - 0.6)
      o.scale.setScalar(0.06 + ((i * 11) % 4) * 0.008)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group position={position}>
      <mesh position-y={0.06} castShadow>
        <cylinderGeometry args={[0.065, 0.055, 0.12, 28]} />
        <meshStandardMaterial color="#e9e5dc" roughness={0.5} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, n]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial map={map} alphaTest={0.5} side={DoubleSide} roughness={0.6} />
      </instancedMesh>
    </group>
  )
}

function Clock({ position }: { position: V3 }) {
  const screen = useMemo(() => clockScreen(), [])
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    if (t.current > 10) {
      t.current = 0
      screen.draw()
    }
  })
  return (
    <group position={position}>
      <Box size={[0.17, 0.075, 0.05]} position-y={0.0375} color="#0c0c0c" roughness={0.4} />
      <mesh position={[0, 0.0375, 0.0255]}>
        <planeGeometry args={[0.15, 0.062]} />
        <meshBasicMaterial map={screen.tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Shelves() {
  const wood = walnut()
  const x0 = 1.27
  const x1 = 2.37
  const xc = (x0 + x1) / 2
  const z = BACK + 0.12
  const y1 = 1.52
  const y2 = 2.02
  const books = useMemo(() => {
    const list: { x: number; w: number; h: number; c: string; lean: number }[] = []
    let x = 1.86
    for (let i = 0; i < 9; i++) {
      const w = 0.026 + ((i * 7) % 4) * 0.007
      const h = 0.17 + ((i * 5) % 5) * 0.016
      list.push({ x: x + w / 2, w, h, c: BOOK_COLORS[i], lean: i === 8 ? -0.18 : 0 })
      x += w + 0.002
    }
    return list
  }, [])
  return (
    <group>
      {[y1, y2].map((y) => (
        <mesh key={y} position={[xc, y, z]} castShadow receiveShadow>
          <boxGeometry args={[x1 - x0, 0.035, 0.24]} />
          <meshStandardMaterial map={wood} roughness={0.45} />
        </mesh>
      ))}
      {/* lower shelf: drive box, clock, books */}
      <group position={[0, y1 + 0.0175, z]}>
        <Box size={[0.11, 0.16, 0.18]} position={[1.36, 0.08, 0]} color="#101011" roughness={0.45} />
        {[0.05, 0.1].map((yy) => (
          <Box key={yy} size={[0.09, 0.03, 0.004]} position={[1.36, yy, 0.091]} color="#1c1c1d" roughness={0.4} shadow={false} />
        ))}
        <mesh position={[1.4, 0.14, 0.092]}>
          <circleGeometry args={[0.0035, 10]} />
          <meshBasicMaterial color={[0.4, 2.2, 0.5]} toneMapped={false} />
        </mesh>
        <Clock position={[1.6, 0, 0.02]} />
        {books.map((b, i) => (
          <Box key={i} size={[b.w, b.h, 0.15]} position={[b.x, b.h / 2, -0.01]} rotation={[0, 0, b.lean]} color={b.c} roughness={0.8} />
        ))}
      </group>
      {/* top shelf: plant, film camera, stacked books */}
      <group position={[0, y2 + 0.0175, z]}>
        <Pothos position={[1.38, 0, 0]} />
        <group position={[1.74, 0, 0.01]} rotation-y={-0.3}>
          <Box size={[0.13, 0.075, 0.05]} position={[0, 0.0375, 0]} color="#151515" roughness={0.5} />
          <Box size={[0.13, 0.022, 0.05]} position={[0, 0.064, 0]} color="#b9b6ae" roughness={0.3} metalness={0.8} />
          <mesh position={[0, 0.036, 0.04]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.024, 0.026, 0.04, 24]} />
            <meshStandardMaterial color="#111" roughness={0.4} metalness={0.4} />
          </mesh>
        </group>
        {[
          ['#e9e4d8', 0.035, 0.0],
          ['#1b1b1b', 0.03, 0.06],
          ['#8b8578', 0.028, -0.05],
        ].map(([c, h, r], i) => (
          <Box key={i} size={[0.22, h as number, 0.16]} position={[2.16, 0.0175 + i * 0.033, 0]} rotation={[0, r as number, 0]} color={c as string} roughness={0.8} />
        ))}
      </group>
    </group>
  )
}

export function Studio({ low }: { low: boolean }) {
  return (
    <group>
      <Hotspot id="photos" label="Prints from the ESTIN campus · Photography">
        <PrintWall />
      </Hotspot>
      <Hotspot id="clubs" label="Organizer badges · Clubs">
        <Pegboard />
      </Hotspot>
      <PegLight />
      <PanelLight low={low} />
      <Hotspot id="films" label="The camera · Films">
        <FilmCamera />
      </Hotspot>
      <Shelves />
      <Hotspot id="security" label="ESTIN Béjaïa · my school">
        <EstinPlaque />
      </Hotspot>
    </group>
  )
}

