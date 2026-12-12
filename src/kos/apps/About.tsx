import { core, hero, site } from '../content/content'
import { Chips, CountUp, Label, Marked, OpenApp } from './ui'

export function About() {
  return (
    <div className="app app--about">
      <div className="about__head">
        <img className="about__avatar" src="brand/avatar-256.png" alt="KΛDΣR logo: line-art portrait of Kader" width={256} height={256} />
        <div>
          <p className="about__word" aria-label="KADER">
            K<span>Λ</span>D<span>Σ</span>R
          </p>
          <p className="about__name">{site.name}</p>
          <p className="about__school">{site.roles[0]}</p>
        </div>
      </div>
      <h3 className="about__title">
        <Marked text={core.title} />
      </h3>
      <p className="lead">{site.intro}</p>
      <ul className="stats">
        {hero.stats.map((s) => (
          <li key={s.label}>
            <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
            <span>{s.label}</span>
          </li>
        ))}
      </ul>
      <Label>What I do</Label>
      <Chips items={site.roles.slice(1)} tone="solid" />
      <Label>Open to</Label>
      <Chips items={core.openTo} />
      <Label>Languages</Label>
      <Chips items={site.languages} />
      <div className="row">
        <OpenApp id="films" solid>
          Watch my films
        </OpenApp>
        <OpenApp id="studio">See my design work</OpenApp>
        <OpenApp id="contact">Contact me</OpenApp>
      </div>
    </div>
  )
}
