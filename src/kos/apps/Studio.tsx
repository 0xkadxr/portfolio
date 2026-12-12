import { socialHref, studio } from '../content/content'
import { Glyph } from '../os/icons'
import { Chips, Label, Marked, OpenApp } from './ui'

export function Studio() {
  const behance = socialHref('behance')
  return (
    <div className="app app--studio">
      <div className="studio__intro">
        <div>
          <h3>
            <Marked text={studio.title} />
          </h3>
          <p className="muted">{studio.lead}</p>
        </div>
        <div className="studio__side">
          <Label>Tools</Label>
          <Chips items={studio.tools} tone="solid" />
          {behance && (
            <a className="bbtn bbtn--yellow" href={behance} target="_blank" rel="noreferrer">
              All projects on Behance {Glyph.arrow}
            </a>
          )}
        </div>
      </div>
      <ul className="covers">
        {studio.identities.map((p) => (
          <li key={p.title}>
            <a href={p.href} target="_blank" rel="noreferrer" className="cover">
              <span className="cover__img">
                <img src={p.cover} alt={`${p.title}: ${p.kind}`} loading="lazy" referrerPolicy="no-referrer" />
              </span>
              <span className="cover__meta">
                <b>{p.title}</b>
                <small>{p.kind}</small>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Label>What I design</Label>
      <Chips items={studio.skills} />
      <div className="row">
        <OpenApp id="brand" solid>
          Open 213wear
        </OpenApp>
      </div>
    </div>
  )
}
