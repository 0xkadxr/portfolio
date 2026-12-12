import { useState } from 'react'
import { core, site } from '../../content/content'
import { useStore } from '../../store/useStore'
import { scrollToId } from '../../lib/scroll'
import { Chapter, ChapterHead, Ext } from '../ui'

export function Contact() {
  const [copied, setCopied] = useState(false)
  const simple = useStore((s) => s.simple)
  const setSimple = useStore((s) => s.setSimple)
  const webgl = useStore((s) => s.webgl)
  const launchOS = useStore((s) => s.launchOS)

  const copy = async () => {
    if (!site.email) return
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  }

  return (
    <Chapter id="contact" side="left">
      <ChapterHead id="contact" title="Contact" />
      <p className="lead">{core.contactText}</p>
      {site.email && (
        <div className="email">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <button className="btn btn--ghost" onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}

      <h3 className="sub">Right now</h3>
      <ul className="now">
        {core.now.map((n) => (
          <li key={n.label}>
            <span>{n.label}</span>
            {n.text}
          </li>
        ))}
      </ul>

      <h3 className="sub">Open to</h3>
      <ul className="plain">
        {core.openTo.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>

      <h3 className="sub">Elsewhere</h3>
      <ul className="socials">
        {site.socials.map((s) =>
          s.href ? (
            <li key={s.key}>
              <Ext href={s.href} className="social">
                <span>{s.label}</span>
                <span className="social__handle">{s.handle}</span>
              </Ext>
            </li>
          ) : null,
        )}
      </ul>
      <p className="meta">Languages: {site.languages.join(', ')}</p>

      <footer className="foot">
        <p>
          © {site.year} {site.name} · {site.location}
        </p>
        <div className="foot__links">
          <button onClick={launchOS}>View as KΛDΣR OS</button>
          {webgl && <button onClick={() => setSimple(!simple)}>{simple ? 'Turn the 3D room on' : 'Turn the 3D room off'}</button>}
          <button onClick={() => scrollToId('hero')}>Back to the start</button>
        </div>
      </footer>
    </Chapter>
  )
}
