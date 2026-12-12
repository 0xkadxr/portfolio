import { useState } from 'react'
import { photography, socialHref } from '../content/content'
import { Glyph } from '../os/icons'
import { Label, Marked } from './ui'

/** The ESTIN campus series: a big viewer, thumbnails, and the clips from the same walk. */
export function Photos() {
  const [tab, setTab] = useState<'photos' | 'clips'>('photos')
  const [i, setI] = useState(0)
  const list = photography.photos
  const ig = socialHref('instagram')
  return (
    <div className="app app--photos">
      <div className="photos__view">
        {tab === 'photos' ? (
          <img key={list[i].src} src={`${list[i].src}.webp`} alt={list[i].alt} />
        ) : (
          <div className="photos__clips">
            {photography.clips.map((c) => (
              <video key={c.src} src={`${c.src}.mp4`} poster={`${c.src}.jpg`} muted loop autoPlay playsInline aria-label={c.alt} />
            ))}
          </div>
        )}
      </div>
      <aside className="photos__side">
        <h3>
          <Marked text={photography.title} />
        </h3>
        <p className="muted">{photography.lead}</p>
        <div className="photos__tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'photos'} onClick={() => setTab('photos')}>
            Photos · {list.length}
          </button>
          <button role="tab" aria-selected={tab === 'clips'} onClick={() => setTab('clips')}>
            Clips · {photography.clips.length}
          </button>
        </div>
        {tab === 'photos' ? (
          <>
            <ul className="photos__thumbs">
              {list.map((p, k) => (
                <li key={p.src}>
                  <button aria-current={k === i} onClick={() => setI(k)} aria-label={p.alt}>
                    <img src={`${p.src}-sm.webp`} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="photos__cap">
              {list[i].alt} · {i + 1}/{list.length}
            </p>
          </>
        ) : (
          <p className="photos__cap">{photography.clipsNote}</p>
        )}
        <Label>{photography.shotOn}</Label>
        {ig && (
          <a className="bbtn bbtn--black" href={ig} target="_blank" rel="noreferrer">
            Instagram @kader.bmr {Glyph.arrow}
          </a>
        )}
      </aside>
    </div>
  )
}
