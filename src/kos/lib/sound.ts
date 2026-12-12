/**
 * Background music ("Zero Day"). Nothing plays until the visitor asks for it,
 * and the file only downloads at that moment.
 */
export const TRACK = { src: 'audio/zero-day.m4a', title: 'Zero Day', artist: 'KΛDΣR' }
const VOLUME = 0.5

let audio: HTMLAudioElement | null = null
let ctx: AudioContext | null = null
let analyser: AnalyserNode | null = null
let fadeId = 0

function ensure() {
  if (!audio) {
    audio = new Audio(TRACK.src)
    audio.loop = true
    audio.preload = 'auto'
    audio.crossOrigin = 'anonymous'
    audio.volume = 0
  }
  if (!ctx) {
    try {
      ctx = new AudioContext()
      const src = ctx.createMediaElementSource(audio)
      analyser = ctx.createAnalyser()
      analyser.fftSize = 128
      src.connect(analyser).connect(ctx.destination)
    } catch {
      /* visualizer unavailable: plain playback still works */
    }
  }
  if (ctx?.state === 'suspended') void ctx.resume()
  return audio
}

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

export function play() {
  const a = ensure()
  void a.play().catch(() => {})
  fadeTo(VOLUME, 1400)
}

export function pause() {
  fadeTo(0, 500, () => audio?.pause())
}

export const progress = () => (audio && audio.duration ? audio.currentTime / audio.duration : 0)
export const duration = () => audio?.duration ?? 0
export const currentTime = () => audio?.currentTime ?? 0
export function seek(fraction: number) {
  if (audio && audio.duration) audio.currentTime = fraction * audio.duration
}

/** 0..1 levels for a bar visualizer (falls back to a gentle fake wave). */
export function levels(out: Float32Array, t: number, playing: boolean) {
  if (analyser && playing) {
    const data = new Uint8Array(analyser.frequencyBinCount)
    analyser.getByteFrequencyData(data)
    for (let i = 0; i < out.length; i++) out[i] = (data[Math.floor((i / out.length) * data.length * 0.7)] ?? 0) / 255
  } else {
    for (let i = 0; i < out.length; i++) out[i] = playing ? 0.3 + 0.25 * Math.sin(t * 3 + i * 0.6) : 0.06
  }
}
