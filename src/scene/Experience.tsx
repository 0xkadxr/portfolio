import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Color, DoubleSide, MeshBasicMaterial, PCFShadowMap, type AmbientLight, type DirectionalLight, type HemisphereLight, type SpotLight } from 'three'
import { useStore } from '../store/useStore'
import { isLowPower, prefersReducedMotion } from '../lib/env'
import { journey } from '../lib/journey'
import { rugTex } from './tex'
import { Shell } from './room/Shell'
import { LogoWall } from './room/LogoWall'
import { Desk } from './room/Desk'
import { Wear } from './room/Wear'
import { Studio } from './room/Studio'
import { CameraRig, rig } from './CameraRig'
import { Effects } from './Effects'
import { mixNum, sceneTheme, stepTheme, themeBusy, useThemed } from './theme'

/** Canvas textures use the site fonts, so wait for them before building the room. */
function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const loads = ['800 100px "Inter Tight Variable"', '600 20px "Inter Variable"', '500 20px "JetBrains Mono"'].map((f) =>
      document.fonts.load(f, 'KΛDΣR KADER 0123').catch(() => null),
    )
    Promise.all(loads).then(() => setReady(true))
  }, [])
  return ready
}

/**
 * Compiles shaders for both light setups, draws the (static) shadow maps once, including the sun's
 * (it shines at zero brightness for that first frame), then tells the page the room is ready.
 * After that, switching night ↔ day never recompiles or redraws shadows.
 */
function Ready() {
  const { gl, scene, camera, invalidate } = useThree()
  const setSceneReady = useStore((s) => s.setSceneReady)
  const phase = useRef(0)
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __gl: unknown }).__gl = gl
    // compile shaders for every light setup: night (main light, no sun), day (sun, no main light)
    // and both (the second while switching), so changing the theme never recompiles
    const sun = scene.getObjectByName('sun')
    const main = scene.getObjectByName('main-light')
    const setups: [boolean, boolean][] = [
      [false, true],
      [true, false],
      [true, true],
    ]
    setups.forEach(([s, m]) => {
      if (sun) sun.visible = s
      if (main) main.visible = m
      gl.compile(scene, camera)
    })
    // nothing in the room moves, so shadow maps are drawn once instead of every frame
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [gl, scene, camera, invalidate])
  useFrame(() => {
    if (phase.current >= 3) return
    phase.current++
    if (phase.current === 2) {
      // frame 1 drew every shadow map; now each light only exists in its own mode
      const sun = scene.getObjectByName('sun')
      const main = scene.getObjectByName('main-light')
      if (sun) sun.visible = sceneTheme.mix > 0.001
      if (main) main.visible = sceneTheme.mix < 0.999
    }
    if (phase.current === 3) setSceneReady(true)
    invalidate()
  })
  return null
}

/**
 * The canvas only draws when something changes: the camera is moving, the theme is switching,
 * the mouse moved (parallax) or the OS is launching. Otherwise a slow tick keeps the small
 * animations alive (screens, fans, steam). Also lowers the resolution on slow machines.
 */
function FrameDriver({ onSlow }: { onSlow: () => void }) {
  const invalidate = useThree((s) => s.invalidate)
  const setDpr = useThree((s) => s.setDpr)
  const dprNow = useThree((s) => s.viewport.dpr)
  const dprRef = useRef(dprNow)
  dprRef.current = dprNow
  const slowRef = useRef(onSlow)
  slowRef.current = onSlow
  useEffect(() => {
    const idleFps = prefersReducedMotion() ? 4 : 15
    let raf = 0
    let last = performance.now()
    let acc = 0
    let lastT = journey.t
    let pointerAt = 0
    // frame-time sampling while busy, for adaptive resolution
    let frames = 0
    let spent = 0
    let slowStrikes = 0
    const onPointer = () => (pointerAt = performance.now())
    window.addEventListener('pointermove', onPointer, { passive: true })
    const loop = (now: number) => {
      const dt = now - last
      last = now
      const scrolling = Math.abs(journey.t - lastT) > 1e-5
      lastT = journey.t
      const busy = rig.moving || scrolling || themeBusy() || useStore.getState().launching || now - pointerAt < 700
      if (busy) {
        invalidate()
        frames++
        spent += dt
        if (spent > 1500) {
          const fps = (frames * 1000) / spent
          frames = 0
          spent = 0
          if (fps < 55) {
            const d = dprRef.current
            if (d > 1.05) setDpr(Math.max(1, d - 0.25))
            else if (++slowStrikes >= 2) {
              slowStrikes = 0
              slowRef.current()
            }
          }
        }
      } else {
        frames = 0
        spent = 0
        acc += dt
        if (acc > 1000 / idleFps) {
          acc = 0
          invalidate()
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [invalidate, setDpr])
  return null
}

/** Eases the room between night and day when the theme button is pressed. */
function ThemeDriver() {
  const theme = useStore((s) => s.theme)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    sceneTheme.target = theme === 'light' ? 1 : 0
    invalidate()
  }, [theme, invalidate])
  useFrame((_, dt) => {
    stepTheme(Math.min(dt, 1 / 20))
    if (import.meta.env.DEV) {
      const w = window as unknown as { __frames?: number }
      w.__frames = (w.__frames ?? 0) + 1
    }
  })
  return null
}

function Rug() {
  const tex = rugTex()
  return (
    <mesh position={[0.32, 0.006, -0.25]} receiveShadow>
      <boxGeometry args={[3.0, 0.012, 2.6]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  )
}

/** Main room light: a round flush-mount on the ceiling, warm yellow. On at night, off by day. */
const MAIN = { x: 0.15, z: -1.0, intensity: 150 }
const BULB_ON = new Color('#ffd25c').multiplyScalar(2.6)
const BULB_OFF = new Color('#d9d5cc')

function MainLight({ low }: { low: boolean }) {
  const light = useRef<SpotLight>(null)
  const bulb = useMemo(() => new MeshBasicMaterial({ toneMapped: false }), [])
  useLayoutEffect(() => {
    const l = light.current
    if (!l) return
    l.target.position.set(MAIN.x, 0, MAIN.z)
    l.target.updateMatrixWorld()
  }, [])
  useThemed((m) => {
    bulb.color.lerpColors(BULB_ON, BULB_OFF, m)
    const l = light.current
    if (l) {
      l.intensity = mixNum(MAIN.intensity, 0, m)
      l.visible = m < 0.999
    }
  })
  const H = 2.75
  return (
    <group>
      <mesh position={[MAIN.x, H - 0.022, MAIN.z]}>
        <cylinderGeometry args={[0.3, 0.3, 0.044, 64, 1, true]} />
        <meshStandardMaterial color="#0e0e0e" roughness={0.35} metalness={0.6} />
      </mesh>
      <mesh position={[MAIN.x, H - 0.052, MAIN.z]} rotation-x={Math.PI / 2} material={bulb}>
        <circleGeometry args={[0.265, 64]} />
      </mesh>
      <mesh position={[MAIN.x, H - 0.0525, MAIN.z]} rotation-x={Math.PI / 2}>
        <ringGeometry args={[0.265, 0.3, 64]} />
        <meshStandardMaterial color="#c9a227" roughness={0.3} metalness={0.85} side={DoubleSide} />
      </mesh>
      <spotLight
        ref={light}
        name="main-light"
        position={[MAIN.x, H - 0.06, MAIN.z]}
        angle={1.2}
        penumbra={0.55}
        decay={2}
        color="#ffcf66"
        castShadow={!low}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-near={0.2}
        shadow-camera-far={7}
      />
    </group>
  )
}

const SKY_NIGHT = new Color('#5a5042')
const SKY_DAY = new Color('#f4efe6')
const GROUND_NIGHT = new Color('#120f0c')
const GROUND_DAY = new Color('#6b5d4c')

/** Night: low warm fill, the lamps and LEDs do the rest. Day: sunlight through the window blinds. */
function Lights({ low }: { low: boolean }) {
  const amb = useRef<AmbientLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const fill = useRef<DirectionalLight>(null)
  const sun = useRef<DirectionalLight>(null)
  useLayoutEffect(() => {
    const s = sun.current
    if (!s) return
    s.target.position.set(0.3, 0, 0.35)
    s.target.updateMatrixWorld()
  }, [])
  useThemed((m) => {
    if (amb.current) amb.current.intensity = mixNum(0.4, 0.95, m)
    if (hemi.current) {
      hemi.current.intensity = mixNum(0.7, 1.35, m)
      hemi.current.color.lerpColors(SKY_NIGHT, SKY_DAY, m)
      hemi.current.groundColor.lerpColors(GROUND_NIGHT, GROUND_DAY, m)
    }
    if (fill.current) fill.current.intensity = mixNum(0.75, 0.55, m)
    const s = sun.current
    if (s) {
      s.intensity = mixNum(0, 3.4, m)
      // the sun only exists by day: at night every pixel skips it (and its shadow map)
      s.visible = m > 0.001
    }
  })
  return (
    <>
      <ambientLight ref={amb} color="#fff1dc" />
      <hemisphereLight ref={hemi} />
      <directionalLight ref={fill} position={[0.6, 2.6, 2.8]} color="#ffe6c4" />
      <directionalLight
        ref={sun}
        name="sun"
        position={[-7.2, 4.4, 2.0]}
        color="#fff2dc"
        castShadow={!low}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
    </>
  )
}

export default function Experience() {
  const low = isLowPower()
  const fontsReady = useFontsReady()
  const [effects, setEffects] = useState(!low)
  const [ao, setAo] = useState(true)
  // 1.35× keeps edges crisp on sharp screens while leaving GPU room for the real lights
  const dpr = Math.min(window.devicePixelRatio || 1, low ? 1.25 : 1.35)

  if (!fontsReady) return null

  return (
    <Canvas
      frameloop="demand"
      shadows={low ? false : { type: PCFShadowMap }}
      dpr={dpr}
      gl={{ antialias: !effects, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 50, near: 0.05, far: 40, position: [0.05, 1.47, 2.5] }}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <color attach="background" args={['#0a0a0a']} />
      <FrameDriver
        onSlow={() => {
          // last resort on very slow machines: drop ambient occlusion, then all post effects
          if (ao) setAo(false)
          else setEffects(false)
        }}
      />
      <ThemeDriver />
      <Lights low={low} />
      <MainLight low={low} />
      <CameraRig />
      <Suspense fallback={null}>
        <Shell />
        <LogoWall />
        <Desk />
        <Wear />
        <Studio low={low} />
        <Rug />
        {/* soft reflections for the floor varnish, glass and metal (rendered once) */}
        <Environment resolution={64} frames={1} environmentIntensity={0.3}>
          <Lightformer form="rect" intensity={2.2} color="#ffb24a" position={[0, 1.4, -3]} scale={[2.4, 2.8, 1]} />
          <Lightformer form="rect" intensity={3.5} color="#fff3e2" position={[2.2, 1.9, -1.4]} rotation-y={-Math.PI / 2} scale={[0.6, 0.6, 1]} />
          <Lightformer form="rect" intensity={0.5} color="#fff6ea" position={[0, 3, 0]} rotation-x={Math.PI / 2} scale={[5, 5, 1]} />
        </Environment>
        {effects && <Effects ao={ao} />}
        <Ready />
      </Suspense>
    </Canvas>
  )
}
