import { socialHref, studio } from '../../content/content'
import { Chapter, ChapterHead, Ext, Facts } from '../ui'

// ───────────────────────── 04 · Design ─────────────────────────
export function Design() {
  return (
    <Chapter id="design" side="right">
      <ChapterHead id="design" title={studio.heading} />
      <p className="lead">{studio.lead}</p>
      <p>{studio.self}</p>
      <h3 className="sub">{studio.identitiesTitle}</h3>
      <ul className="works">
        {studio.identities.map((p) => (
          <li key={p.title}>
            <a className="work" href={p.href} target="_blank" rel="noreferrer">
              <img src={p.cover} alt={`${p.title}: ${p.kind}`} loading="lazy" referrerPolicy="no-referrer" width={404} height={316} />
              <span className="work__title">{p.title}</span>
              <span className="work__kind">{p.kind}</span>
            </a>
          </li>
        ))}
      </ul>
      <Facts
        rows={[
          ['Work', studio.skills.join(', ')],
          ['Tools', studio.tools.join(', ')],
        ]}
      />
      <div className="links">
        <Ext href={socialHref('behance')!}>{studio.behanceCta}</Ext>
      </div>
    </Chapter>
  )
}

// ───────────────────────── 05 · 213wear ─────────────────────────
export function Wear() {
  const b = studio.brand
  return (
    <Chapter id="wear" side="right">
      <ChapterHead id="wear" title={b.name}>
        <p className="chead__kind">{b.kind}</p>
      </ChapterHead>
      <p className="lead">{b.text}</p>
      <ul className="tees">
        {b.photos.map((p) => (
          <li key={p.src}>
            <img src={`${p.src}.webp`} alt={p.alt} loading="lazy" width={600} height={750} />
          </li>
        ))}
      </ul>
      <div className="links">
        <Ext href={socialHref('brand')!}>{b.cta}</Ext>
      </div>
    </Chapter>
  )
}
