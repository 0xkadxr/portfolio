import { useLayoutEffect } from 'react'
import { initialTheme } from '../lib/theme'

/**
 * Night ↔ day for the 3D room. `mix` eases from 0 (night) to 1 (day) over about a second;
 * lights and materials register a callback and are updated only while it changes
 * (no per-object frame loops).
 */
type Fn = (mix: number) => void

const start = initialTheme() === 'light' ? 1 : 0
export const sceneTheme = { mix: start, target: start }

const subs = new Set<Fn>()

export function onTheme(fn: Fn) {
  subs.add(fn)
  fn(sceneTheme.mix)
  return () => {
    subs.delete(fn)
  }
}

/** Runs `fn(mix)` now and on every step of a theme change. */
export function useThemed(fn: Fn, deps: unknown[] = []) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => onTheme(fn), deps)
}

/** Advances the transition. Returns true while it is still moving (the scene keeps rendering). */
export function stepTheme(dt: number) {
  const d = sceneTheme.target - sceneTheme.mix
  if (Math.abs(d) < 0.0008) {
    if (sceneTheme.mix !== sceneTheme.target) {
      sceneTheme.mix = sceneTheme.target
      subs.forEach((f) => f(sceneTheme.mix))
    }
    return false
  }
  sceneTheme.mix += d * (1 - Math.exp(-dt * 3.4))
  subs.forEach((f) => f(sceneTheme.mix))
  return true
}

export const themeBusy = () => Math.abs(sceneTheme.target - sceneTheme.mix) > 0.0008

export const mixNum = (night: number, day: number, m: number) => night + (day - night) * m
