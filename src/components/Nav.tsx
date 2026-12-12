import { useEffect, useState } from 'react'
import { chapters, site } from '../content/content'
import { useStore } from '../store/useStore'
import { scrollToId, stopScroll } from '../lib/scroll'
import { setSoundEnabled, sfx, TRACK } from '../lib/sound'
import { Wordmark } from './Wordmark'
import { ThemeSwitch } from './ThemeSwitch'

export function Nav() {
  const active = useStore((s) => s.active)
  const sound = useStore((s) => s.sound)
  const setSound = useStore((s) => s.setSound)
  const launchOS = useStore((s) => s.launchOS)
  const [open, setOpen] = useState(false)
  // past the intro, the nav needs a solid bar (light mode) so links never sit on panel text
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.55)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    stopScroll(open)
    document.documentElement.classList.toggle('menu-open', open)
  }, [open])

  const go = (id: string) => {
    sfx.click()
    setOpen(false)
    scrollToId(id)
  }

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    setSoundEnabled(next)
  }

  return (
    <>
      <nav className="nav" aria-label="Main" data-solid={solid}>
        <button className="nav__brand" onClick={() => go('hero')} aria-label={`${site.brand}, back to the start`}>
          <Wordmark label={site.brand} />
        </button>
        <ul className="nav__links">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button aria-current={active === i + 1 ? 'true' : undefined} onClick={() => go(c.id)}>
                {c.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="nav__tools">
          <ThemeSwitch />
          <button className="nav__sound" aria-pressed={sound} onClick={toggleSound} title={`Music: ${TRACK.title}`}>
            <span className={`bars ${sound ? 'is-on' : ''}`} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {sound ? 'Sound on' : 'Sound off'}
          </button>
          <button className="nav__os" onClick={launchOS}>
            KΛDΣR OS
          </button>
          <button className="nav__menu" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Open menu">
            Menu
          </button>
        </div>
      </nav>

      {open && (
        <div className="menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="menu__top">
            <Wordmark label={site.brand} />
            <div className="menu__tools">
              <ThemeSwitch />
              <button className="nav__menu" onClick={() => setOpen(false)} aria-label="Close menu">
                Close
              </button>
            </div>
          </div>
          <ol>
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button onClick={() => go(c.id)} aria-current={active === i + 1 ? 'true' : undefined}>
                  <span>{c.num}</span>
                  {c.name}
                </button>
              </li>
            ))}
          </ol>
          <div className="menu__foot">
            <button className="btn btn--line" onClick={() => (setOpen(false), launchOS())}>
              Open KΛDΣR OS
            </button>
            <button className="btn btn--ghost" onClick={toggleSound} aria-pressed={sound}>
              {sound ? 'Sound on' : 'Sound off'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
