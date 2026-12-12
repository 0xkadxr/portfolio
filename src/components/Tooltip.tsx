import { useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'

/** Small label that follows the cursor over clickable objects in the room. */
export function Tooltip() {
  const hovered = useStore((s) => s.hovered)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (ref.current) ref.current.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 16}px)`
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return (
    <div className="tip" ref={ref} data-show={!!hovered} aria-hidden="true">
      {hovered}
    </div>
  )
}
