import { school } from '../content/content'

/** The ESTIN logo with a link to the school (School app). */
export function EstinBadge() {
  const h = 30
  const w = Math.round(h * (1021 / 390))
  return (
    <a className="school__estin" href={school.url} target="_blank" rel="noreferrer">
      <img src={school.logo.onLight} alt={school.name} width={w} height={h} />
      {school.program} · {school.site} ↗
    </a>
  )
}
