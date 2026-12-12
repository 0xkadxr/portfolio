import { useEffect, useState } from 'react'
import { APPS, appById, AppIcon } from './apps'
import { useOS, type AppId } from './store'
import { hero, signal, site } from '../content/content'
import { TRACK } from '../lib/sound'

const DOCK: AppId[] = ['about', 'films', 'terminal', 'contact']

function Status() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="phone__status" aria-hidden="true">
      <b>{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</b>
      <span>KΛDΣR OS</span>
      <span className="phone__batt">
        <i />
      </span>
    </div>
  )
}

/** On phones, KΛDΣR OS becomes a home screen: tap an app, it opens full screen. */
export function Phone() {
  const [current, setCurrent] = useState<AppId | null>(null)
  const playing = useOS((s) => s.playing)
  const setPlaying = useOS((s) => s.setPlaying)
  const app = current ? appById(current) : null

  useEffect(() => {
    document.documentElement.style.overflow = current ? 'hidden' : ''
  }, [current])

  return (
    <div className="phone">
      <Status />
      <header className="phone__head">
        <img src="brand/avatar-256.png" alt="" />
        <div>
          <p className="phone__word">
            K<span>Λ</span>D<span>Σ</span>R
          </p>
          <p className="phone__sub">{site.name}</p>
        </div>
        <a className="phone__room" href="index.html?skip">
          ← Room
        </a>
      </header>
      <button className={`phone__music ${playing ? 'is-on' : ''}`} onClick={() => setPlaying(!playing)} aria-pressed={playing}>
        <span className="eq" aria-hidden="true">
          <b />
          <b />
          <b />
        </span>
        {playing ? `Playing ${TRACK.title}` : `Play ${TRACK.title}`}
      </button>
      <ul className="phone__grid">
        {APPS.filter((a) => !DOCK.includes(a.id)).map((a) => (
          <li key={a.id}>
            <button onClick={() => setCurrent(a.id)}>
              <AppIcon app={a} size={62} />
              <span>{a.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="phone__widgets">
        <button className="widget widget--film" onClick={() => setCurrent('films')}>
          <img src={`https://i.ytimg.com/vi/${signal.films[0].id}/mqdefault.jpg`} alt="" loading="lazy" />
          <span>
            <small>Latest film</small>
            <b>{signal.films[0].en}</b>
          </span>
        </button>
        <button className="widget widget--stats" onClick={() => setCurrent('about')}>
          {hero.stats.slice(0, 2).map((st) => (
            <span key={st.label}>
              <b>
                {st.value}
                {st.suffix}
              </b>
              <small>{st.label}</small>
            </span>
          ))}
        </button>
      </div>
      <nav className="phone__dock" aria-label="Dock">
        {DOCK.map((id) => (
          <button key={id} onClick={() => setCurrent(id)} aria-label={appById(id).name}>
            <AppIcon app={appById(id)} size={58} />
          </button>
        ))}
      </nav>

      {app && (
        <div className="phone__sheet" role="dialog" aria-label={app.name}>
          <header className="phone__sheet-bar">
            <AppIcon app={app} size={26} />
            <h2>{app.name}</h2>
            <button onClick={() => setCurrent(null)}>Done</button>
          </header>
          <div className="phone__sheet-body">
            <app.Component />
          </div>
        </div>
      )}
    </div>
  )
}
