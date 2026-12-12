import { useRef, type PointerEvent as RPointerEvent } from 'react'
import { DOCK_H, MENU_H, useOS, type Win } from './store'
import { appById, AppIcon } from './apps'
import { Glyph } from './icons'

/** A draggable, resizable, neo-brutalist window. */
export function Window({ win, z, active }: { win: Win; z: number; active: boolean }) {
  const app = appById(win.id)
  const { move, focus, close, minimize, toggleMaximize, resize } = useOS.getState()
  const drag = useRef<{ px: number; py: number; x: number; y: number; w: number; h: number; mode: 'move' | 'resize' } | null>(null)

  const start = (mode: 'move' | 'resize') => (e: RPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return
    if ((e.target as HTMLElement).closest('button')) return
    if (mode === 'move' && win.maximized) return
    e.preventDefault()
    focus(win.id)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { px: e.clientX, py: e.clientY, x: win.x, y: win.y, w: win.w, h: win.h, mode }
  }
  const onMove = (e: RPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.px
    const dy = e.clientY - d.py
    if (d.mode === 'move') move(win.id, d.x + dx, d.y + dy)
    else resize(win.id, d.w + dx, d.h + dy)
  }
  const end = () => (drag.current = null)

  const style = win.maximized
    ? { zIndex: z, left: 10, top: MENU_H + 10, width: 'calc(100vw - 20px)', height: `calc(100vh - ${MENU_H + DOCK_H + 16}px)` }
    : { zIndex: z, left: 0, top: 0, width: win.w, height: win.h, transform: `translate(${win.x}px, ${win.y}px)` }

  return (
    <section
      className={`win ${active ? 'is-active' : ''} ${win.maximized ? 'is-max' : ''}`}
      style={{ ...style, display: win.minimized ? 'none' : undefined }}
      role="dialog"
      aria-label={app.name}
      onPointerDown={() => focus(win.id)}
    >
      <header
        className="win__bar"
        onPointerDown={start('move')}
        onPointerMove={onMove}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={() => toggleMaximize(win.id)}
      >
        <AppIcon app={app} size={22} />
        <h2>{app.name}</h2>
        <div className="win__btns">
          <button onClick={() => minimize(win.id)} aria-label={`Minimize ${app.name}`}>
            {Glyph.minus}
          </button>
          <button onClick={() => toggleMaximize(win.id)} aria-label={`${win.maximized ? 'Restore' : 'Maximize'} ${app.name}`}>
            {Glyph.square}
          </button>
          <button className="win__close" onClick={() => close(win.id)} aria-label={`Close ${app.name}`}>
            {Glyph.close}
          </button>
        </div>
      </header>
      <div className="win__body">
        <app.Component />
      </div>
      {!win.maximized && (
        <span
          className="win__grip"
          onPointerDown={start('resize')}
          onPointerMove={onMove}
          onPointerUp={end}
          onPointerCancel={end}
          aria-hidden="true"
        />
      )}
    </section>
  )
}
