import { useState } from 'react'
import { system } from '../content/content'
import { Glyph } from '../os/icons'
import { Marked, Tabs } from './ui'
import { EstinBadge } from '../os/EstinBadge'

type Pane = 'projects' | 'skills' | 'certs'

export function School() {
  const [pane, setPane] = useState<Pane>('projects')
  return (
    <div className="app app--school">
      <EstinBadge />
      <h3>
        <Marked text={system.title} />
      </h3>
      <p className="muted">{system.lead}</p>
      <Tabs
        value={pane}
        onChange={setPane}
        tabs={[
          { id: 'projects', label: 'Projects' },
          { id: 'skills', label: 'Skill map' },
          { id: 'certs', label: 'Certificates' },
        ]}
      />
      {pane === 'projects' && (
        <ul className="cards cards--3">
          {system.projects.map((p, i) => (
            <li key={p.title} className="card">
              <p className="card__top">
                <span>{p.kind}</span>
                <span>{String(i + 1).padStart(2, '0')}</span>
              </p>
              <h4>{p.title}</h4>
              <p>{p.summary}</p>
            </li>
          ))}
        </ul>
      )}
      {pane === 'skills' && (
        <div className="cards cards--3">
          {system.skillGroups.map((g) => (
            <div key={g.name} className="card card--yellow">
              <h4>{g.name}</h4>
              <ul className="ticks">
                {g.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {pane === 'certs' && (
        <ul className="certs">
          {system.certifications.map((c) => (
            <li key={c}>
              {Glyph.shield}
              <span>
                <b>{c}</b>
                <small>Fortinet Network Security Expert</small>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
