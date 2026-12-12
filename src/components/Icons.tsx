import type { SocialKey } from '../content/content'

type P = { className?: string }
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const ArrowRight = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const ArrowDown = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
)
export const ArrowUpRight = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)
export const Mail = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
)
export const Download = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </svg>
)
export const Shield = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M12 3 4.5 6v6c0 4.4 3.2 7.8 7.5 9 4.3-1.2 7.5-4.6 7.5-9V6L12 3Z" />
    <path d="m8.8 12 2.2 2.2 4.4-4.4" />
  </svg>
)
export const Lock = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
)
export const Cube = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
  </svg>
)
export const TextIcon = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M4 6h16M4 12h16M4 18h10" />
  </svg>
)
export const Menu = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)
export const Close = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
export const Eye = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)
export const Play = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M7 5v14l12-7L7 5Z" />
  </svg>
)

// ───────── brand icons (filled, 24×24) ─────────
const fill = { fill: 'currentColor' } as const

export const YouTube = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...fill} {...p}>
    <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
  </svg>
)
export const Instagram = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} {...p}>
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.3" />
    <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
  </svg>
)
export const Behance = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...fill} {...p}>
    <path d="M6.94 4.5c.7 0 1.34.06 1.92.19.58.13 1.07.33 1.49.61.41.28.73.65.96 1.12.22.47.34 1.05.34 1.73 0 .74-.17 1.36-.51 1.86-.34.5-.84.9-1.5 1.22.9.26 1.57.72 2.02 1.37.45.66.67 1.45.67 2.36 0 .75-.14 1.39-.41 1.93-.28.55-.67 1-1.16 1.35-.48.35-1.05.6-1.67.77-.61.16-1.25.25-1.91.25H0V4.5h6.94Zm-.42 5.48c.57 0 1.04-.13 1.4-.41.36-.27.54-.72.54-1.33 0-.34-.06-.62-.18-.84a1.3 1.3 0 0 0-.48-.51 2.1 2.1 0 0 0-.69-.25c-.26-.05-.53-.07-.81-.07H3.48v3.41h3.04Zm.18 6.04c.3 0 .59-.03.86-.08.27-.06.51-.16.71-.3.2-.14.37-.32.49-.56.12-.24.18-.55.18-.92 0-.73-.21-1.26-.63-1.57-.42-.31-.97-.46-1.65-.46H3.48v3.89H6.7ZM16.94 16.67c.44.43 1.07.64 1.89.64.59 0 1.1-.15 1.53-.45.42-.29.68-.61.78-.94h2.59c-.41 1.28-1.05 2.2-1.9 2.75-.85.56-1.88.83-3.08.83-.84 0-1.58-.13-2.27-.4a4.9 4.9 0 0 1-1.72-1.14 5.2 5.2 0 0 1-1.08-1.77 6.4 6.4 0 0 1-.37-2.27c0-.8.13-1.54.4-2.23.27-.7.65-1.28 1.12-1.79a5.1 5.1 0 0 1 1.74-1.19 5.6 5.6 0 0 1 2.22-.43c.91 0 1.69.16 2.38.52.67.34 1.22.82 1.66 1.4.43.58.74 1.25.93 1.99.19.75.25 1.52.2 2.33h-7.62c0 .84.27 1.63.71 2.07l-.11.18Zm3.33-5.55c-.42-.37-.95-.55-1.6-.55-.42 0-.77.07-1.06.21-.28.14-.51.32-.69.53-.18.21-.3.44-.37.68-.07.24-.11.45-.12.64H21c-.07-.71-.32-1.19-.73-1.51ZM15.3 5.56h5.97V7.2H15.3V5.56Z" />
  </svg>
)
export const LinkedIn = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...fill} {...p}>
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.86-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0h.01Z" />
  </svg>
)
export const GitHub = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...fill} {...p}>
    <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57l-.02-2.04c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.81 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .32.21.69.82.57A12 12 0 0 0 12 .3" />
  </svg>
)
export const Shirt = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="M8.5 3 4 5.5 2.5 10l3 1.2V21h13v-9.8l3-1.2L20 5.5 15.5 3c-.6 1.4-1.9 2.2-3.5 2.2S9.1 4.4 8.5 3Z" />
  </svg>
)
export const Copy = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <rect x="8" y="8" width="12" height="12" rx="2.5" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
)
export const Check = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...base} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

export const SocialIcon = ({ k, className }: { k: SocialKey; className?: string }) => {
  const map = { youtube: YouTube, instagram: Instagram, behance: Behance, linkedin: LinkedIn, github: GitHub, brand: Shirt }
  const C = map[k]
  return <C className={className} />
}
