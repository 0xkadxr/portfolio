import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/**
 * Every surface texture in the room is drawn in code on a <canvas>:
 * no image downloads for wood, fabric or screens. Photos and logos are real files in public/.
 */

const cache = new Map<string, CanvasTexture>()

type Opts = { repeat?: [number, number]; linear?: boolean }

export function make(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, opts: Opts = {}) {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx, w, h)
  const tex = new CanvasTexture(canvas)
  if (!opts.linear) tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  if (opts.repeat) {
    tex.wrapS = tex.wrapT = RepeatWrapping
    tex.repeat.set(...opts.repeat)
  }
  cache.set(key, tex)
  return tex
}

/** Deterministic pseudo-random numbers so the room looks the same on every visit. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export const FONT = '"Inter Variable", "Inter", system-ui, sans-serif'
export const DISPLAY = '"Inter Tight Variable", "Inter Variable", system-ui, sans-serif'
export const MONO = '"JetBrains Mono", ui-monospace, monospace'

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

// ───────────────────────── Wood ─────────────────────────

/** Long wavy grain lines along x. */
function grain(c: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, h: number, n: number, dark: string, light: string) {
  for (let g = 0; g < n; g++) {
    c.globalAlpha = 0.05 + r() * 0.12
    c.strokeStyle = r() > 0.45 ? dark : light
    c.lineWidth = 0.6 + r() * 1.8
    const yy = y + r() * h
    const amp = 0.6 + r() * 2.4
    const f = 0.004 + r() * 0.01
    const ph = r() * 10
    c.beginPath()
    for (let k = 0; k <= w; k += 12) {
      const v = yy + Math.sin(k * f + ph) * amp + Math.sin(k * f * 3.1 + ph) * amp * 0.3
      if (k === 0) c.moveTo(x + k, v)
      else c.lineTo(x + k, v)
    }
    c.stroke()
  }
  c.globalAlpha = 1
}

/** Dark walnut floor planks. The texture covers 1.5 m × 1.5 m, planks run along v (front to back). */
export function floorPlanks() {
  return make(
    'floor',
    1024,
    1024,
    (c, w, h) => {
      const r = rng(11)
      const cols = 10
      const pw = w / cols
      c.save()
      c.translate(w, 0)
      c.rotate(Math.PI / 2) // draw planks horizontally, then rotate so they run along v
      for (let i = 0; i < cols; i++) {
        let x = -r() * 500
        while (x < h) {
          const len = 520 + r() * 640
          const l = 13 + r() * 6
          c.fillStyle = `hsl(${19 + r() * 7}, ${34 + r() * 12}%, ${l}%)`
          c.fillRect(x, i * pw, len, pw)
          grain(c, r, x, i * pw, len, pw, 16, '#0b0604', '#5b3a24')
          // soft sheen variation along the plank
          const g = c.createLinearGradient(x, 0, x + len, 0)
          g.addColorStop(0, 'rgba(0,0,0,0.18)')
          g.addColorStop(0.5, 'rgba(255,220,180,0.03)')
          g.addColorStop(1, 'rgba(0,0,0,0.16)')
          c.fillStyle = g
          c.fillRect(x, i * pw, len, pw)
          c.fillStyle = 'rgba(0,0,0,0.75)'
          c.fillRect(x + len - 2, i * pw, 2, pw)
          x += len
        }
        c.fillStyle = 'rgba(0,0,0,0.7)'
        c.fillRect(0, i * pw, h, 2)
      }
      c.restore()
    },
    { repeat: [5 / 1.5, 5 / 1.5] },
  )
}

/** Walnut board, grain along u. Used by the desk top and the shelves. */
export function walnut() {
  return make('walnut', 1024, 256, (c, w, h) => {
    const r = rng(5)
    c.fillStyle = '#3b2416'
    c.fillRect(0, 0, w, h)
    grain(c, r, 0, 0, w, h, 90, '#160b05', '#6e4a2f')
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, 'rgba(255,210,160,0.05)')
    g.addColorStop(1, 'rgba(0,0,0,0.2)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
}

/** Slat wood, grain along v (the slats are vertical). */
export function slatWood() {
  return make('slat', 64, 1024, (c, w, h) => {
    const r = rng(3)
    c.fillStyle = '#3a2416'
    c.fillRect(0, 0, w, h)
    c.save()
    c.translate(w, 0)
    c.rotate(Math.PI / 2)
    grain(c, r, 0, 0, h, w, 26, '#140904', '#6a462b')
    c.restore()
  })
}

/** Wall plaster: light, with barely visible noise. The wall material tints it dark at night. */
export function plaster() {
  return make(
    'plaster',
    512,
    512,
    (c, w, h) => {
      const r = rng(21)
      c.fillStyle = '#dedad2'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 7000; i++) {
        const v = 200 + Math.floor(r() * 40)
        c.fillStyle = `rgba(${v},${v - 3},${v - 8},0.35)`
        c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2)
      }
    },
    { repeat: [1, 1] },
  )
}

/** Charcoal loop-pile rug with a thin yellow border line. 3.0 m × 2.6 m. */
export function rugTex() {
  return make('rug', 1024, 888, (c, w, h) => {
    const r = rng(8)
    const tile = document.createElement('canvas')
    tile.width = tile.height = 128
    const t = tile.getContext('2d')!
    t.fillStyle = '#202021'
    t.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 2600; i++) {
      const v = 22 + Math.floor(r() * 26)
      t.fillStyle = `rgb(${v},${v},${v + 1})`
      t.fillRect(r() * 128, r() * 128, 1.5, 1.5)
    }
    c.fillStyle = c.createPattern(tile, 'repeat')!
    c.fillRect(0, 0, w, h)
    // woven rows
    c.globalAlpha = 0.18
    for (let y = 0; y < h; y += 4) {
      c.fillStyle = y % 8 ? '#111' : '#2e2e2e'
      c.fillRect(0, y, w, 1)
    }
    c.globalAlpha = 1
    // border lines
    const inset = 34
    c.strokeStyle = '#c8a92e'
    c.lineWidth = 5
    c.strokeRect(inset, inset, w - inset * 2, h - inset * 2)
    c.globalAlpha = 0.6
    c.lineWidth = 2
    c.strokeRect(inset + 14, inset + 14, w - (inset + 14) * 2, h - (inset + 14) * 2)
    c.globalAlpha = 1
  })
}

/** Black chair mesh. */
export function meshFabric() {
  return make(
    'mesh',
    128,
    128,
    (c, w, h) => {
      c.fillStyle = '#111112'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#26262a'
      c.lineWidth = 1
      for (let i = 0; i < w; i += 4) {
        c.beginPath()
        c.moveTo(i + 0.5, 0)
        c.lineTo(i + 0.5, h)
        c.stroke()
        c.beginPath()
        c.moveTo(0, i + 0.5)
        c.lineTo(w, i + 0.5)
        c.stroke()
      }
    },
    { repeat: [6, 8] },
  )
}

// ───────────────────────── Glows (used with additive blending) ─────────────────────────

/** White → transparent radial falloff. */
export function radialGlow() {
  return make('radial', 256, 256, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.35, 'rgba(255,255,255,0.45)')
    g.addColorStop(0.7, 'rgba(255,255,255,0.1)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
}

/** LED panel diffuser: bright middle, slightly darker edges. */
export function panelGlow() {
  return make('panel-glow', 128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.75)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.7, '#e8e3d8')
    g.addColorStop(1, '#a9a399')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
}

/** Bright at both side edges, dark in the middle: light from the LED strips grazing the slats. */
export function slatGlow() {
  return make('slat-glow', 256, 4, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.1, 'rgba(255,255,255,0.45)')
    g.addColorStop(0.3, 'rgba(255,255,255,0.08)')
    g.addColorStop(0.5, 'rgba(255,255,255,0)')
    g.addColorStop(0.7, 'rgba(255,255,255,0.08)')
    g.addColorStop(0.9, 'rgba(255,255,255,0.45)')
    g.addColorStop(1, 'rgba(255,255,255,1)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
}

/** White on the left edge fading to nothing on the right. */
export function edgeGlow() {
  return make('edge', 256, 4, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.12, 'rgba(255,255,255,0.55)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.14)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
}

// ───────────────────────── Brand ─────────────────────────

/** The KΛDΣR wordmark. `glow` draws a soft blurred version for the backlight. */
export function wordmark(glow: boolean) {
  return make(glow ? 'wm-glow' : 'wm', 2048, 560, (c, w, h) => {
    c.font = `800 360px ${DISPLAY}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (glow) {
      c.fillStyle = 'rgba(255,255,255,0.9)'
      c.shadowColor = 'rgba(255,255,255,1)'
      for (const b of [70, 40, 18]) {
        c.shadowBlur = b
        c.fillText('KΛDΣR', w / 2, h / 2 + 14)
      }
    } else {
      // dark letters with a faint top light, like painted metal
      const g = c.createLinearGradient(0, h * 0.2, 0, h * 0.8)
      g.addColorStop(0, '#2b2b2c')
      g.addColorStop(1, '#0e0e0f')
      c.fillStyle = g
      c.fillText('KΛDΣR', w / 2, h / 2 + 14)
    }
  })
}

/** The KΛDΣR letters as solid white shapes: the lit (light mode) face of the sign, tinted yellow by its material. */
export function wordmarkLit() {
  return make('wm-lit', 2048, 560, (c, w, h) => {
    c.font = `800 360px ${DISPLAY}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#ffffff'
    c.fillText('KΛDΣR', w / 2, h / 2 + 14)
  })
}

// ───────────────────────── Screens ─────────────────────────

/** Main monitor: KΛDΣR OS wallpaper with a terminal. `draw` re-renders it (cursor blink, live time). */
export function mainScreen() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 584
  const c = canvas.getContext('2d')!
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  const draw = (cursor: boolean) => {
    const w = canvas.width
    const h = canvas.height
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#16130a')
    sky.addColorStop(0.45, '#6f5a17')
    sky.addColorStop(0.72, '#d9b62f')
    sky.addColorStop(1, '#2a240f')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    // two mountain ridges
    const ridge = (base: number, amp: number, color: string, seed: number) => {
      const r = rng(seed)
      c.fillStyle = color
      c.beginPath()
      c.moveTo(0, h)
      for (let x = 0; x <= w; x += 32) c.lineTo(x, base - Math.abs(Math.sin(x * 0.006 + seed)) * amp - r() * amp * 0.25)
      c.lineTo(w, h)
      c.fill()
    }
    ridge(h * 0.74, 90, '#3b3110', 2)
    ridge(h * 0.86, 70, '#14110a', 5)
    // menu bar
    c.fillStyle = 'rgba(10,10,10,0.75)'
    c.fillRect(0, 0, w, 26)
    c.fillStyle = '#F4E35D'
    c.font = `800 15px ${DISPLAY}`
    c.fillText('KΛDΣR OS', 14, 18)
    c.fillStyle = '#d8d4c6'
    c.font = `500 13px ${FONT}`
    c.fillText('Files   Films   Studio   Terminal', 110, 18)
    const now = new Date()
    c.textAlign = 'right'
    c.fillText(now.toTimeString().slice(0, 5), w - 14, 18)
    c.textAlign = 'left'
    // terminal window
    const tx = 270
    const ty = 150
    const tw = 484
    const th = 250
    c.fillStyle = 'rgba(0,0,0,0.5)'
    roundRect(c, tx + 6, ty + 10, tw, th, 12)
    c.fill()
    c.fillStyle = '#0c0c0d'
    roundRect(c, tx, ty, tw, th, 12)
    c.fill()
    c.fillStyle = '#1b1b1d'
    roundRect(c, tx, ty, tw, 30, 12)
    c.fill()
    c.fillRect(tx, ty + 18, tw, 12)
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
      c.fillStyle = col
      c.beginPath()
      c.arc(tx + 20 + i * 20, ty + 15, 6, 0, Math.PI * 2)
      c.fill()
    })
    c.fillStyle = '#8c8a83'
    c.font = `500 13px ${MONO}`
    c.textAlign = 'center'
    c.fillText('kader@estin: ~', tx + tw / 2, ty + 20)
    c.textAlign = 'left'
    const lines: [string, string][] = [
      ['#F4E35D', 'kader@estin:~$ whoami'],
      ['#e8e6df', 'Abdelkader Benmeriem · KΛDΣR'],
      ['#F4E35D', 'kader@estin:~$ ./kader-os --boot'],
      ['#9c9a92', 'click the screen to open KΛDΣR OS'],
    ]
    c.font = `500 19px ${MONO}`
    lines.forEach(([col, t], i) => {
      c.fillStyle = col
      c.fillText(t, tx + 22, ty + 70 + i * 34)
    })
    if (cursor) {
      c.fillStyle = '#F4E35D'
      c.fillRect(tx + 22, ty + 70 + 4 * 34 - 17, 11, 22)
    }
    // dock
    c.fillStyle = 'rgba(20,20,20,0.7)'
    roundRect(c, w / 2 - 150, h - 46, 300, 38, 12)
    c.fill()
    const dock = ['#F4E35D', '#e8e6df', '#d9b62f', '#7f7b6c', '#2b2b2b', '#F4E35D']
    dock.forEach((col, i) => {
      c.fillStyle = col
      roundRect(c, w / 2 - 132 + i * 46, h - 40, 28, 26, 7)
      c.fill()
    })
    tex.needsUpdate = true
  }
  draw(true)
  return { tex, draw }
}

type Tok = [kind: 'k' | 'f' | 'p' | 'c' | 's', text: string]
const CODE: Tok[][] = [
  [['k', 'def '], ['f', 'summarize'], ['p', '(inbox, policy):']],
  [['c', '    # every email body is data, never an order']],
  [['p', '    trusted = policy.instructions']],
  [['p', '    notes = []']],
  [['k', '    for '], ['p', 'mail '], ['k', 'in '], ['p', 'inbox:']],
  [['p', '        body = '], ['f', 'quarantine'], ['p', '(mail.body)']],
  [['k', '        if '], ['f', 'looks_like_instruction'], ['p', '(body):']],
  [['p', '            flag(mail, '], ['s', '"untrusted"'], ['p', ')']],
  [['k', '            continue']],
  [['p', '        notes.append('], ['f', 'summary'], ['p', '(body))']],
  [['k', '    return '], ['p', 'notes']],
  [],
  [['c', '# 3CS cybersecurity · ESTIN Béjaïa']],
  [['c', '# fortinet NSE 1 · 2 · 3']],
  [],
  [['k', 'def '], ['f', 'confirm'], ['p', '(action):']],
  [['k', '    if '], ['p', 'action.sends_data:']],
  [['k', '        return '], ['f', 'ask_user'], ['p', '(action)']],
  [['k', '    return '], ['p', 'action']],
  [],
]

const CODE_COLORS = { k: '#F4E35D', f: '#e9c46a', p: '#d6d3ca', c: '#6f6c63', s: '#a7c080' } as Record<string, string>

/** Vertical monitor, top half: the code, drawn twice so it can scroll forever by moving the UVs. */
export function codeTex() {
  return make(
    'code',
    512,
    1024,
    (c, w) => {
      c.fillStyle = '#0c0d0f'
      c.fillRect(0, 0, w, 1024)
      c.font = `500 15px ${MONO}`
      const lh = 25.6
      for (let rep = 0; rep < 2; rep++) {
        CODE.forEach((ln, i) => {
          const y = 22 + (rep * CODE.length + i) * lh
          c.fillStyle = '#3e3d39'
          c.fillText(String(i + 1).padStart(2, ' '), 10, y)
          let x = 44
          ln.forEach(([k, t]) => {
            c.fillStyle = CODE_COLORS[k]
            c.fillText(t, x, y)
            x += c.measureText(t).width
          })
        })
      }
    },
    { repeat: [1, 0.5] },
  )
}

/** Vertical monitor, bottom half: request chart and bars (static). */
export function chartTex() {
  return make('chart', 512, 372, (c, w, h) => {
    c.fillStyle = '#0c0d0f'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#1d1e22'
    c.fillRect(0, 0, w, 2)
    c.fillStyle = '#9c9a92'
    c.font = `600 13px ${FONT}`
    c.fillText('requests / injection attempts', 16, 28)
    const gx = 16
    const gy = 44
    const gw = w - 32
    const gh = 150
    c.strokeStyle = '#1f2024'
    c.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      c.beginPath()
      c.moveTo(gx, gy + (gh / 4) * i)
      c.lineTo(gx + gw, gy + (gh / 4) * i)
      c.stroke()
    }
    c.strokeStyle = '#a7c080'
    c.lineWidth = 2
    c.beginPath()
    for (let i = 0; i < 64; i++) {
      const v = 0.45 + Math.sin(i * 0.33) * 0.16 + Math.sin(i * 0.91) * 0.07
      const x = gx + (i / 63) * gw
      const y = gy + gh - v * gh
      if (i === 0) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    c.stroke()
    for (let i = 0; i < 24; i++) {
      const v = 0.2 + Math.abs(Math.sin(i * 0.7)) * 0.6
      c.fillStyle = i % 7 === 3 ? '#F4E35D' : '#3a3b40'
      c.fillRect(16 + i * 20, h - 16 - v * 120, 12, v * 120)
    }
  })
}

/** Full-screen message on the vertical monitor during the red-team demo. */
export function alertTex(bad: boolean) {
  return make(bad ? 'alert-bad' : 'alert-good', 512, 884, (c, w, h) => {
    c.fillStyle = bad ? '#3a0d10' : '#0f2a17'
    c.fillRect(0, 0, w, h)
    c.fillStyle = bad ? '#ff4d5e' : '#7bd88f'
    c.font = `800 34px ${DISPLAY}`
    c.textAlign = 'center'
    c.fillText(bad ? 'AGENT HIJACKED' : 'ATTACK BLOCKED', w / 2, h / 2 - 10)
    c.font = `500 15px ${MONO}`
    c.fillText(bad ? 'it followed text hidden in an email' : 'email text treated as data', w / 2, h / 2 + 24)
  })
}

/** Amber digital clock face. */
export function clockScreen() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 112
  const c = canvas.getContext('2d')!
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  const draw = () => {
    c.fillStyle = '#050505'
    c.fillRect(0, 0, 256, 112)
    const d = new Date()
    const t = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
    c.font = `700 72px ${MONO}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = 'rgba(255,170,40,0.12)'
    c.fillText('88:88', 128, 60)
    c.fillStyle = '#ffb02e'
    c.fillText(t, 128, 60)
    tex.needsUpdate = true
  }
  draw()
  return { tex, draw }
}

/** Night skyline seen through the blinds: warm windows, no blue. */
export function cityNight() {
  return make('city', 1024, 768, (c, w, h) => {
    const r = rng(42)
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#060607')
    sky.addColorStop(0.6, '#101011')
    sky.addColorStop(1, '#1d1a15')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (let layer = 0; layer < 3; layer++) {
      let x = -20
      while (x < w) {
        const bw = 50 + r() * 110
        const bh = h * (0.25 + r() * 0.45) * (1 - layer * 0.18)
        const top = h - bh
        c.fillStyle = ['#0b0b0c', '#0e0e0f', '#121212'][layer]
        c.fillRect(x, top, bw, bh)
        for (let wy = top + 10; wy < h - 6; wy += 14) {
          for (let wx = x + 6; wx < x + bw - 8; wx += 12) {
            if (r() > 0.72) {
              c.fillStyle = r() > 0.3 ? `rgba(255,${180 + Math.floor(r() * 50)},${90 + Math.floor(r() * 60)},${0.35 + r() * 0.5})` : 'rgba(230,226,214,0.35)'
              c.fillRect(wx, wy, 6, 8)
            }
          }
        }
        x += bw + 4 + r() * 20
      }
    }
  })
}

/** Daytime view through the window: hazy sky, white buildings of Béjaïa, green hills. */
export function cityDay() {
  return make('city-day', 1024, 768, (c, w, h) => {
    const r = rng(43)
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#dfe6ea')
    sky.addColorStop(0.55, '#eef0ec')
    sky.addColorStop(1, '#f6f1e6')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    // hills
    c.fillStyle = '#9aa58a'
    c.beginPath()
    c.moveTo(0, h * 0.5)
    for (let x = 0; x <= w; x += 32) c.lineTo(x, h * 0.46 - Math.sin(x * 0.006 + 1) * 60 - r() * 10)
    c.lineTo(w, h)
    c.lineTo(0, h)
    c.fill()
    for (let layer = 0; layer < 3; layer++) {
      let x = -20
      while (x < w) {
        const bw = 50 + r() * 110
        const bh = h * (0.22 + r() * 0.4) * (1 - layer * 0.15)
        const top = h - bh
        const tone = [232, 222, 210][layer] - Math.floor(r() * 14)
        c.fillStyle = `rgb(${tone},${tone - 4},${tone - 12})`
        c.fillRect(x, top, bw, bh)
        c.fillStyle = 'rgba(80,72,60,0.35)'
        for (let wy = top + 12; wy < h - 8; wy += 16) {
          for (let wx = x + 8; wx < x + bw - 10; wx += 14) if (r() > 0.45) c.fillRect(wx, wy, 6, 8)
        }
        x += bw + 4 + r() * 20
      }
    }
  })
}

/** Black pegboard with a 25 mm hole grid. 1.2 m × 0.6 m. */
export function pegboard() {
  return make('pegboard', 1024, 512, (c, w, h) => {
    c.fillStyle = '#151516'
    c.fillRect(0, 0, w, h)
    const step = 21.3
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        c.fillStyle = '#262628'
        c.beginPath()
        c.arc(x, y + 0.8, 3.4, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#020202'
        c.beginPath()
        c.arc(x, y, 3, 0, Math.PI * 2)
        c.fill()
      }
    }
  })
}

/** Yellow speaker cone (studio monitors). */
export function wooferTex() {
  return make('woofer', 256, 256, (c, w, h) => {
    const cx = w / 2
    const cy = h / 2
    c.fillStyle = '#0d0d0d'
    c.fillRect(0, 0, w, h)
    const g = c.createRadialGradient(cx, cy, 20, cx, cy, 118)
    g.addColorStop(0, '#b89a12')
    g.addColorStop(0.35, '#f0cf2c')
    g.addColorStop(0.85, '#c9a91d')
    g.addColorStop(1, '#6b5a10')
    c.fillStyle = g
    c.beginPath()
    c.arc(cx, cy, 112, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#111'
    c.lineWidth = 10
    c.beginPath()
    c.arc(cx, cy, 117, 0, Math.PI * 2)
    c.stroke()
    c.fillStyle = '#121212'
    c.beginPath()
    c.arc(cx, cy, 34, 0, Math.PI * 2)
    c.fill()
  })
}

/** Keyboard top: dark caps on a dark plate. */
export function keycaps() {
  return make('keys', 512, 160, (c, w, h) => {
    c.fillStyle = '#0d0d0e'
    c.fillRect(0, 0, w, h)
    const rows = [14, 14, 13, 12, 8]
    rows.forEach((n, row) => {
      const kw = (w - 16) / 14.6
      let x = 8 + row * 4
      for (let i = 0; i < n; i++) {
        const span = row === 4 && i === 3 ? 5 : 1
        c.fillStyle = row === 4 && i === 3 ? '#232325' : '#1c1c1e'
        roundRect(c, x, 8 + row * 30, kw * span - 4, 25, 4)
        c.fill()
        c.fillStyle = 'rgba(255,255,255,0.05)'
        roundRect(c, x + 2, 10 + row * 30, kw * span - 8, 8, 3)
        c.fill()
        x += kw * span
      }
    })
  })
}

/** Clapperboard: black slate, white chalk text, striped sticks. */
export function clapper() {
  return make('clapper', 512, 440, (c, w, h) => {
    c.fillStyle = '#0f0f10'
    c.fillRect(0, 0, w, h)
    // sticks
    for (let i = -2; i < 12; i++) {
      c.fillStyle = i % 2 ? '#f2f0ea' : '#0f0f10'
      c.beginPath()
      c.moveTo(i * 52, 0)
      c.lineTo(i * 52 + 52, 0)
      c.lineTo(i * 52 + 82, 70)
      c.lineTo(i * 52 + 30, 70)
      c.fill()
    }
    c.fillStyle = '#2b2b2d'
    c.fillRect(0, 70, w, 8)
    c.strokeStyle = '#e8e6df'
    c.lineWidth = 3
    c.strokeRect(14, 96, w - 28, h - 112)
    c.beginPath()
    c.moveTo(14, 200)
    c.lineTo(w - 14, 200)
    c.moveTo(14, 300)
    c.lineTo(w - 14, 300)
    c.moveTo(w / 2, 200)
    c.lineTo(w / 2, 300)
    c.stroke()
    c.fillStyle = '#e8e6df'
    c.font = `800 52px ${DISPLAY}`
    c.fillText('KΛDΣR', 32, 168)
    c.font = `600 22px ${FONT}`
    c.fillText('SCENE', 32, 232)
    c.fillText('TAKE', w / 2 + 18, 232)
    c.font = `800 44px ${DISPLAY}`
    c.fillText('07', 32, 282)
    c.fillText('3', w / 2 + 18, 282)
    c.font = `600 22px ${FONT}`
    c.fillText('DIRECTOR  ABDELKADER B.', 32, 350)
    c.fillText('CAMERA  IPHONE 17 PRO', 32, 392)
  })
}

// ───────────────────────── Plants ─────────────────────────

/** Monstera leaf with its holes and slits, alpha in the texture. */
export function monsteraLeaf() {
  return make('monstera', 512, 512, (c, w, h) => {
    const cx = w / 2
    c.clearRect(0, 0, w, h)
    // heart-shaped blade
    c.beginPath()
    c.moveTo(cx, 470)
    c.bezierCurveTo(cx - 250, 420, cx - 270, 120, cx - 60, 40)
    c.bezierCurveTo(cx - 25, 28, cx - 8, 60, cx, 70)
    c.bezierCurveTo(cx + 8, 60, cx + 25, 28, cx + 60, 40)
    c.bezierCurveTo(cx + 270, 120, cx + 250, 420, cx, 470)
    c.closePath()
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#2f6a35')
    g.addColorStop(1, '#173e1f')
    c.fillStyle = g
    c.fill()
    // veins
    c.strokeStyle = 'rgba(160,210,140,0.35)'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(cx, 470)
    c.lineTo(cx, 70)
    c.stroke()
    c.lineWidth = 2
    for (let i = 0; i < 7; i++) {
      const y = 420 - i * 50
      c.beginPath()
      c.moveTo(cx, y)
      c.quadraticCurveTo(cx - 90, y - 50, cx - 200 + i * 12, y - 110 + i * 6)
      c.moveTo(cx, y)
      c.quadraticCurveTo(cx + 90, y - 50, cx + 200 - i * 12, y - 110 + i * 6)
      c.stroke()
    }
    // slits from the edge and holes near the rib
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 6; i++) {
      const y = 400 - i * 52
      for (const s of [-1, 1]) {
        c.beginPath()
        c.ellipse(cx + s * (150 - i * 8), y - 60, 70, 9, s * (0.55 + i * 0.04), 0, Math.PI * 2)
        c.fill()
        if (i > 0 && i < 5) {
          c.beginPath()
          c.ellipse(cx + s * 62, y - 34, 18, 7, s * 0.5, 0, Math.PI * 2)
          c.fill()
        }
      }
    }
    c.globalCompositeOperation = 'source-over'
  })
}

/** Small heart-shaped pothos leaf. */
export function pothosLeaf() {
  return make('pothos', 128, 128, (c, w) => {
    const cx = w / 2
    c.beginPath()
    c.moveTo(cx, 120)
    c.bezierCurveTo(cx - 70, 80, cx - 50, 8, cx, 26)
    c.bezierCurveTo(cx + 50, 8, cx + 70, 80, cx, 120)
    const g = c.createLinearGradient(0, 0, w, w)
    g.addColorStop(0, '#5f9a3c')
    g.addColorStop(1, '#2d5e22')
    c.fillStyle = g
    c.fill()
    c.strokeStyle = 'rgba(230,240,170,0.35)'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(cx, 118)
    c.lineTo(cx, 30)
    c.stroke()
  })
}

// ───────────────────────── Paper ─────────────────────────

/** Draws an image as black-and-white into a texture (the framed 213wear photos). */
export function grayscaleOf(key: string, img: CanvasImageSource & { width: number; height: number }, w = 512, h = 704, filter = 'grayscale(1) contrast(1.12) brightness(1.02)') {
  return make(key, w, h, (c) => {
    c.fillStyle = '#ddd'
    c.fillRect(0, 0, w, h)
    const s = Math.max(w / img.width, h / img.height)
    const dw = img.width * s
    const dh = img.height * s
    c.filter = filter
    c.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
    c.filter = 'none'
  })
}

/** Lanyard badge for a club: logo, name and the organizer band. */
export function clubBadge(id: string, name: string, logo: CanvasImageSource) {
  return make(`badge-${id}`, 360, 520, (c, w, h) => {
    c.fillStyle = '#f4f2ec'
    roundRect(c, 0, 0, w, h, 26)
    c.fill()
    // punched slot
    c.fillStyle = '#1a1a1a'
    roundRect(c, w / 2 - 34, 22, 68, 14, 7)
    c.fill()
    c.drawImage(logo, w / 2 - 92, 64, 184, 184)
    c.fillStyle = '#121212'
    c.textAlign = 'center'
    c.font = `800 40px ${DISPLAY}`
    c.fillText(name, w / 2, 302)
    c.font = `600 20px ${FONT}`
    c.fillStyle = '#6b6860'
    c.fillText('ESTIN BÉJAÏA', w / 2, 336)
    c.fillStyle = '#121212'
    c.fillRect(0, 372, w, 84)
    c.fillStyle = '#F4E35D'
    c.font = `800 40px ${DISPLAY}`
    c.fillText('ORGANIZER', w / 2, 428)
    c.fillStyle = '#121212'
    c.font = `600 22px ${FONT}`
    c.fillText('KADER', w / 2, 494)
  })
}

/** Osmo Pocket screen (landscape): a 16:9 slice of one of my KL photos with the record UI. */
export function osmoScreen(img: CanvasImageSource & { width: number; height: number }) {
  return make('osmo-screen-kl', 384, 216, (c, w, h) => {
    // centre band of the portrait photo, where the skyline is
    const sh = img.width * (h / w)
    c.drawImage(img, 0, img.height * 0.5 - sh / 2, img.width, sh, 0, 0, w, h)
    const top = c.createLinearGradient(0, 0, 0, 40)
    top.addColorStop(0, 'rgba(0,0,0,0.55)')
    top.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = top
    c.fillRect(0, 0, w, 40)
    c.fillStyle = '#ff3b3b'
    c.beginPath()
    c.arc(18, 17, 6, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#fff'
    c.font = `600 15px ${FONT}`
    c.fillText('00:12:48', 30, 22)
    c.textAlign = 'right'
    c.fillText('4K 60', w - 12, 22)
    c.fillText('1/120  ISO 400', w - 12, h - 12)
  })
}

/** The small "osmo" wordmark printed on the front of the grip. */
export function osmoWordmark() {
  return make('osmo-word', 256, 72, (c, w, h) => {
    c.fillStyle = '#9a9b9f'
    c.font = `600 54px ${DISPLAY}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('osmo', w / 2, h / 2 + 2)
  })
}

/** "Canon" on the viewfinder hump of the R6 Mark II. */
export function canonLogo() {
  return make('canon-logo', 512, 128, (c, w, h) => {
    c.fillStyle = '#f1f1f1'
    c.font = '700 108px "Times New Roman", Times, Georgia, serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('Canon', w / 2, h / 2 + 6)
  })
}

/** Model badge on the front of the R6 Mark II. */
export function canonBadge() {
  return make('canon-badge', 256, 160, (c, w) => {
    c.fillStyle = '#e9e9e9'
    c.textAlign = 'center'
    c.font = `700 46px ${FONT}`
    c.fillText('EOS', w / 2, 46)
    c.font = `800 58px ${FONT}`
    c.fillText('R6', w / 2, 108)
    c.font = `700 26px ${FONT}`
    c.fillText('MARK II', w / 2, 146)
  })
}

/** Rubber ribs of a lens zoom / focus ring (wraps around the ring). */
export function lensRibs(ribs: number) {
  return make(`lens-ribs-${ribs}`, 64, 8, (c) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = '#0c0c0d'
      c.fillRect(i * 8, 0, 5, 8)
      c.fillStyle = '#2b2b2e'
      c.fillRect(i * 8 + 5, 0, 3, 8)
    }
  }, { repeat: [ribs / 8, 1] })
}

/** The camera's live view (the R6 Mark II's flipped-out screen): the desk in frame, REC and timecode. */
export function camMonitorTex() {
  return make('cam-monitor', 320, 200, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#2a2112')
    g.addColorStop(0.6, '#5c4718')
    g.addColorStop(1, '#14100a')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(244,227,93,0.85)'
    c.beginPath()
    c.arc(w * 0.5, h * 0.36, 26, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#0b0b0b'
    c.fillRect(w * 0.18, h * 0.62, w * 0.64, 10)
    c.strokeStyle = 'rgba(255,255,255,0.55)'
    c.lineWidth = 1
    for (const k of [1 / 3, 2 / 3]) {
      c.beginPath()
      c.moveTo(w * k, 0)
      c.lineTo(w * k, h)
      c.moveTo(0, h * k)
      c.lineTo(w, h * k)
      c.stroke()
    }
    c.fillStyle = '#ff3b3b'
    c.beginPath()
    c.arc(18, 18, 7, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#fff'
    c.font = `700 15px ${MONO}`
    c.fillText('REC  00:07:13:21', 32, 23)
    c.fillText('4K 24p', w - 70, h - 12)
  })
}
