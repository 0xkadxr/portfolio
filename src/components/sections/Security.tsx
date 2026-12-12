import { breach, school, system } from '../../content/content'
import { EstinLogo } from '../ThemeSwitch'
import { useStore } from '../../store/useStore'
import { InjectionDemo } from '../InjectionDemo'
import { Chapter, ChapterHead } from '../ui'

export function Security() {
  const launchOS = useStore((s) => s.launchOS)
  return (
    <Chapter id="security" side="left">
      <ChapterHead id="security" title="Security" />
      <a className="schoolcard" href={school.url} target="_blank" rel="noreferrer">
        <EstinLogo height={34} />
        <span className="schoolcard__text">
          <b>{school.program}</b>
          <span>
            {school.name} · {school.site} ↗
          </span>
        </span>
      </a>
      <p className="lead">{system.lead}</p>
      <p className="meta">{system.certifications.join(' · ')}</p>

      <h3 className="sub">School projects</h3>
      <ol className="projects">
        {system.projects.map((p) => (
          <li key={p.title}>
            <h4>{p.title}</h4>
            <p className="projects__kind">{p.kind}</p>
            <p>{p.summary}</p>
          </li>
        ))}
      </ol>

      <h3 className="sub">Coursework</h3>
      <div className="skills">
        {system.skillGroups.map((g) => (
          <div key={g.name}>
            <h4>{g.name}</h4>
            <ul>
              {g.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="block">
        <h3 className="block__title">{breach.heading}</h3>
        <p className="lead">{breach.lead}</p>
        <p>{breach.body}</p>
        <h3 className="sub">What I test for</h3>
        <ul className="tests">
          {breach.testFor.map((t) => (
            <li key={t.title}>
              <h4>{t.title}</h4>
              <p>{t.text}</p>
            </li>
          ))}
        </ul>
        <h3 className="sub">How I work</h3>
        <ol className="steps">
          {breach.method.map((m) => (
            <li key={m.title}>
              <b>{m.title}.</b> {m.text}
            </li>
          ))}
        </ol>
        <p className="meta">{breach.note}</p>
      </div>

      <InjectionDemo />

      <div className="oscta">
        <p>
          The monitor on the desk runs <b>KΛDΣR OS</b>: the same portfolio as a little operating system, with windows, a
          terminal and a dock.
        </p>
        <button className="btn btn--line" onClick={launchOS}>
          Open KΛDΣR OS
        </button>
      </div>
    </Chapter>
  )
}
