import { useEffect } from 'react'
import { photography, signal } from '../content/content'
import { useStore } from '../store/useStore'
import { stopScroll } from '../lib/scroll'

/** Full-screen photo viewer: arrows browse the series that was open, Esc or a click outside closes. */
export function Lightbox() {
  const photo = useStore((s) => s.photo)
  const photoSet = useStore((s) => s.photoSet)
  const setPhoto = useStore((s) => s.setPhoto)
  const all = photography.photos
  const set = photoSet.length ? photoSet : all.map((_, i) => i)
  const pos = photo === null ? -1 : Math.max(0, set.indexOf(photo))
  const n = set.length
  const go = (d: number) => setPhoto(set[(pos + d + n) % n])

  useEffect(() => {
    if (photo === null) return
    stopScroll(true)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPhoto(null)
      else if (e.key === 'ArrowRight') setPhoto(set[(pos + 1) % n])
      else if (e.key === 'ArrowLeft') setPhoto(set[(pos - 1 + n) % n])
    }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      stopScroll(false)
    }
  }, [photo, pos, n, set, setPhoto])

  // warm the next photo so browsing feels instant
  useEffect(() => {
    if (photo === null) return
    const img = new Image()
    img.src = `${all[set[(pos + 1) % n]].src}.webp`
  }, [photo, pos, n, set, all])

  if (photo === null) return null
  const p = all[photo]
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={p.alt} onClick={() => setPhoto(null)}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={`${p.src}.webp`} alt={p.alt} />
        <figcaption>
          <span>{p.alt}</span>
          <span>
            {pos + 1} / {n}
          </span>
        </figcaption>
      </figure>
      <button className="lightbox__btn lightbox__prev" onClick={(e) => (e.stopPropagation(), go(-1))} aria-label="Previous photo">
        ←
      </button>
      <button className="lightbox__btn lightbox__next" onClick={(e) => (e.stopPropagation(), go(1))} aria-label="Next photo">
        →
      </button>
      <button className="modal__close" onClick={() => setPhoto(null)}>
        Close
      </button>
    </div>
  )
}

/** YouTube player (privacy-enhanced embed), loaded only when a film is opened. */
export function FilmPlayer() {
  const film = useStore((s) => s.film)
  const setFilm = useStore((s) => s.setFilm)

  useEffect(() => {
    if (!film) return
    stopScroll(true)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setFilm(null)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      stopScroll(false)
    }
  }, [film, setFilm])

  if (!film) return null
  const f = signal.films.find((x) => x.id === film)
  return (
    <div className="player" role="dialog" aria-modal="true" aria-label={f?.en ?? 'Film'} onClick={() => setFilm(null)}>
      <div className="player__frame" onClick={(e) => e.stopPropagation()}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${film}?autoplay=1&rel=0`}
          title={f?.en ?? 'Film'}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
      <p className="player__cap" onClick={(e) => e.stopPropagation()}>
        {f?.en} ·{' '}
        <a href={`https://www.youtube.com/watch?v=${film}`} target="_blank" rel="noreferrer">
          Watch on YouTube
        </a>
      </p>
      <button className="modal__close" onClick={() => setFilm(null)}>
        Close
      </button>
    </div>
  )
}
