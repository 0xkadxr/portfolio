/** Mutable per-frame effect values (read in render loops, no React re-renders). */
export const fx = {
  /** 0..1 glitch impulse; decays every frame in the scene */
  glitch: 0,
  /** 0..1 how "hijacked" the AI core looks (red) */
  danger: 0,
  /** 0..1 how "defended" the AI core looks (shield) */
  shield: 0,
}

export function kickGlitch(amount = 1) {
  fx.glitch = Math.max(fx.glitch, amount)
}
