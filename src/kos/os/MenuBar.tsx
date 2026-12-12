import { useEffect, useRef, useState } from 'react'
import { useFrontId, useOS } from './store'
import { APPS, appById, AppIcon } from './apps'
import { TRACK } from '../lib/sound'

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000 * 15)
    return () => clearInterval(id)
  }, [])
  return (
    <time dateTime={now.toISOString()}>
      {now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
    </time>
  )
}

export function MenuBar() {
  const front = useFrontId()
  const open = useOS((s) => s.open)
  const playing = useOS((s) => s.playing)
  const setPlaying = useOS((s) => s.setPlaying)
  const [menu, setMenu] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menu) return
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setMenu(false)
    window.addEventListener('pointerdown', off)
    return () => window.removeEventListener('pointerdown', off)
  }, [menu])

  const launch = (id: (typeof APPS)[number]['id']) => {
    setMenu(false)
    const a = appById(id)
    open(id, a.size)
  }

  return (
    <header className="menubar">
      <button className="menubar__logo" onClick={() => launch('about')} aria-label="About KΛDΣR">
        <img src="brand/avatar-256.png" alt="" />
        <b>
          K<span>Λ</span>D<span>Σ</span>R OS
        </b>
      </button>
      <div className="menubar__apps" ref={ref}>
        <button onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-haspopup="menu">
          Apps
        </button>
        {menu && (
          <ul className="menu" role="menu">
            {APPS.map((a) => (
              <li key={a.id} role="none">
                <button role="menuitem" onClick={() => launch(a.id)}>
                  <AppIcon app={a} size={22} />
                  <span>{a.name}</span>
                  <small>{a.hint}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {front && <span className="menubar__front">{appById(front).name}</span>}
      <div className="menubar__right">
        <a className="menubar__room" href="index.html?skip" title="Back to the 3D room">
          ← Room
        </a>
        <button className={`menubar__music ${playing ? 'is-on' : ''}`} onClick={() => setPlaying(!playing)} aria-pressed={playing} aria-label={playing ? 'Pause music' : 'Play music'}>
          <span className="eq" aria-hidden="true">
            <b />
            <b />
            <b />
          </span>
          {playing ? TRACK.title : 'Music'}
        </button>
        <button className="menubar__hire" onClick={() => launch('contact')}>
          Hire me
        </button>
        <Clock />
      </div>
    </header>
  )
}
