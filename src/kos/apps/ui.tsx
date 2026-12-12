import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { useOS, type AppId } from '../os/store'
import { appById } from '../os/apps'

/** Text where *words* get the yellow marker highlight. */
export function Marked({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*(.+?)\*/g).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : <Fragment key={i}>{p}</Fragment>))}
    </>
  )
}

export function Chips({ items, tone = 'line' }: { items: string[]; tone?: 'line' | 'solid' | 'black' }) {
  return (
    <ul className={`chips chips--${tone}`}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="label">{children}</p>
}

/** Button that opens another app (inside the OS). */
export function OpenApp({ id, children, solid }: { id: AppId; children: ReactNode; solid?: boolean }) {
  const open = useOS((s) => s.open)
  return (
    <button className={`bbtn ${solid ? 'bbtn--yellow' : ''}`} onClick={() => open(id, appById(id).size)}>
      {children}
    </button>
  )
}

export function Picture({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <picture>
      <source srcSet={`${src}.webp`} type="image/webp" />
      <img src={`${src}.jpg`} alt={alt} className={className} loading="lazy" decoding="async" />
    </picture>
  )
}

/** Counts up once when visible. */
export function CountUp({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [v, setV] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / 1200)
        setV(value * (1 - Math.pow(1 - k, 3)))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])
  return (
    <b ref={ref}>
      {v.toFixed(decimals)}
      {suffix}
    </b>
  )
}

/** Simple tab bar for apps with several panes. */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  )
}
