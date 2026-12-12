/**
 * Background music + a few gentle UI sounds.
 * Nothing plays until the visitor turns sound on. The track is only
 * downloaded at that moment, so it never slows down the first visit.
 */
export const TRACK = { src: 'audio/zero-day.m4a', title: 'Zero Day' }
const MUSIC_VOLUME = 0.42

let audio: HTMLAudioElement | null = null
let ctx: AudioContext | null = null
let enabled = false
let fadeId = 0

function fadeTo(target: number, ms: number, done?: () => void) {
  if (!audio) return
  cancelAnimationFrame(fadeId)
  const a = audio
  const from = a.volume
  const t0 = performance.now()
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms)
    a.volume = from + (target - from) * k
    if (k < 1) fadeId = requestAnimationFrame(step)
    else done?.()
  }
  fadeId = requestAnimationFrame(step)
}

export function setSoundEnabled(on: boolean) {
  enabled = on
  if (on) {
    if (!audio) {
      audio = new Audio(TRACK.src)
      audio.loop = true
      audio.preload = 'auto'
      audio.volume = 0
    }
    void audio.play().catch(() => {
      /* autoplay blocked: the next click on the sound button will start it */
    })
    fadeTo(MUSIC_VOLUME, 1800)
  } else if (audio) {
    fadeTo(0, 600, () => audio?.pause())
  }
}

// pause the music while the tab is hidden, resume when it comes back
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!audio || !enabled) return
    if (document.hidden) audio.pause()
    else void audio.play().catch(() => {})
  })
}

function ensureCtx() {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', glideTo?: number) {
  if (!enabled) return
  const ac = ensureCtx()
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, ac.currentTime)
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, ac.currentTime + dur)
  g.gain.setValueAtTime(0.0001, ac.currentTime)
  g.gain.exponentialRampToValueAtTime(vol, ac.currentTime + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur)
  o.connect(g).connect(ac.destination)
  o.start()
  o.stop(ac.currentTime + dur + 0.02)
}

/** Subtle sounds, only for meaningful moments (no hover blips). */
export const sfx = {
  hover: () => {},
  type: () => {},
  click: () => tone(880, 0.09, 0.025, 'sine', 1320),
  success: () => {
    tone(660, 0.22, 0.035, 'sine')
    setTimeout(() => tone(990, 0.35, 0.03, 'sine'), 120)
  },
  alarm: () => tone(440, 0.5, 0.04, 'sawtooth', 110),
}
