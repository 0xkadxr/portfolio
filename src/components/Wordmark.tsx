type Props = {
  className?: string
  /** Paint Λ and Σ in the brand yellow */
  accent?: boolean
  /** Animate the letters in */
  draw?: boolean
  /** Accessible name (the visible letters are Greek look-alikes) */
  label?: string
}

const LETTERS = ['K', 'Λ', 'D', 'Σ', 'R']

/** The KΛDΣR wordmark, set in Inter Tight ExtraBold. Screen readers hear "KADER". */
export function Wordmark({ className, accent = true, draw = false, label = 'KADER' }: Props) {
  return (
    <span
      className={`wordmark ${draw ? 'wordmark--draw' : ''} ${className ?? ''}`}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      {LETTERS.map((l, i) => (
        <span key={i} className={accent && (l === 'Λ' || l === 'Σ') ? 'wm-accent' : undefined} style={{ ['--i' as string]: i }}>
          {l}
        </span>
      ))}
    </span>
  )
}
