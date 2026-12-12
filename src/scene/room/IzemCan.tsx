import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import { LatheGeometry, SRGBColorSpace, Vector2 } from 'three'
import type { V3 } from './parts'

/**
 * IZEM Energy by ifri, 25 cl slim can at real size (Ø 53 mm × 134 mm).
 * The label is unwrapped from the product sheet (front, back and side views stitched into one
 * 360° texture, studio lighting flattened); the lid is the sheet's top view.
 */
const R = 0.0265
const LABEL_Y0 = 0.0085 // the print starts above the bottom dome…
const NECK_Y = 0.1205 // …runs up the body…
const LABEL_Y1 = 0.1285 // …and over the neck taper
const NECK_R = 0.0246
const LID_Y = 0.1322
const LID_R = 0.0237

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Points evenly spaced in height, so the texture rows map straight onto the can. */
function labelProfile(n = 48) {
  const pts: Vector2[] = []
  for (let i = 0; i < n; i++) {
    const y = LABEL_Y0 + ((LABEL_Y1 - LABEL_Y0) * i) / (n - 1)
    const t = Math.min(1, Math.max(0, (y - NECK_Y) / (LABEL_Y1 - NECK_Y)))
    pts.push(new Vector2(R - (R - NECK_R) * smooth(t), y))
  }
  return pts
}

const BOTTOM: [number, number][] = [
  [0.0206, 0],
  [0.0218, 0.0006],
  [0.0236, 0.002],
  [0.0252, 0.004],
  [0.0261, 0.006],
  [R, LABEL_Y0],
]
/** Rolled lip around the lid: up the outside, over the top, down the inside. */
const SEAM: [number, number][] = [
  [NECK_R, LABEL_Y1],
  [0.025, 0.13],
  [0.0253, 0.1316],
  [0.0252, 0.1332],
  [0.0247, 0.134],
  [0.024, 0.1338],
  [LID_R, LID_Y + 0.0002],
]

const lathe = (pts: [number, number][]) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 64)

export function IzemCan({ position, rotation = 0 }: { position: V3; rotation?: number }) {
  const [label, lid] = useTexture(['props/izem-label.webp', 'props/izem-lid.webp'])
  for (const t of [label, lid]) {
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
  }
  const geo = useMemo(
    () => ({
      // starts at the back (−π) so the texture's seam is behind the can and its centre faces +z
      label: new LatheGeometry(labelProfile(), 64, -Math.PI, Math.PI * 2),
      bottom: lathe(BOTTOM),
      seam: lathe(SEAM),
    }),
    [],
  )
  return (
    <group position={position} rotation-y={rotation}>
      <mesh geometry={geo.label} castShadow receiveShadow>
        <meshStandardMaterial map={label} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh geometry={geo.bottom} castShadow>
        <meshStandardMaterial color="#b9bcc0" metalness={0.9} roughness={0.32} />
      </mesh>
      <mesh geometry={geo.seam} castShadow>
        <meshStandardMaterial color="#c9ccd0" metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh position-y={LID_Y} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[LID_R + 0.0003, 48]} />
        <meshStandardMaterial map={lid} metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  )
}
