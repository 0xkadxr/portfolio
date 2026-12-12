import type { ReactNode } from 'react'

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...s}>
    {children}
  </svg>
)

export const Glyph = {
  camera: (
    <Svg>
      <path d="M4 8.5h3.2L8.8 6h6.4l1.6 2.5H20V19H4V8.5Z" />
      <circle cx="12" cy="13.5" r="3.4" />
    </Svg>
  ),
  badge: (
    <Svg>
      <path d="M9 3l3 4 3-4" />
      <rect x="6" y="7" width="12" height="14" rx="2" />
      <circle cx="12" cy="12.5" r="2.1" />
      <path d="M9 17.5h6" />
    </Svg>
  ),
  door: (
    <Svg>
      <path d="M6 21V4h10v17" />
      <path d="M4 21h16" />
      <circle cx="13" cy="12.5" r="0.9" fill="currentColor" />
    </Svg>
  ),
  play: (
    <Svg>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M10 9.2v5.6l4.8-2.8L10 9.2Z" fill="currentColor" />
      <path d="M3 9h2M3 15h2M19 9h2M19 15h2" />
    </Svg>
  ),
  pen: (
    <Svg>
      <path d="M12 3 5.5 9.5 8 18h8l2.5-8.5L12 3Z" />
      <path d="M12 3v8" />
      <circle cx="12" cy="12.5" r="1.6" />
      <path d="M8 21h8" />
    </Svg>
  ),
  cap: (
    <Svg>
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" />
      <path d="M6.5 11.5V16c1.6 1.4 3.5 2 5.5 2s3.9-.6 5.5-2v-4.5" />
      <path d="M21.5 9.5V15" />
    </Svg>
  ),
  target: (
    <Svg>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" />
    </Svg>
  ),
  mail: (
    <Svg>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </Svg>
  ),
  terminal: (
    <Svg>
      <path d="m5 7 5 5-5 5" />
      <path d="M12.5 17.5H19" />
    </Svg>
  ),
  music: (
    <Svg>
      <path d="M4 14v-4M8 17V7M12 20V4M16 16V8M20 13v-2" />
    </Svg>
  ),
  at: (
    <Svg>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M15.6 12v1.4a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.4 6.9" />
    </Svg>
  ),
  trash: (
    <Svg>
      <path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13" />
      <path d="M10 11v5M14 11v5" />
    </Svg>
  ),
  close: (
    <Svg>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  ),
  minus: (
    <Svg>
      <path d="M6 12h12" />
    </Svg>
  ),
  square: (
    <Svg>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
    </Svg>
  ),
  arrow: (
    <Svg>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  ),
  note: (
    <Svg>
      <path d="M6 3h9l3 3v15H6V3Z" />
      <path d="M9 10h6M9 14h6M9 18h4" />
    </Svg>
  ),
  folder: (
    <Svg>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11Z" />
    </Svg>
  ),
  copy: (
    <Svg>
      <rect x="8" y="8" width="12" height="12" rx="2.5" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </Svg>
  ),
  check: (
    <Svg>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  ),
  shield: (
    <Svg>
      <path d="M12 3 4.5 6v6c0 4.4 3.2 7.8 7.5 9 4.3-1.2 7.5-4.6 7.5-9V6L12 3Z" />
      <path d="m8.8 12 2.2 2.2 4.4-4.4" />
    </Svg>
  ),
  eye: (
    <Svg>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  ),
  playSolid: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M7 4.5v15l12.5-7.5L7 4.5Z" />
    </svg>
  ),
}
