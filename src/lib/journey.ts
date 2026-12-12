import { chapters } from '../content/content'

/** Section ids in journey order. Index 0 is the hero. */
export const STATIONS = ['hero', ...chapters.map((c) => c.id)] as const

/** Accent per station. The brand uses one color, the logo yellow, everywhere. */
export const BRAND_YELLOW = '#F4E35D'
export const ACCENTS = STATIONS.map(() => BRAND_YELLOW)

type RGB = { r: number; g: number; b: number }
const toRgb = (h: string): RGB => ({
  r: parseInt(h.slice(1, 3), 16) / 255,
  g: parseInt(h.slice(3, 5), 16) / 255,
  b: parseInt(h.slice(5, 7), 16) / 255,
})
const accentColors = ACCENTS.map(toRgb)
const hex2 = (v: number) => Math.round(v * 255).toString(16).padStart(2, '0')

/**
 * Mutable, per-frame journey state. Read it inside render loops instead of
 * React state so scrolling never triggers React re-renders.
 */
export const journey = {
  /** float 0..5 (0 = hero, 5 = core) */
  t: 0,
  /** progress of the last section (0..1) */
  end: 0,
  /** current accent color, sRGB 0..1 (blends between chapters) */
  accent: { ...accentColors[0] } as RGB,
  accentHex: ACCENTS[0],
}

let anchors: number[] = []
let lastMeasure = 0

function measure() {
  anchors = STATIONS.map((id) => {
    const el = document.getElementById(id)
    if (!el) return 0
    return el.getBoundingClientRect().top + window.scrollY
  })
  lastMeasure = performance.now()
}

const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Recomputes journey.t from the page scroll position. Cheap; call every frame. */
export function updateJourney() {
  if (!anchors.length || performance.now() - lastMeasure > 1000) measure()
  const y = window.scrollY
  const vh = window.innerHeight
  let t = 0
  for (let i = 0; i < anchors.length - 1; i++) {
    const next = anchors[i + 1]
    const start = next - vh * 0.9
    const stop = next - vh * 0.12
    if (y < start) {
      t = i
      break
    }
    if (y < stop) {
      t = i + smoother(clamp01((y - start) / (stop - start)))
      break
    }
    t = i + 1
  }
  journey.t = t

  const last = anchors[anchors.length - 1] ?? 0
  const maxY = document.documentElement.scrollHeight - vh
  journey.end = maxY > last ? clamp01((y - last) / (maxY - last)) : 0

  const i = Math.floor(t)
  const f = t - i
  const a = accentColors[Math.min(i, accentColors.length - 1)]
  const b = accentColors[Math.min(i + 1, accentColors.length - 1)]
  journey.accent.r = a.r + (b.r - a.r) * f
  journey.accent.g = a.g + (b.g - a.g) * f
  journey.accent.b = a.b + (b.b - a.b) * f
  journey.accentHex = '#' + hex2(journey.accent.r) + hex2(journey.accent.g) + hex2(journey.accent.b)
  return t
}

if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => (lastMeasure = 0))
}
