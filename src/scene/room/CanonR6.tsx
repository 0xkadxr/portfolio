import { useMemo, type Ref } from 'react'
import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  PlaneGeometry,
  Shape,
  Vector2,
  type MeshBasicMaterial,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { camMonitorTex, canonBadge, canonLogo, lensRibs } from '../tex'
import { bake } from './merge'
import type { V3 } from './parts'

/**
 * Canon EOS R6 Mark II with the RF 24-105mm F4 L IS USM, at real size
 * (body 138 × 98 × 88 mm, lens Ø 83.5 × 107 mm), modelled from the eight product views.
 * Model space: lens axis at x = 0, body bottom at y = 0, mount face at z = 0, lens towards +z.
 * The grip is the camera's right hand side (−x); the vari-angle screen is flipped out on its left (+x).
 */
const AXIS_Y = 0.039
const BACK = -0.0506
const SOCKET_Z = -0.024 // tripod socket, under the lens axis
const flat: V3 = [Math.PI / 2, 0, 0] // cylinder lying along z
const HINGE: V3 = [0.054, 0.038, -0.054]
const SCREEN_ANGLE = -0.606 // flipped out to the side and turned back towards the operator

/** Rotates a point of the flipped-out screen about its hinge. */
function onScreen(x: number, z: number, extraRot = 0): { p: V3; r: V3 } {
  const c = Math.cos(SCREEN_ANGLE)
  const s = Math.sin(SCREEN_ANGLE)
  return { p: [HINGE[0] + x * c + z * s, HINGE[1], HINGE[2] - x * s + z * c], r: [0, SCREEN_ANGLE + extraRot, 0] }
}

function humpGeometry() {
  const s = new Shape()
  const bw = 0.031
  const tw = 0.0205
  const h = 0.019
  const r = 0.004
  s.moveTo(-bw, 0)
  s.lineTo(bw, 0)
  s.lineTo(tw + r * 0.4, h - r)
  s.quadraticCurveTo(tw, h, tw - r, h)
  s.lineTo(-tw + r, h)
  s.quadraticCurveTo(-tw, h, -tw - r * 0.4, h - r)
  s.closePath()
  return new ExtrudeGeometry(s, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 3, curveSegments: 6 })
}

const lathe = (pts: [number, number][], seg = 96) => new LatheGeometry(pts.map(([r, a]) => new Vector2(r, a)), seg)

// barrel profile [radius, distance from the mount]: mount, rear barrel, control ring, scale window,
// zoom ring, gap, focus ring, front with the red L ring, front lip
const BARREL: [number, number][] = [
  [0.0352, 0.0035], [0.0385, 0.004], [0.0385, 0.016], [0.0398, 0.0165], [0.0398, 0.0395], [0.0412, 0.04],
  [0.0412, 0.0755], [0.0404, 0.076], [0.0404, 0.0825], [0.0412, 0.083], [0.0412, 0.0975], [0.0418, 0.098],
  [0.0418, 0.1045], [0.0408, 0.1068], [0.0392, 0.1073], [0.0362, 0.1073], [0.0352, 0.1062],
]
const FRONT_GLASS: [number, number][] = [[0.0353, 0.106], [0.03, 0.1069], [0.022, 0.1078], [0.012, 0.1083], [0.0001, 0.1085]]

export function CanonR6({ position, lamp }: { position?: V3; lamp?: Ref<MeshBasicMaterial> }) {
  const live = camMonitorTex()
  const logo = canonLogo()
  const badge = canonBadge()
  const ribs = lensRibs(176)

  const geo = useMemo(() => {
    const module = onScreen(0.0378, 0)
    const screen = onScreen(0.0378, -0.0051, Math.PI)
    return {
      body: bake([
        { g: new RoundedBoxGeometry(0.1292, 0.08, 0.0506, 4, 0.007), p: [-0.0154, 0.04, BACK / 2] },
        { g: humpGeometry(), p: [0, 0.0775, BACK + 0.0025] },
        { g: new CylinderGeometry(0.0125, 0.0125, 0.0075, 48), p: [-0.04, 0.0835, -0.024] }, // mode dial
        { g: new CylinderGeometry(0.0105, 0.0105, 0.0055, 40), p: [-0.066, 0.0858, -0.004] }, // main dial
        { g: new CylinderGeometry(0.0062, 0.0066, 0.0035, 32), p: [-0.069, 0.0832, 0.015], r: [0.4, 0, 0] }, // shutter
        { g: new CylinderGeometry(0.0085, 0.0085, 0.006, 32), p: [0.036, 0.083, -0.03] }, // photo / video switch
        { g: new CylinderGeometry(0.0352, 0.0352, 0.0035, 64), p: [0, AXIS_Y, 0.00175], r: flat }, // mount ring
        { g: new CylinderGeometry(0.0042, 0.0042, 0.002, 24), p: [0.041, 0.027, 0.001], r: flat }, // lens release
        { g: new CylinderGeometry(0.0122, 0.0122, 0.0032, 48), p: [-0.05, 0.03, BACK - 0.0016], r: flat }, // rear dial
        { g: new CylinderGeometry(0.0055, 0.0055, 0.0018, 24), p: [-0.05, 0.03, BACK - 0.0039], r: flat }, // SET
        { g: new CylinderGeometry(0.0045, 0.005, 0.004, 24), p: [-0.046, 0.061, BACK - 0.002], r: flat }, // joystick
        ...[[-0.068, 0.07], [-0.057, 0.07], [-0.031, 0.048], [-0.031, 0.036], [-0.04, 0.011], [-0.028, 0.011], [0.04, 0.07], [0.03, 0.07]].map(
          ([x, y]) => ({ g: new CylinderGeometry(0.0034, 0.0034, 0.0015, 20), p: [x, y, BACK - 0.00075] as V3, r: flat }),
        ),
        { g: new BoxGeometry(0.006, 0.04, 0.006), p: [0.051, 0.038, BACK - 0.002] }, // screen hinge
        { g: new BoxGeometry(0.003, 0.016, 0.022), p: [0.0401, AXIS_Y, 0.027] }, // AF/MF + IS switches
        { g: lathe(BARREL), p: [0, AXIS_Y, 0], r: flat },
        { g: new RoundedBoxGeometry(0.0715, 0.0505, 0.0095, 3, 0.003), ...module }, // the screen, flipped out
      ]),
      rubber: bake([
        { g: new RoundedBoxGeometry(0.04, 0.083, 0.0731, 4, 0.013), p: [-0.0692, 0.0415, -0.01405] }, // grip
        { g: new RoundedBoxGeometry(0.044, 0.03, 0.017, 4, 0.0075), p: [0, 0.086, -0.0571] }, // eyecup
        { g: new BoxGeometry(0.072, 0.051, 0.001), p: [0.0105, 0.038, BACK - 0.0005] }, // empty screen recess
        { g: new RoundedBoxGeometry(0.0012, 0.026, 0.022, 2, 0.0005), p: [0.0498, 0.053, -0.03] }, // port doors
        { g: new RoundedBoxGeometry(0.0012, 0.022, 0.022, 2, 0.0005), p: [0.0498, 0.026, -0.03] },
      ]),
      trim: bake([{ g: new BoxGeometry(0.0205, 0.0035, 0.0185), p: [0, 0.1008, -0.024] }]), // hot shoe
      ribs: bake([
        { g: new CylinderGeometry(0.0418, 0.0418, 0.0355, 96, 1, true), p: [0, AXIS_Y, 0.05775], r: flat }, // zoom
        { g: new CylinderGeometry(0.0416, 0.0416, 0.0145, 96, 1, true), p: [0, AXIS_Y, 0.09025], r: flat }, // focus
        { g: new CylinderGeometry(0.0389, 0.0389, 0.011, 96, 1, true), p: [0, AXIS_Y, 0.0101], r: flat }, // control
      ]),
      red: bake([{ g: new CylinderGeometry(0.04195, 0.04195, 0.0016, 96, 1, true), p: [0, AXIS_Y, 0.1012], r: flat }]),
      glass: bake([
        { g: lathe(FRONT_GLASS, 64), p: [0, AXIS_Y, 0], r: flat },
        { g: new PlaneGeometry(0.022, 0.016), p: [0, 0.087, -0.0658], r: [0, Math.PI, 0] }, // viewfinder
      ]),
      logo: bake([{ g: new PlaneGeometry(0.034, 0.0085), p: [0, 0.0885, 0.0027] }]),
      badge: bake([{ g: new PlaneGeometry(0.016, 0.01), p: [0.037, 0.064, 0.0005] }]),
      lamp: bake([{ g: new CircleGeometry(0.0026, 20), p: [-0.033, 0.071, 0.0005] }]),
      screen: bake([{ g: new PlaneGeometry(0.062, 0.0415), ...screen }]),
    }
  }, [])

  return (
    <group position={position}>
      <group position-z={-SOCKET_Z}>
        <mesh geometry={geo.body} castShadow receiveShadow>
          <meshStandardMaterial color="#141416" roughness={0.5} metalness={0.1} />
        </mesh>
        <mesh geometry={geo.rubber} castShadow>
          <meshStandardMaterial color="#0d0d0e" roughness={0.85} />
        </mesh>
        <mesh geometry={geo.trim}>
          <meshStandardMaterial color="#8d8f93" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh geometry={geo.ribs}>
          <meshStandardMaterial map={ribs} roughness={0.8} />
        </mesh>
        <mesh geometry={geo.red}>
          <meshStandardMaterial color="#c0151f" roughness={0.35} />
        </mesh>
        <mesh geometry={geo.glass}>
          <meshPhysicalMaterial
            color="#06080a"
            roughness={0.03}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.02}
            iridescence={0.8}
            iridescenceIOR={1.4}
            iridescenceThicknessRange={[180, 420]}
            envMapIntensity={2}
          />
        </mesh>
        <mesh geometry={geo.logo}>
          <meshBasicMaterial map={logo} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={geo.badge}>
          <meshBasicMaterial map={badge} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={geo.lamp}>
          <meshBasicMaterial ref={lamp} color="#ff2a2a" toneMapped={false} />
        </mesh>
        <mesh geometry={geo.screen}>
          <meshBasicMaterial map={live} />
        </mesh>
      </group>
    </group>
  )
}
