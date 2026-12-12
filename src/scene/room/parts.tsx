import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { Quaternion, Vector3, type Object3D } from 'three'
import { useStore } from '../../store/useStore'
import { scrollToId } from '../../lib/scroll'
import { sfx } from '../../lib/sound'

export type V3 = [number, number, number]

/** Room size in meters. Back wall at z = -D/2, the camera starts near z = +D/2. */
export const ROOM = { W: 5, D: 5, H: 2.75 }

/** A plain box with a standard material. */
export function Box({
  size,
  position,
  rotation,
  color = '#1a1a1a',
  roughness = 0.8,
  metalness = 0,
  shadow = true,
  children,
}: {
  size: V3
  position?: V3
  rotation?: V3
  color?: string
  roughness?: number
  metalness?: number
  shadow?: boolean
  children?: ReactNode
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow={shadow}>
      <boxGeometry args={size} />
      {children ?? <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />}
    </mesh>
  )
}

const UP = new Vector3(0, 1, 0)

/** A cylinder stretched between two points (tubes, legs, lamp arms). */
export function Rod({ from, to, r = 0.01, color = '#151515', roughness = 0.45, metalness = 0.5, shadow = true }: { from: V3; to: V3; r?: number; color?: string; roughness?: number; metalness?: number; shadow?: boolean }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new Vector3(...from)
    const b = new Vector3(...to)
    const d = b.clone().sub(a)
    const len = d.length()
    const quat = new Quaternion().setFromUnitVectors(UP, d.normalize())
    return { pos: a.add(b).multiplyScalar(0.5), quat, len }
  }, [from, to])
  return (
    <mesh position={pos} quaternion={quat} castShadow={shadow}>
      <cylinderGeometry args={[r, r, len, 12]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  )
}

/** Points an object's +Z axis at a world target (for lights, cameras, lamp heads). */
export function useAim(ref: React.RefObject<Object3D | null>, target: V3) {
  useLayoutEffect(() => {
    const o = ref.current
    if (!o) return
    o.updateWorldMatrix(true, false)
    o.lookAt(...target)
  }, [ref, target])
}

/**
 * Makes a group hoverable and clickable. Click jumps to the chapter `id`,
 * or runs `onSelect` when given (the main monitor opens KΛDΣR OS).
 */
export function Hotspot({ id, label, onSelect, children }: { id: string; label: string; onSelect?: () => void; children: ReactNode }) {
  const over = useRef(false)
  const setHovered = useStore((s) => s.setHovered)

  const enter = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (over.current) return
    over.current = true
    setHovered(label)
    document.body.style.cursor = 'pointer'
  }
  const leave = () => {
    over.current = false
    setHovered(null)
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    sfx.click()
    if (onSelect) onSelect()
    else scrollToId(id)
  }

  return (
    <group onPointerOver={enter} onPointerOut={leave} onClick={click}>
      {children}
    </group>
  )
}
