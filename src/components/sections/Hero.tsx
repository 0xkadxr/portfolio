import { hero, school, site } from '../../content/content'
import { Mail, SocialIcon } from '../Icons'
import { EstinLogo } from '../ThemeSwitch'
import { scrollToId } from '../../lib/scroll'
import { useStore } from '../../store/useStore'

export function Hero() {
  const launchOS = useStore((s) => s.launchOS)
  return (
    <section id="hero" className="hero" aria-label="Introduction">
      <div className="hero__inner">
        <p className="hero__kicker">
          Portfolio {site.year} · {site.location}
        </p>
        <h1 className="hero__name">{site.name}</h1>
        <p className="hero__line">{hero.line}</p>
        <a className="hero__school" href={school.url} target="_blank" rel="noreferrer">
          <EstinLogo height={22} />
          <span>
            {school.program} · {school.site}
          </span>
        </a>
        <div className="hero__actions">
          <button className="btn btn--solid" onClick={() => scrollToId('films')}>
            {hero.primaryCta}
          </button>
          <button className="btn btn--line" onClick={launchOS}>
            {hero.osCta}
          </button>
        </div>
        <ul className="hero__links" aria-label="Links">
          {site.socials.map((s) =>
            s.href ? (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noreferrer" aria-label={`${s.label} · ${s.handle}`} title={`${s.label} · ${s.handle}`}>
                  {s.key === 'brand' ? <img src="brand/213-mark-white.png" alt="" width={22} height={12} /> : <SocialIcon k={s.key} />}
                </a>
              </li>
            ) : null,
          )}
          {site.email && (
            <li>
              <a href={`mailto:${site.email}`} aria-label={`Email · ${site.email}`} title={site.email}>
                <Mail />
              </a>
            </li>
          )}
        </ul>
      </div>
      <p className="hero__hint">{hero.hint}</p>
    </section>
  )
}
