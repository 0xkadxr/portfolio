import { useEffect, useRef } from 'react'
import { useOS } from '../os/store'
import { currentTime, duration, levels, progress, seek, TRACK } from '../lib/sound'
import { Glyph } from '../os/icons'

const fmt = (s: number) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00')

/** Player for the site soundtrack, with a live visualizer. */
export function Music() {
  const playing = useOS((s) => s.playing)
  const setPlaying = useOS((s) => s.setPlaying)
  const canvas = useRef<HTMLCanvasElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const time = useRef<HTMLSpanElement>(null)
  const playingRef = useRef(playing)
  playingRef.current = playing

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const n = 28
    const buf = new Float32Array(n)
    const smooth = new Float32Array(n)
    let raf = 0
    const draw = (now: number) => {
      const w = (c.width = c.clientWidth * devicePixelRatio)
      const h = (c.height = c.clientHeight * devicePixelRatio)
      levels(buf, now / 1000, playingRef.current)
      ctx.clearRect(0, 0, w, h)
      const gap = w / n
      for (let i = 0; i < n; i++) {
        smooth[i] += (buf[i] - smooth[i]) * 0.25
        const bh = Math.max(4 * devicePixelRatio, smooth[i] * h * 0.92)
        ctx.fillStyle = '#0b0b0c'
        ctx.fillRect(i * gap + gap * 0.18, h - bh, gap * 0.64, bh)
      }
      if (bar.current) bar.current.style.transform = `scaleX(${progress()})`
      if (time.current) time.current.textContent = `${fmt(currentTime())} / ${fmt(duration())}`
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="app app--music">
      <div className="music__cover">
        <img src="brand/avatar-256.png" alt="" className={playing ? 'spin' : ''} />
      </div>
      <p className="music__title">{TRACK.title}</p>
      <p className="muted">{TRACK.artist} · dark design · security · suspense</p>
      <canvas ref={canvas} className="music__viz" aria-hidden="true" />
      <div
        className="music__progress"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          seek((e.clientX - r.left) / r.width)
        }}
        role="slider"
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress() * 100)}
      >
        <div ref={bar} />
      </div>
      <span ref={time} className="music__time">
        0:00 / 0:00
      </span>
      <button className="music__play" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? Glyph.pause : Glyph.playSolid}
      </button>
    </div>
  )
}
