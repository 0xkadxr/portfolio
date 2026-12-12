import { useState, type FormEvent } from 'react'
import { core, site } from '../content/content'
import { Glyph } from '../os/icons'
import { Chips, Label, Marked } from './ui'

/** Contact card + a compose form that opens the visitor's own mail app (no server, no tracking). */
export function Contact() {
  const [copied, setCopied] = useState(false)
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const copy = async () => {
    if (!site.email) return
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard blocked */
    }
  }
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!site.email) return
    const subject = encodeURIComponent(`Hello Kader${name ? `, from ${name}` : ''}`)
    const body = encodeURIComponent(msg)
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
  }
  return (
    <div className="app app--contact">
      <h3 className="contact__title">
        <Marked text={`${core.contactTitle.replace('.', '')} *now*.`} />
      </h3>
      <p className="muted">{core.contactText}</p>
      {site.email && (
        <div className="contact__mail">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <button className="bbtn" onClick={copy}>
            {copied ? Glyph.check : Glyph.copy} {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}
      <form className="compose" onSubmit={send}>
        <label>
          <span>Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Recruiter, club, friend…" />
        </label>
        <label>
          <span>Message</span>
          <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} placeholder="Say hi, share a project, an AI security challenge…" />
        </label>
        <button className="bbtn bbtn--black" type="submit">
          Write it in my mail app {Glyph.arrow}
        </button>
      </form>
      <Label>Find me</Label>
      <ul className="links">
        {site.socials
          .filter((s) => s.href)
          .map((s) => (
            <li key={s.key}>
              <a href={s.href!} target="_blank" rel="noreferrer">
                <b>{s.label}</b>
                <small>{s.handle}</small>
                {Glyph.arrow}
              </a>
            </li>
          ))}
      </ul>
      <Label>Open to</Label>
      <Chips items={core.openTo} />
    </div>
  )
}
