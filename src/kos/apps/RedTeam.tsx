import { breach } from '../content/content'
import { Glyph } from '../os/icons'
import { Marked, OpenApp } from './ui'

export function RedTeam() {
  return (
    <div className="app app--redteam">
      <div className="redteam__hero">
        <h3>
          <Marked text={breach.title} />
        </h3>
        <p className="lead">{breach.lead}</p>
        <p className="muted">{breach.body}</p>
        <div className="row">
          <OpenApp id="inbox" solid>
            Try the demo: hijack a fake AI
          </OpenApp>
        </div>
      </div>
      <p className="label">What I test for</p>
      <ul className="cards cards--3">
        {breach.testFor.map((t, i) => (
          <li key={t.title} className="card card--dark">
            <p className="card__top">
              <span>{String(i + 1).padStart(2, '0')}</span>
            </p>
            <h4>{t.title}</h4>
            <p>{t.text}</p>
          </li>
        ))}
      </ul>
      <p className="label">{breach.methodTitle}</p>
      <ol className="steps">
        {breach.method.map((m) => (
          <li key={m.title}>
            <b>{m.title}</b>
            <span>{m.text}</span>
          </li>
        ))}
      </ol>
      <blockquote className="quote">{breach.quote}</blockquote>
      <p className="note-line">
        {Glyph.shield} {breach.note}
      </p>
    </div>
  )
}
