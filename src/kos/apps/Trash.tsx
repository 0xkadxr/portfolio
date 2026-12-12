import { useState } from 'react'
import { Glyph } from '../os/icons'

const ITEMS = [
  { name: 'excuses.txt', size: '0 KB', note: 'Empty. Deleted every single one of them.' },
  { name: 'fear_of_hard_problems.zip', size: '0 KB', note: 'Compressed to nothing years ago.' },
  { name: 'boring_portfolio_v0.html', size: '12 KB', note: 'A plain white page with a list of links. Never again.' },
  { name: 'trusted_input.txt', size: '0 KB', note: 'There is no such thing. Ask any red teamer.' },
]

/** A small easter egg. */
export function Trash() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="app app--trash">
      <ul className="files">
        {ITEMS.map((f, i) => (
          <li key={f.name}>
            <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              {f.name.endsWith('/') ? Glyph.folder : Glyph.note}
              <b>{f.name}</b>
              <small>{f.size}</small>
            </button>
            {open === i && <p>{f.note}</p>}
          </li>
        ))}
      </ul>
      <p className="muted small">Trash empties itself. Ideas don’t.</p>
    </div>
  )
}
