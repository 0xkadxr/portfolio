import { useEffect, useState } from 'react'
import { useOS } from './store'

const LINES = [
  'KΛDΣR OS 26.12 · tty1',
  '[  OK  ] Mounted /home/kader',
  '[  OK  ] Started design.service',
  '[  OK  ] Started film.service',
  '[  OK  ] Started redteam.service',
  '[  OK  ] Reached target: Portfolio',
]

/** A short boot sequence, then two ways in. */
export function Boot() {
  const boot = useOS((s) => s.boot)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= LINES.length) return
    const id = setTimeout(() => setN((v) => v + 1), n === 0 ? 260 : 150)
    return () => clearTimeout(id)
  }, [n])
  const done = n >= LINES.length
  useEffect(() => {
    if (!done) return
    const onKey = (e: KeyboardEvent) => e.key === 'Enter' && boot(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, boot])
  return (
    <div className="boot">
      <div className="boot__box">
        <img src="brand/avatar-256.png" alt="" className="boot__logo" />
        {LINES.slice(0, n).map((l) => (
          <p key={l} className={l.startsWith('[') ? 'ok' : 'head'}>
            {l}
          </p>
        ))}
        {done && (
          <div className="boot__actions">
            <button className="bbtn bbtn--yellow" onClick={() => boot(true)} autoFocus>
              Start with music
            </button>
            <button className="bbtn bbtn--ghost" onClick={() => boot(false)}>
              Start quietly
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
