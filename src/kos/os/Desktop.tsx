import { useEffect, useRef } from 'react'
import { useOS } from './store'
import { APPS, AppIcon } from './apps'
import { Window } from './Window'
import { MenuBar } from './MenuBar'
import { Dock } from './Dock'
import { hero, site } from '../content/content'

const DESK_ICONS = ['about', 'films', 'photos', 'clubs', 'studio', 'brand', 'redteam', 'inbox', 'terminal', 'school', 'music', 'contact'] as const

function Sticker() {
  const text = hero.ring.repeat(2)
  return (
    <div className="sticker" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <path id="ring" d="M60 60 m-50 0 a50 50 0 1 1 100 0 a50 50 0 1 1 -100 0" />
        </defs>
        <text>
          <textPath href="#ring" textLength="312">
            {text}
          </textPath>
        </text>
      </svg>
      <img src="brand/avatar-256.png" alt="" />
    </div>
  )
}

export function Desktop() {
  const windows = useOS((s) => s.windows)
  const order = useOS((s) => s.order)
  const open = useOS((s) => s.open)
  const wall = useRef<HTMLDivElement>(null)

  // the giant wordmark drifts a little with the mouse
  useEffect(() => {
    const el = wall.current
    if (!el) return
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2
      const y = (e.clientY / window.innerHeight - 0.5) * 2
      el.style.setProperty('--px', String(x))
      el.style.setProperty('--py', String(y))
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // open "About me" on first visit so the desktop is never empty
  useEffect(() => {
    const t = setTimeout(() => {
      if (!Object.keys(useOS.getState().windows).length) open('about', APPS[0].size)
    }, 350)
    return () => clearTimeout(t)
  }, [open])

  const front = [...order].reverse().find((id) => windows[id] && !windows[id]!.minimized)

  return (
    <div className="desktop">
      <div className="wallpaper" ref={wall} aria-hidden="true">
        <div className="wallpaper__word">
          K<span>Λ</span>D<span>Σ</span>R
        </div>
        <Sticker />
        <p className="wallpaper__tag">
          {site.name} · {site.location}
        </p>
      </div>

      <MenuBar />

      <ul className="desk-icons" aria-label="Desktop">
        {DESK_ICONS.map((id) => {
          const app = APPS.find((a) => a.id === id)!
          return (
            <li key={id}>
              <button onClick={() => open(id, app.size)}>
                <AppIcon app={app} size={58} />
                <span>{app.name}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <aside className="note" aria-label="How to use">
        <i className="note__tape" aria-hidden="true" />
        <p className="note__title">Welcome to KΛDΣR OS</p>
        <p>Open any app to explore my work. Drag windows around, double-click a title bar to maximize.</p>
        <p>
          New here? Open <button onClick={() => open('terminal', APPS.find((a) => a.id === 'terminal')!.size)}>Terminal</button> and type <code>help</code>, or try to{' '}
          <button onClick={() => open('inbox', APPS.find((a) => a.id === 'inbox')!.size)}>hijack my AI</button>.
        </p>
      </aside>

      {order.map((id, i) => {
        const w = windows[id]
        return w ? <Window key={id} win={w} z={10 + i} active={front === id} /> : null
      })}

      <Dock />
    </div>
  )
}
