import type { ReactNode } from 'react'
import { chapters, type ChapterId } from '../content/content'
import { ArrowUpRight } from './Icons'

/** Chapter number + heading, the same on every chapter. */
export function ChapterHead({ id, title, children }: { id: ChapterId; title: string; children?: ReactNode }) {
  const i = chapters.findIndex((c) => c.id === id)
  return (
    <header className="chead">
      <p className="chead__num">
        <b>{chapters[i].num}</b> / {String(chapters.length).padStart(2, '0')}
      </p>
      <h2 className="chead__title">{title}</h2>
      {children}
    </header>
  )
}

/** External link with a small arrow. */
export function Ext({ href, children, className = 'link' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight className="link__arrow" />
    </a>
  )
}

/** A short "label: value" line list, used for gear, tools and details. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="facts">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Panel wrapper: the column of text that scrolls beside the room. */
export function Chapter({ id, side, children }: { id: ChapterId; side: 'left' | 'right'; children: ReactNode }) {
  const c = chapters.find((x) => x.id === id)!
  return (
    <section id={id} className={`chapter chapter--${side}`} aria-label={c.name}>
      <div className="panel">{children}</div>
    </section>
  )
}
