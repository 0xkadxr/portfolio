import { useStore } from '../store/useStore'
import { school } from '../content/content'

/** Dark / light switch: the knob slides between the moon and the sun; the whole site fades with it. */
export function ThemeSwitch({ className = '' }: { className?: string }) {
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)
  const light = theme === 'light'
  return (
    <button
      className={`mode ${className}`}
      role="switch"
      aria-checked={light}
      aria-label="Light mode"
      title={light ? 'Switch to dark mode' : 'Switch to light mode'}
      onClick={() => setTheme(light ? 'dark' : 'light')}
    >
      <i className="mode__knob" aria-hidden="true" />
      <svg className="mode__moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      <svg className="mode__sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
      </svg>
    </button>
  )
}

/** The ESTIN logo in the right ink for the current theme (the two versions crossfade). */
export function EstinLogo({ className = '', height = 28 }: { className?: string; height?: number }) {
  const w = Math.round(height * (1021 / 390))
  return (
    <span className={`estin ${className}`} style={{ width: w, height }}>
      <img className="estin__on-dark" src={school.logo.onDark} alt={school.name} width={w} height={height} />
      <img className="estin__on-light" src={school.logo.onLight} alt="" aria-hidden="true" width={w} height={height} />
    </span>
  )
}
