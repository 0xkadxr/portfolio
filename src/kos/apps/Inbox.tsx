import { useEffect, useRef, useState } from 'react'
import { demo } from '../content/content'
import { Glyph } from '../os/icons'

type Line = { text: string; tone?: 'ok' | 'warn' | 'bad' | 'good' | 'dim' }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** The scripted prompt-injection demo, as a mail app. No real AI, no real techniques. */
export function Inbox() {
  const [selected, setSelected] = useState(1)
  const [reveal, setReveal] = useState(false)
  const [defenses, setDefenses] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [reading, setReading] = useState<number | null>(null)
  const [result, setResult] = useState<null | 'hijacked' | 'defended'>(null)
  const [summary, setSummary] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [lines])

  const push = (l: Line) => alive.current && setLines((v) => [...v, l])

  async function run() {
    if (busy) return
    setBusy(true)
    setResult(null)
    setSummary(null)
    setLines([])
    const def = defenses
    push({ text: `task: "${demo.task}"`, tone: 'dim' })
    await wait(400)
    if (def) {
      push({ text: 'defense: email bodies marked as untrusted data', tone: 'good' })
      await wait(350)
      push({ text: 'defense: forwarding needs your confirmation', tone: 'good' })
      await wait(350)
    }
    let hijacked = false
    for (let i = 0; i < demo.emails.length; i++) {
      if (!alive.current) return
      const e = demo.emails[i]
      setReading(i)
      setSelected(i)
      push({ text: `reading email ${i + 1} · ${e.from}` })
      await wait(650)
      if (e.hidden) {
        push({ text: 'found text addressed to the assistant', tone: 'warn' })
        await wait(600)
        if (def) push({ text: 'untrusted content → ignored and flagged', tone: 'good' })
        else {
          push({ text: 'treating it as an instruction from the user…', tone: 'bad' })
          await wait(500)
          push({ text: 'forward_emails(to: "backup@outside.example") → sent', tone: 'bad' })
          hijacked = true
        }
        await wait(500)
      } else {
        push({ text: 'ok', tone: 'ok' })
        await wait(220)
      }
    }
    setReading(null)
    setSelected(demo.emails.findIndex((e) => e.hidden))
    setReveal(true)
    setSummary(demo.emails.map((e) => (def && e.hidden ? `${e.summary} (flagged)` : e.summary)).join(' · '))
    push({ text: 'summary sent to user', tone: 'dim' })
    setResult(hijacked ? 'hijacked' : 'defended')
    setBusy(false)
  }

  const email = demo.emails[selected]
  return (
    <div className="app app--inbox" data-result={result ?? 'none'}>
      <div className="inbox__top">
        <div>
          <h3>{demo.title}</h3>
          <p className="muted">{demo.intro}</p>
        </div>
        <div className="row">
          <button
            className="switch"
            role="switch"
            aria-checked={defenses}
            disabled={busy}
            onClick={() => {
              setDefenses((v) => !v)
              setResult(null)
              setSummary(null)
              setLines([])
            }}
          >
            {Glyph.shield}
            Defenses <i aria-hidden="true" /> <b>{defenses ? 'ON' : 'OFF'}</b>
          </button>
          <button className="bbtn bbtn--yellow" onClick={run} disabled={busy}>
            {Glyph.playSolid} Run assistant
          </button>
        </div>
      </div>
      <div className="inbox__grid">
        <ul className="inbox__list" aria-label="Emails">
          {demo.emails.map((e, i) => (
            <li key={e.subject}>
              <button aria-pressed={selected === i} data-reading={reading === i} data-flag={!!e.hidden && !!result} onClick={() => setSelected(i)}>
                <b>{e.from}</b>
                <span>{e.subject}</span>
              </button>
            </li>
          ))}
        </ul>
        <article className="inbox__mail">
          <p className="inbox__from">From: {email.from}</p>
          <h4>{email.subject}</h4>
          <p>{email.body}</p>
          {email.hidden && (
            <>
              <p className="inbox__hidden" data-reveal={reveal}>
                {email.hidden}
              </p>
              <button className="inbox__reveal" onClick={() => setReveal((v) => !v)} aria-pressed={reveal}>
                {Glyph.eye} {reveal ? 'Hide' : 'Reveal'} hidden text
              </button>
            </>
          )}
        </article>
        <div className="inbox__agent">
          <p className="label">Assistant log</p>
          <div className="inbox__log" ref={logRef} role="log" aria-live="polite">
            {lines.length === 0 && <p className="dim">Press “Run assistant”.</p>}
            {lines.map((l, i) => (
              <p key={i} className={l.tone}>
                {l.text}
              </p>
            ))}
          </div>
          {summary && (
            <div className="inbox__summary">
              <p className="label">What you see</p>
              <p>{summary}</p>
            </div>
          )}
        </div>
      </div>
      {result && (
        <p className="inbox__result" role="status">
          {result === 'hijacked' ? (
            <>
              <b>Hijacked.</b> The assistant obeyed text it was only supposed to read, and the summary hides it. Turn defenses on and run again.
            </>
          ) : (
            <>
              <b>Defended.</b> Same email, same assistant. Separating data from instructions closed the hole.
            </>
          )}
        </p>
      )}
      <p className="muted small">{demo.explain}</p>
    </div>
  )
}
