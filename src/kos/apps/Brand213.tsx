import { useState } from 'react'
import { socialHref, studio } from '../content/content'
import { Glyph } from '../os/icons'
import { Picture } from './ui'

/** 213wear as a little store window. */
export function Brand213() {
  const b = studio.brand
  const [i, setI] = useState(0)
  const ig = socialHref('brand')
  return (
    <div className="app app--brand">
      <div className="brand__photo">
        <Picture src={b.photos[i].src} alt={b.photos[i].alt} />
        <div className="brand__thumbs">
          {b.photos.map((p, k) => (
            <button key={p.src} aria-current={k === i} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
              <Picture src={p.src} alt="" />
            </button>
          ))}
        </div>
      </div>
      <div className="brand__info">
        <div className="brand__logo">
          <img src="brand/213-mark-white.png" alt="213wear logo: the Arabic numerals ٢١٣" width={472} height={247} />
        </div>
        <p className="label">{b.kind}</p>
        <h3>{b.name}</h3>
        <p>{b.text}</p>
        <ul className="brand__facts">
          <li>
            <b>Personalized</b>
            <span>printing on demand</span>
          </li>
          <li>
            <b>All of Algeria</b>
            <span>home delivery</span>
          </li>
        </ul>
        {ig && (
          <a className="bbtn bbtn--yellow" href={ig} target="_blank" rel="noreferrer">
            {b.cta} {Glyph.arrow}
          </a>
        )}
      </div>
    </div>
  )
}
