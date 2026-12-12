import { clubs } from '../content/content'
import { Glyph } from '../os/icons'
import { Marked } from './ui'

/** The ESTIN clubs Kader organizes with and films for. */
export function Clubs() {
  return (
    <div className="app app--clubs">
      <h3>
        <Marked text={clubs.title} />
      </h3>
      <p className="muted">{clubs.lead}</p>
      <ul className="clubs__list">
        {clubs.list.map((c) => (
          <li key={c.id} className="clubs__card">
            <img src={`clubs/${c.id}.webp`} alt={`${c.name} logo`} width={72} height={72} />
            <div>
              <h4>{c.name}</h4>
              <p className="label">{c.role}</p>
              <p>{c.text}</p>
              {c.link && (
                <a className="bbtn" href={c.link.href} target="_blank" rel="noreferrer">
                  {c.link.label} {Glyph.arrow}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
