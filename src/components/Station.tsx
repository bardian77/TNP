import type { ReactNode } from 'react'
import { STOPS } from '../journey'

/** One stop on the line: a coloured station sign, then what happens there. */
export function Station({ index, lead, children }: { index: number; lead: ReactNode; children: ReactNode }) {
  const stop = STOPS[index]
  return (
    <section className="stop" id={stop.id} aria-labelledby={`${stop.id}-name`} style={{ ['--line' as string]: `var(--line-${index + 1})`, ['--on-line' as string]: `var(--on-line-${index + 1})` }}>
      <header className="stop__sign">
        <div className="wrap stop__sign-in">
          <span className="stop__ring" aria-hidden="true" />
          <h2 id={`${stop.id}-name`}>{stop.name}</h2>
          <p>{lead}</p>
        </div>
      </header>
      <div className="wrap stop__body">{children}</div>
    </section>
  )
}

/** A measured value with its label, set like a line on a departure board. */
export function Reading({ label, value, note, code }: { label: string; value: ReactNode; note?: ReactNode; code?: boolean }) {
  return (
    <div className="reading">
      <dt>{label}</dt>
      <dd>
        <span className="reading__value">{value}</span>
        {note && <span className={code ? 'reading__note reading__note--code' : 'reading__note'}>{note}</span>}
      </dd>
    </div>
  )
}
