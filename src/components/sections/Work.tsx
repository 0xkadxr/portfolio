import { useEffect, useRef, useState } from 'react'
import { clubs, photography, signal, socialHref, type PhotoSeries } from '../../content/content'
import { useStore } from '../../store/useStore'
import { prefersReducedMotion } from '../../lib/env'
import { Chapter, ChapterHead, Ext, Facts } from '../ui'
import { Play } from '../Icons'

// ───────────────────────── 01 · Films ─────────────────────────
export function Films() {
  const setFilm = useStore((s) => s.setFilm)
  return (
    <Chapter id="films" side="left">
      <ChapterHead id="films" title={signal.heading} />
      <p className="lead">{signal.lead}</p>
      <h3 className="sub">{signal.filmsTitle}</h3>
      <ul className="films">
        {signal.films.map((f) => (
          <li key={f.id}>
            <button className="film" onClick={() => setFilm(f.id)} aria-label={`Play ${f.en}`}>
              <span className="film__thumb">
                <img src={`https://i.ytimg.com/vi/${f.id}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" width={320} height={180} />
                <span className="film__play" aria-hidden="true">
                  <Play />
                </span>
                <span className="film__len">{f.length}</span>
              </span>
              <span className="film__text">
                <span className="film__ar" lang="ar" dir="rtl">
                  {f.title}
                </span>
                <span className="film__en">{f.en}</span>
                <span className="film__views">{f.views} views</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Facts
        rows={[
          ['Cameras', signal.gear.join(', ')],
          ['Editing', signal.toolkit.join(', ')],
        ]}
      />
      <div className="links">
        <Ext href={socialHref('youtube')!}>YouTube · @kaderbmr</Ext>
        <Ext href={socialHref('instagram')!}>Instagram · @kader.bmr</Ext>
      </div>
    </Chapter>
  )
}

// ───────────────────────── 02 · Photography ─────────────────────────
function Clip({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || prefersReducedMotion() || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) void v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.35 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} className="clip" src={`${src}.mp4`} poster={`${src}.jpg`} muted loop playsInline preload="none" aria-label={alt} />
}

export function Photos() {
  const setPhoto = useStore((s) => s.setPhoto)
  const [series, setSeries] = useState<PhotoSeries | 'all'>('all')
  const list = photography.photos.map((p, i) => ({ ...p, i })).filter((p) => series === 'all' || p.series === series)
  const note = photography.series.find((x) => x.id === series)?.note
  return (
    <Chapter id="photos" side="left">
      <ChapterHead id="photos" title={photography.heading} />
      <p className="lead">{photography.lead}</p>
      <div className="seg" role="tablist" aria-label="Photo series">
        <button role="tab" aria-selected={series === 'all'} onClick={() => setSeries('all')}>
          All <span>{photography.photos.length}</span>
        </button>
        {photography.series.map((x) => (
          <button key={x.id} role="tab" aria-selected={series === x.id} onClick={() => setSeries(x.id)}>
            {x.name} <span>{photography.photos.filter((p) => p.series === x.id).length}</span>
          </button>
        ))}
      </div>
      <p className="meta">
        {note ? `${note} · ` : ''}
        {photography.shotOn}
      </p>
      <ul className="photos" data-series={series}>
        {list.map((p) => (
          <li key={p.src}>
            <button
              onClick={() =>
                setPhoto(
                  p.i,
                  list.map((x) => x.i),
                )
              }
              aria-label={`Open photo: ${p.alt}`}
            >
              <img src={`${p.src}-sm.webp`} alt={p.alt} loading="lazy" decoding="async" width={540} height={720} />
            </button>
          </li>
        ))}
      </ul>
      <h3 className="sub">{photography.clipsTitle}</h3>
      <p className="meta">{photography.clipsNote}</p>
      <div className="clips">
        {photography.clips.map((c) => (
          <Clip key={c.src} src={c.src} alt={c.alt} />
        ))}
      </div>
      <div className="links">
        <Ext href={socialHref('instagram')!}>More on Instagram · @kader.bmr</Ext>
      </div>
    </Chapter>
  )
}

// ───────────────────────── 03 · Clubs ─────────────────────────
export function Clubs() {
  return (
    <Chapter id="clubs" side="left">
      <ChapterHead id="clubs" title={clubs.heading} />
      <p className="lead">{clubs.lead}</p>
      <ul className="clubs">
        {clubs.list.map((c) => (
          <li key={c.id} className="club">
            <img src={`clubs/${c.id}.webp`} alt={`${c.name} logo`} width={64} height={64} loading="lazy" />
            <div>
              <h3>{c.name}</h3>
              <p className="club__role">{c.role}</p>
              <p>{c.text}</p>
              {c.link && <Ext href={c.link.href}>{c.link.label}</Ext>}
            </div>
          </li>
        ))}
      </ul>
    </Chapter>
  )
}
