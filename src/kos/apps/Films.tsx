import { useState } from 'react'
import { signal, socialHref } from '../content/content'
import { Glyph } from '../os/icons'
import { Chips, Label, Marked } from './ui'

/** A small video player: pick a film, it plays right inside the window. */
export function Films() {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const film = signal.films[i]
  const yt = socialHref('youtube')
  return (
    <div className="app app--films">
      <div className="films__player">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${film.id}?autoplay=1&rel=0&modestbranding=1`}
            title={film.en}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button className="films__poster" onClick={() => setPlaying(true)} aria-label={`Play: ${film.en}`}>
            <img src={`https://i.ytimg.com/vi/${film.id}/maxresdefault.jpg`} alt="" onError={(e) => ((e.currentTarget.src = `https://i.ytimg.com/vi/${film.id}/hqdefault.jpg`))} />
            <span className="films__play">{Glyph.playSolid}</span>
            <span className="films__len">{film.length}</span>
          </button>
        )}
        <div className="films__caption">
          <p className="films__ar" lang="ar" dir="rtl">
            {film.title}
          </p>
          <p className="films__en">{film.en}</p>
        </div>
      </div>
      <aside className="films__side">
        <h3>
          <Marked text={signal.title} />
        </h3>
        <p className="muted">{signal.lead}</p>
        <ul className="films__list">
          {signal.films.map((f, k) => (
            <li key={f.id}>
              <button
                aria-current={k === i}
                onClick={() => {
                  setI(k)
                  setPlaying(true)
                }}
              >
                <img src={`https://i.ytimg.com/vi/${f.id}/mqdefault.jpg`} alt="" loading="lazy" />
                <span>
                  <b>{f.en}</b>
                  <small>{f.length}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Label>Gear</Label>
        <Chips items={signal.gear} tone="solid" />
        <Label>Editing</Label>
        <Chips items={signal.toolkit} />
        {yt && (
          <a className="bbtn bbtn--black" href={yt} target="_blank" rel="noreferrer">
            YouTube @kaderbmr {Glyph.arrow}
          </a>
        )}
      </aside>
    </div>
  )
}
