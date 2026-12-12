import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { BoxGeometry, CircleGeometry, Color, CylinderGeometry, PlaneGeometry, SphereGeometry, type Group } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { osmoScreen, osmoWordmark } from '../tex'
import { bake } from './merge'
import type { V3 } from './parts'

/**
 * DJI Osmo Pocket 4 at real size (≈ 140 mm tall), modelled from the eight product views:
 * 3-axis gimbal head with the square lens window, the 2" screen turned landscape, two buttons,
 * the joystick, the record button with its orange ring, the status LED and the "osmo" print.
 * Front (screen) faces +z; origin = bottom centre.
 */
const BODY = { w: 0.031, h: 0.0963, d: 0.0225 }
const FRONT = BODY.d / 2
const SCREEN_Y = 0.0713
const GIMBAL_Y = BODY.h + 0.0098 // top of the yaw collar
const HEAD_Y = 0.1278 - GIMBAL_Y // head centre, in the gimbal's own space
const LED = new Color(0.25, 1.6, 0.5)
const flat: V3 = [Math.PI / 2, 0, 0] // a cylinder lying along z (button faces)

export function OsmoPocket({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  const shot = useTexture('photos/kl-03-sm.webp')
  const screen = osmoScreen(shot.image as HTMLImageElement)
  const word = osmoWordmark()
  const gimbal = useRef<Group>(null)
  useFrame((s) => {
    if (gimbal.current) gimbal.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.5) * 0.22
  })

  const geo = useMemo(() => {
    const rec: V3 = [0.0074, 0.03, FRONT]
    const joy: V3 = [-0.0074, 0.03, FRONT]
    return {
      body: bake([{ g: new RoundedBoxGeometry(BODY.w, BODY.h, BODY.d, 4, 0.0058), p: [0, BODY.h / 2, 0] }]),
      dark: bake([
        { g: new CylinderGeometry(0.0104, 0.011, 0.0105, 40), p: [0, BODY.h + 0.0045, -0.001] }, // yaw collar
        { g: new RoundedBoxGeometry(0.049, 0.0306, 0.0052, 3, 0.0022), p: [0, SCREEN_Y, FRONT + 0.0028] }, // screen
        { g: new BoxGeometry(0.012, 0.012, 0.004), p: [0, SCREEN_Y, FRONT + 0.0004] }, // its swivel
        ...[-1, 1].map((sx) => ({ g: new CylinderGeometry(0.0036, 0.0036, 0.0012, 24), p: [sx * 0.0074, 0.0486, FRONT + 0.0004] as V3, r: flat })),
        { g: new CylinderGeometry(0.0047, 0.0047, 0.0012, 24), p: [joy[0], joy[1], FRONT + 0.0004], r: flat },
        { g: new SphereGeometry(0.0036, 20, 10), p: [joy[0], joy[1], FRONT + 0.001], s: [1, 1, 0.5] },
        { g: new CylinderGeometry(0.0032, 0.0032, 0.0018, 24), p: [rec[0], rec[1], FRONT + 0.0009], r: flat },
        { g: new BoxGeometry(0.0055, 0.0011, 0.0004), p: [0.0042, 0.0375, FRONT + 0.0001] }, // mic slot
        { g: new RoundedBoxGeometry(0.0255, 0.078, 0.0012, 2, 0.0005), p: [0, 0.048, -FRONT - 0.0002] }, // back grip
        { g: new RoundedBoxGeometry(0.0012, 0.009, 0.0032, 2, 0.0005), p: [BODY.w / 2 + 0.0003, 0.012, 0.004] }, // USB-C
      ]),
      orange: bake([{ g: new CylinderGeometry(0.0047, 0.0047, 0.0012, 24), p: [rec[0], rec[1], FRONT + 0.0004], r: flat }]),
      led: bake([{ g: new PlaneGeometry(0.0042, 0.0011), p: [-0.0035, 0.0375, FRONT + 0.0002] }]),
      screen: bake([{ g: new PlaneGeometry(0.0456, 0.0256), p: [0, SCREEN_Y, FRONT + 0.0056] }]),
      word: bake([{ g: new PlaneGeometry(0.0118, 0.0033), p: [0, 0.0105, FRONT + 0.0002] }]),
      // gimbal: arm, head, side motors (rotates with the yaw motor)
      head: bake([
        { g: new RoundedBoxGeometry(0.0098, 0.0118, 0.0078, 2, 0.002), p: [0, 0.0059, -0.002] },
        { g: new RoundedBoxGeometry(0.0215, 0.0235, 0.0215, 4, 0.0058), p: [0, HEAD_Y, 0.0005] },
        ...[-1, 1].map((sx) => ({ g: new CylinderGeometry(0.0112, 0.0112, 0.0068, 40), p: [sx * 0.0136, HEAD_Y, 0.0005] as V3, r: [0, 0, Math.PI / 2] as V3 })),
      ]),
      trim: bake([{ g: new RoundedBoxGeometry(0.0138, 0.0128, 0.001, 2, 0.003), p: [0, HEAD_Y, 0.0118] }]),
      glass: bake([{ g: new PlaneGeometry(0.0122, 0.0112), p: [0, HEAD_Y, 0.0124] }]),
      lens: bake([{ g: new CircleGeometry(0.0043, 32), p: [0, HEAD_Y, 0.0125] }]),
    }
  }, [])

  return (
    <group position={position} rotation-y={rotation}>
      <mesh geometry={geo.body} castShadow receiveShadow>
        <meshStandardMaterial color="#343538" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh geometry={geo.dark} castShadow>
        <meshStandardMaterial color="#19191b" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh geometry={geo.orange}>
        <meshStandardMaterial color="#e08a2e" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh geometry={geo.led}>
        <meshBasicMaterial color={LED} toneMapped={false} />
      </mesh>
      <mesh geometry={geo.screen}>
        <meshBasicMaterial map={screen} />
      </mesh>
      <mesh geometry={geo.word}>
        <meshBasicMaterial map={word} transparent depthWrite={false} />
      </mesh>
      <group ref={gimbal} position={[0, GIMBAL_Y, -0.001]}>
        <mesh geometry={geo.head} castShadow>
          <meshStandardMaterial color="#1c1d1f" roughness={0.42} metalness={0.25} />
        </mesh>
        <mesh geometry={geo.trim}>
          <meshStandardMaterial color="#8e9094" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh geometry={geo.glass}>
          <meshPhysicalMaterial color="#07090b" roughness={0.05} metalness={0.2} clearcoat={1} />
        </mesh>
        <mesh geometry={geo.lens}>
          <meshStandardMaterial color="#1d4a38" roughness={0.12} metalness={0.85} />
        </mesh>
      </group>
    </group>
  )
}
