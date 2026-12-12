import { create } from 'zustand'
import { play, pause } from '../lib/sound'

export type AppId =
  | 'about'
  | 'films'
  | 'photos'
  | 'clubs'
  | 'studio'
  | 'brand'
  | 'school'
  | 'redteam'
  | 'inbox'
  | 'terminal'
  | 'music'
  | 'contact'
  | 'trash'

export type Win = {
  id: AppId
  x: number
  y: number
  w: number
  h: number
  minimized: boolean
  maximized: boolean
}

type DefaultSize = { w: number; h: number }

type OS = {
  booted: boolean
  windows: Partial<Record<AppId, Win>>
  /** window ids, back to front */
  order: AppId[]
  playing: boolean
  boot: (withSound: boolean) => void
  open: (id: AppId, size?: DefaultSize) => void
  close: (id: AppId) => void
  focus: (id: AppId) => void
  minimize: (id: AppId) => void
  toggleMaximize: (id: AppId) => void
  move: (id: AppId, x: number, y: number) => void
  resize: (id: AppId, w: number, h: number) => void
  setPlaying: (v: boolean) => void
}

export const MENU_H = 34
export const DOCK_H = 92

const clampToScreen = (w: Win): Win => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const width = Math.min(w.w, vw - 24)
  const height = Math.min(w.h, vh - MENU_H - DOCK_H - 16)
  return {
    ...w,
    w: width,
    h: height,
    x: Math.max(8, Math.min(w.x, vw - width - 8)),
    y: Math.max(MENU_H + 8, Math.min(w.y, vh - DOCK_H - 60)),
  }
}

export const useOS = create<OS>((set, get) => ({
  booted: typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('skip'),
  windows: {},
  order: [],
  playing: false,

  boot: (withSound) => {
    set({ booted: true })
    if (withSound) get().setPlaying(true)
  },

  open: (id, size = { w: 760, h: 540 }) => {
    const { windows, order } = get()
    const existing = windows[id]
    if (existing) {
      set({
        windows: { ...windows, [id]: { ...existing, minimized: false } },
        order: [...order.filter((o) => o !== id), id],
      })
      return
    }
    const n = order.length
    const vw = window.innerWidth
    const vh = window.innerHeight
    const w = Math.min(size.w, vw - 40)
    const h = Math.min(size.h, vh - MENU_H - DOCK_H - 30)
    const x = Math.round((vw - w) / 2 + ((n % 6) - 2) * 34 + 60)
    const y = Math.round(MENU_H + 24 + (n % 6) * 26)
    set({
      windows: { ...windows, [id]: clampToScreen({ id, x, y, w, h, minimized: false, maximized: false }) },
      order: [...order, id],
    })
  },

  close: (id) => {
    const windows = { ...get().windows }
    delete windows[id]
    set({ windows, order: get().order.filter((o) => o !== id) })
  },

  focus: (id) => {
    const order = get().order
    if (order[order.length - 1] === id) return
    set({ order: [...order.filter((o) => o !== id), id] })
  },

  minimize: (id) => {
    const w = get().windows[id]
    if (!w) return
    set({ windows: { ...get().windows, [id]: { ...w, minimized: true } } })
  },

  toggleMaximize: (id) => {
    const w = get().windows[id]
    if (!w) return
    set({ windows: { ...get().windows, [id]: { ...w, maximized: !w.maximized } } })
    get().focus(id)
  },

  move: (id, x, y) => {
    const w = get().windows[id]
    if (!w) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    set({
      windows: {
        ...get().windows,
        [id]: { ...w, x: Math.max(-w.w + 120, Math.min(x, vw - 120)), y: Math.max(MENU_H, Math.min(y, vh - DOCK_H - 40)) },
      },
    })
  },

  resize: (id, w, h) => {
    const win = get().windows[id]
    if (!win) return
    set({ windows: { ...get().windows, [id]: { ...win, w: Math.max(360, w), h: Math.max(260, h) } } })
  },

  setPlaying: (v) => {
    set({ playing: v })
    if (v) play()
    else pause()
  },
}))

/** The window currently in front (and not minimized). */
export const useFrontId = () =>
  useOS((s) => {
    for (let i = s.order.length - 1; i >= 0; i--) {
      const w = s.windows[s.order[i]]
      if (w && !w.minimized) return w.id
    }
    return null
  })
