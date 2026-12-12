import { create } from 'zustand'
import { applyTheme, initialTheme, type Theme } from '../lib/theme'

export type DemoState = 'idle' | 'running' | 'hijacked' | 'defended'

type State = {
  /** Nearest stop: 0 = intro, 1 = films ... 7 = contact */
  active: number
  /** True once the 3D scene has rendered its first frame */
  sceneReady: boolean
  /** 2D reading mode (also forced when WebGL is unavailable) */
  simple: boolean
  webgl: boolean
  sound: boolean
  hovered: string | null
  demo: DemoState
  /** The camera is flying into the monitor to open KΛDΣR OS */
  launching: boolean
  theme: Theme
  setTheme: (t: Theme) => void
  /** Open photo in the lightbox (index into photography.photos) and the list it browses through */
  photo: number | null
  photoSet: number[]
  /** YouTube id playing in the film player */
  film: string | null
  setActive: (v: number) => void
  setSceneReady: (v: boolean) => void
  setSimple: (v: boolean) => void
  setWebgl: (v: boolean) => void
  setSound: (v: boolean) => void
  setHovered: (v: string | null) => void
  setDemo: (v: DemoState) => void
  launchOS: () => void
  setLaunching: (v: boolean) => void
  setPhoto: (v: number | null, set?: number[]) => void
  setFilm: (v: string | null) => void
}

export const useStore = create<State>((set) => ({
  active: 0,
  sceneReady: false,
  simple: false,
  webgl: true,
  sound: false,
  hovered: null,
  demo: 'idle',
  setActive: (active) => set({ active }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  setSimple: (simple) => set({ simple }),
  setWebgl: (webgl) => set({ webgl }),
  setSound: (sound) => set({ sound }),
  setHovered: (hovered) => set({ hovered }),
  setDemo: (demo) => set({ demo }),
  launching: false,
  theme: initialTheme(),
  setTheme: (theme) => {
    applyTheme(theme)
    set({ theme })
  },
  launchOS: () => set({ launching: true, hovered: null }),
  setLaunching: (launching) => set({ launching }),
  photo: null,
  photoSet: [],
  film: null,
  setPhoto: (photo, photoSet) => set(photoSet ? { photo, photoSet } : { photo }),
  setFilm: (film) => set({ film }),
}))
