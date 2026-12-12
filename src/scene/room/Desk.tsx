import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { DoubleSide, MeshBasicMaterial, type Group, type Mesh, type SpotLight } from 'three'
import { fx } from '../../lib/fx'
import { useStore } from '../../store/useStore'
import { alertTex, chartTex, codeTex, keycaps, mainScreen, meshFabric, walnut, wooferTex } from '../tex'
import { mixNum, useThemed } from '../theme'
import { Box, Hotspot, Rod, type V3 } from './parts'
import { IzemCan } from './IzemCan'
import { OsmoPocket } from './OsmoPocket'

export const DESK = { x0: -1.35, x1: 1.9, top: 0.75, z0: -2.47, z1: -1.75 }
const DZ = (DESK.z0 + DESK.z1) / 2
const TOP = DESK.top
/** Where the main monitor's screen is: the camera flies into it to open KΛDΣR OS. */
export const SCREEN = { x: -0.05, y: 1.06, z: -2.3, w: 0.72, h: 0.41 }

function Pedestal({ x }: { x: number }) {
  const front = DESK.z1 - 0.07
  return (
    <group position={[x, 0, DZ - 0.035]}>
      <Box size={[0.46, 0.7, 0.6]} position={[0, 0.36, 0]} color="#101011" roughness={0.6} />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = 0.09 + i * 0.132
        return (
          <group key={i}>
            <Box size={[0.44, 0.122, 0.014]} position={[0, y + 0.061, front - DZ + 0.035 + 0.007]} color="#141415" roughness={0.5} />
            <Box size={[0.13, 0.008, 0.006]} position={[0, y + 0.105, front - DZ + 0.035 + 0.016]} color="#030303" roughness={0.4} shadow={false} />
          </group>
        )
      })}
    </group>
  )
}

function Table() {
  const wood = walnut()
  return (
    <group>
      <mesh position={[(DESK.x0 + DESK.x1) / 2, TOP - 0.02, DZ]} castShadow receiveShadow>
        <boxGeometry args={[DESK.x1 - DESK.x0, 0.04, DESK.z1 - DESK.z0]} />
        <meshStandardMaterial map={wood} roughness={0.42} />
      </mesh>
      <Pedestal x={-1.09} />
      <Pedestal x={1.65} />
      {/* standing-desk leg + beam + control panel */}
      <Box size={[0.07, 0.7, 0.06]} position={[1.12, 0.36, DZ]} color="#121213" roughness={0.4} metalness={0.4} />
      <Box size={[0.07, 0.03, 0.66]} position={[1.12, 0.015, DZ]} color="#121213" roughness={0.4} metalness={0.4} />
      <Box size={[2.05, 0.05, 0.05]} position={[0.28, TOP - 0.07, DESK.z0 + 0.12]} color="#121213" roughness={0.4} metalness={0.4} />
      <Box size={[0.14, 0.022, 0.05]} position={[0.95, TOP - 0.055, DESK.z1 - 0.02]} color="#0d0d0d" roughness={0.4} />
      <mesh position={[0.95, TOP - 0.055, DESK.z1 + 0.0055]}>
        <planeGeometry args={[0.1, 0.012]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      {/* desk mat */}
      <Box size={[0.95, 0.003, 0.4]} position={[0.05, TOP + 0.0015, -1.97]} color="#1c1c1d" roughness={0.95} />
    </group>
  )
}

function MainMonitor() {
  const screen = useMemo(() => {
    const s = mainScreen()
    s.draw(false)
    return s
  }, [])
  const cursor = useRef<Mesh>(null)
  useFrame((s) => {
    if (cursor.current) cursor.current.visible = Math.sin(s.clock.elapsedTime * 5.7) > 0
  })
  const launch = useStore((s) => s.launchOS)
  return (
    <Hotspot id="security" label="Open KΛDΣR OS" onSelect={launch}>
      <group position={[SCREEN.x, SCREEN.y, SCREEN.z]}>
        <RoundedBox args={[SCREEN.w + 0.024, SCREEN.h + 0.026, 0.03]} radius={0.006} position-z={-0.016} castShadow>
          <meshStandardMaterial color="#0c0c0d" roughness={0.4} metalness={0.3} />
        </RoundedBox>
        <mesh>
          <planeGeometry args={[SCREEN.w, SCREEN.h]} />
          <meshBasicMaterial map={screen.tex} color="#f2f2f2" />
        </mesh>
        {/* blinking terminal cursor (canvas px 292,339 · 11×22 on a 1024×584 screen) */}
        <mesh ref={cursor} position={[-SCREEN.w / 2 + (297.5 / 1024) * SCREEN.w, SCREEN.h / 2 - (350 / 584) * SCREEN.h, 0.001]}>
          <planeGeometry args={[(11 / 1024) * SCREEN.w, (22 / 584) * SCREEN.h]} />
          <meshBasicMaterial color="#F4E35D" />
        </mesh>
        {/* neck + foot */}
        <Box size={[0.045, 0.27, 0.03]} position={[0, -0.18, -0.06]} color="#141415" roughness={0.35} metalness={0.5} />
        <Box size={[0.27, 0.012, 0.19]} position={[0, -(SCREEN.y - TOP) + 0.006, -0.02]} color="#141415" roughness={0.35} metalness={0.5} />
      </group>
    </Hotspot>
  )
}

function CodeMonitor() {
  const code = useMemo(() => codeTex(), [])
  const alert = useRef<Mesh>(null)
  const alertMat = useMemo(() => new MeshBasicMaterial({ map: alertTex(true), transparent: true, opacity: 0 }), [])
  useFrame((_, dt) => {
    code.offset.y = (code.offset.y - dt * 0.035 + 1) % 1
    const v = Math.max(fx.danger, fx.shield)
    alertMat.opacity = v
    if (alert.current) alert.current.visible = v > 0.01
    const bad = fx.danger >= fx.shield
    const want = alertTex(bad)
    if (alertMat.map !== want) {
      alertMat.map = want
      alertMat.needsUpdate = true
    }
  })
  const w = 0.35
  const h = 0.605
  const y = 1.1
  const codeH = h * (512 / 884)
  return (
    <Hotspot id="security" label="Security · AI red teaming">
      <group position={[0.63, y, -2.29]} rotation-y={-0.12}>
        <RoundedBox args={[w + 0.022, h + 0.022, 0.03]} radius={0.006} position-z={-0.016} castShadow>
          <meshStandardMaterial color="#0c0c0d" roughness={0.4} metalness={0.3} />
        </RoundedBox>
        <mesh position-y={h / 2 - codeH / 2}>
          <planeGeometry args={[w, codeH]} />
          <meshBasicMaterial map={code} color="#ededed" />
        </mesh>
        <mesh position-y={-h / 2 + (h - codeH) / 2}>
          <planeGeometry args={[w, h - codeH]} />
          <meshBasicMaterial map={chartTex()} color="#ededed" />
        </mesh>
        <mesh ref={alert} position-z={0.001} material={alertMat} visible={false}>
          <planeGeometry args={[w, h]} />
        </mesh>
        <Box size={[0.045, 0.2, 0.03]} position={[0, -(y - TOP) + 0.11, -0.06]} color="#141415" roughness={0.35} metalness={0.5} />
        <Box size={[0.22, 0.012, 0.18]} position={[0, -(y - TOP) + 0.006, -0.03]} color="#141415" roughness={0.35} metalness={0.5} />
      </group>
    </Hotspot>
  )
}

function Speaker({ x }: { x: number }) {
  const cone = wooferTex()
  return (
    <group position={[x, TOP, -2.24]}>
      <Box size={[0.2, 0.03, 0.22]} position={[0, 0.015, 0]} color="#1d1d1e" roughness={0.95} />
      <RoundedBox args={[0.19, 0.3, 0.23]} radius={0.012} position={[0, 0.18, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#111112" roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, 0.14, 0.1155]}>
        <circleGeometry args={[0.072, 48]} />
        <meshStandardMaterial map={cone} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.268, 0.1155]}>
        <circleGeometry args={[0.028, 32]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.268, 0.118]}>
        <sphereGeometry args={[0.012, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.25} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.045, 0.1158]}>
        <planeGeometry args={[0.05, 0.004]} />
        <meshBasicMaterial color="#F4E35D" toneMapped={false} />
      </mesh>
    </group>
  )
}

function Headphones() {
  const wood = walnut()
  return (
    <group position={[-1.13, TOP, -2.22]}>
      <mesh position-y={0.006} castShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.012, 32]} />
        <meshStandardMaterial map={wood} roughness={0.45} />
      </mesh>
      <mesh position-y={0.16} castShadow>
        <cylinderGeometry args={[0.009, 0.011, 0.3, 16]} />
        <meshStandardMaterial map={wood} roughness={0.45} />
      </mesh>
      {/* headband over the stand, cups hanging either side */}
      <mesh position-y={0.3} castShadow>
        <torusGeometry args={[0.085, 0.012, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#141414" roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.087, 0.255, 0]}>
          <Rod from={[0, 0.045, 0]} to={[0, -0.005, 0]} r={0.006} color="#2c2c2c" metalness={0.7} roughness={0.3} />
          <mesh rotation-z={Math.PI / 2} position-y={-0.03} castShadow>
            <cylinderGeometry args={[0.047, 0.047, 0.038, 28]} />
            <meshStandardMaterial color="#111" roughness={0.5} />
          </mesh>
          <mesh rotation-y={Math.PI / 2} position={[-s * 0.021, -0.03, 0]}>
            <torusGeometry args={[0.034, 0.011, 10, 28]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function DeskLamp() {
  const spot = useRef<SpotLight>(null)
  useThemed((m) => {
    if (spot.current) spot.current.intensity = mixNum(5, 2.5, m)
  })
  const head = useRef<Group>(null)
  const base: V3 = [-0.95, TOP, -2.36]
  const elbow: V3 = [-0.9, 1.2, -2.27]
  const tip: V3 = [-0.66, 1.27, -2.1]
  const target: V3 = [-0.42, TOP, -1.94]
  useLayoutEffect(() => {
    head.current?.lookAt(...target)
    if (spot.current) {
      spot.current.target.position.set(...target)
      spot.current.target.updateMatrixWorld()
    }
  }, [])
  return (
    <group>
      <mesh position={[base[0], TOP + 0.012, base[2]]} castShadow>
        <cylinderGeometry args={[0.07, 0.075, 0.024, 32]} />
        <meshStandardMaterial color="#0f0f0f" roughness={0.35} metalness={0.5} />
      </mesh>
      <Rod from={[base[0], TOP + 0.02, base[2]]} to={elbow} r={0.009} />
      <Rod from={elbow} to={tip} r={0.008} />
      <mesh position={elbow}>
        <sphereGeometry args={[0.016, 16, 12]} />
        <meshStandardMaterial color="#111" roughness={0.4} metalness={0.5} />
      </mesh>
      <group ref={head} position={tip}>
        <mesh rotation-x={-Math.PI / 2} position-z={0.03} castShadow>
          <cylinderGeometry args={[0.03, 0.075, 0.12, 28, 1, true]} />
          <meshStandardMaterial color="#0e0e0e" roughness={0.35} metalness={0.5} side={DoubleSide} />
        </mesh>
        <mesh position-z={0.06}>
          <sphereGeometry args={[0.026, 16, 12]} />
          <meshBasicMaterial color="#fff2cf" toneMapped={false} />
        </mesh>
      </group>
      <spotLight
        ref={spot}
        position={tip}
        angle={0.62}
        penumbra={0.7}
        distance={3}
        decay={2}
        color="#ffd598"
      />
    </group>
  )
}

function Keyboard() {
  const keys = keycaps()
  return (
    <group position={[-0.06, TOP, -1.95]}>
      <Box size={[0.44, 0.018, 0.14]} position={[0, 0.009, 0]} color="#0e0e0f" roughness={0.5} />
      <mesh position-y={0.0185} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.43, 0.13]} />
        <meshStandardMaterial map={keys} roughness={0.6} />
      </mesh>
      {/* mouse */}
      <mesh position={[0.44, 0.012, 0.01]} scale={[0.032, 0.016, 0.054]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#121212" roughness={0.35} />
      </mesh>
    </group>
  )
}

function Notebook() {
  return (
    <group position={[-1.0, TOP, -1.9]} rotation-y={0.28}>
      <Box size={[0.16, 0.014, 0.22]} position={[0, 0.007, 0]} color="#161616" roughness={0.7} />
      <Box size={[0.006, 0.0145, 0.22]} position={[0.055, 0.0075, 0]} color="#F4E35D" roughness={0.6} shadow={false} />
      <Rod from={[-0.05, 0.02, -0.08]} to={[0.03, 0.02, 0.07]} r={0.004} color="#d9d6cc" metalness={0.2} roughness={0.4} />
    </group>
  )
}

function Tower() {
  const rings = useRef<MeshBasicMaterial[]>([])
  useFrame((s) => {
    const v = 2.2 + Math.sin(s.clock.elapsedTime * 1.3) * 0.25
    rings.current.forEach((m) => m && m.color.setRGB(v, v * 0.93, v * 0.8))
  })
  const x = 1.66
  const y = TOP + 0.245
  const z = -2.17
  return (
    <group position={[x, y, z]}>
      <Box size={[0.22, 0.49, 0.44]} color="#0c0c0d" roughness={0.45} metalness={0.3} />
      {/* glass side facing the room */}
      <mesh position-x={-0.1105} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.4, 0.43]} />
        <meshPhysicalMaterial color="#1a1a1a" transparent opacity={0.32} roughness={0.05} metalness={0.1} />
      </mesh>
      {/* inside: board, GPU with a light bar, cooler */}
      <mesh position-x={0.08} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.38, 0.41]} />
        <meshStandardMaterial color="#141416" roughness={0.6} />
      </mesh>
      <Box size={[0.06, 0.05, 0.3]} position={[0.02, -0.06, -0.01]} color="#1c1c1e" roughness={0.4} metalness={0.5} />
      <mesh position={[-0.011, -0.06, -0.01]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[0.26, 0.006]} />
        <meshBasicMaterial ref={(m) => void (m && (rings.current[3] = m))} toneMapped={false} />
      </mesh>
      <mesh position={[0.04, 0.12, 0.02]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.04, 0.04, 0.06, 24]} />
        <meshStandardMaterial color="#202022" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* three front fans */}
      {[-0.13, 0, 0.13].map((dy, i) => (
        <group key={i} position={[0, dy, 0.2215]}>
          <mesh>
            <circleGeometry args={[0.058, 32]} />
            <meshStandardMaterial color="#060606" roughness={0.5} />
          </mesh>
          <mesh position-z={0.001}>
            <ringGeometry args={[0.047, 0.056, 48]} />
            <meshBasicMaterial ref={(m) => void (m && (rings.current[i] = m))} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ───────────────────────── DJI Osmo Pocket 4 + iPhone 17 Pro ─────────────────────────
function IPhone17Pro({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  return (
    <group position={position} rotation-y={rotation}>
      <RoundedBox args={[0.0715, 0.0085, 0.15]} radius={0.004} smoothness={4} position-y={0.00425} castShadow receiveShadow>
        <meshStandardMaterial color="#d9d8d3" metalness={0.85} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[0.0715, 0.0032, 0.034]} radius={0.0015} position={[0, 0.0098, -0.056]} castShadow>
        <meshStandardMaterial color="#c8c7c1" metalness={0.85} roughness={0.28} />
      </RoundedBox>
      {[
        [-0.022, -0.064],
        [-0.022, -0.048],
        [-0.008, -0.056],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.0116, z]}>
          <mesh>
            <cylinderGeometry args={[0.0066, 0.0066, 0.0022, 32]} />
            <meshStandardMaterial color="#9b9a95" metalness={1} roughness={0.18} />
          </mesh>
          <mesh position-y={0.0012} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.0052, 32]} />
            <meshPhysicalMaterial color="#07080a" roughness={0.02} clearcoat={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ───────────────────────── Chair ─────────────────────────
function Chair() {
  const mesh = meshFabric()
  return (
    <group position={[0.78, 0, -1.18]} rotation-y={-0.5}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <group key={i} rotation-y={a}>
            <Box size={[0.05, 0.035, 0.3]} position={[0, 0.075, 0.15]} color="#141414" roughness={0.4} metalness={0.3} />
            <mesh position={[0, 0.028, 0.29]} castShadow>
              <sphereGeometry args={[0.026, 14, 10]} />
              <meshStandardMaterial color="#0c0c0c" roughness={0.4} />
            </mesh>
          </group>
        )
      })}
      <mesh position-y={0.26} castShadow>
        <cylinderGeometry args={[0.024, 0.03, 0.34, 16]} />
        <meshStandardMaterial color="#1a1a1b" roughness={0.25} metalness={0.8} />
      </mesh>
      <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.03} smoothness={4} position-y={0.47} castShadow receiveShadow>
        <meshStandardMaterial color="#151516" roughness={0.9} />
      </RoundedBox>
      {/* spine + mesh back (the chair faces -z, its back is at +z) */}
      <Box size={[0.06, 0.32, 0.03]} position={[0, 0.62, 0.25]} rotation={[-0.12, 0, 0]} color="#141414" roughness={0.4} metalness={0.3} />
      <group position={[0, 1.0, 0.28]} rotation-x={-0.14}>
        <RoundedBox args={[0.47, 0.64, 0.045]} radius={0.02} smoothness={4} castShadow>
          <meshStandardMaterial color="#0f0f10" roughness={0.6} />
        </RoundedBox>
        <mesh position-z={-0.024}>
          <planeGeometry args={[0.42, 0.58]} />
          <meshStandardMaterial map={mesh} roughness={0.9} side={DoubleSide} />
        </mesh>
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[0.03, 0.2, 0.05]} position={[s * 0.27, 0.6, 0.02]} color="#141414" roughness={0.4} />
          <RoundedBox args={[0.07, 0.03, 0.25]} radius={0.012} position={[s * 0.27, 0.71, 0]} castShadow>
            <meshStandardMaterial color="#181818" roughness={0.85} />
          </RoundedBox>
        </group>
      ))}
    </group>
  )
}

export function Desk() {
  return (
    <group>
      <Table />
      <MainMonitor />
      <CodeMonitor />
      <Speaker x={-0.66} />
      <Speaker x={1.06} />
      <Headphones />
      <DeskLamp />
      <Keyboard />
      <Notebook />
      <Tower />
      <IPhone17Pro position={[1.12, TOP, -1.86]} rotation={0.42} />
      <OsmoPocket position={[1.45, TOP, -1.86]} rotation={-0.4} />
      <IzemCan position={[-0.52, TOP, -1.9]} rotation={0.18} />
      <Chair />
    </group>
  )
}
