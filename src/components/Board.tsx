import { useRef, useState, type DragEvent } from 'react'
import { STOPS, useJourney } from '../journey'

// The route as drawn on the opening map. Units are the SVG's own (1200 wide, 250 tall).
const UP = 70
const DOWN = 180

/** Where each stop sits on the map, and which side of the line its name goes. */
const STATIONS: Array<{ x: number; y: number; side: 'above' | 'below' }> = [
  { x: 340, y: DOWN, side: 'below' },
  { x: 530, y: UP, side: 'above' },
  { x: 730, y: DOWN, side: 'below' },
  { x: 910, y: UP, side: 'above' },
  { x: 1080, y: DOWN, side: 'below' },
  { x: 1185, y: DOWN, side: 'above' },
]

/** The line, one coloured section per stop, each ending at its station. */
const SECTIONS = [
  `M150 ${DOWN} L340 ${DOWN}`,
  `M340 ${DOWN} L380 ${DOWN} L490 ${UP} L530 ${UP}`,
  `M530 ${UP} L580 ${UP} L690 ${DOWN} L730 ${DOWN}`,
  `M730 ${DOWN} L770 ${DOWN} L880 ${UP} L910 ${UP}`,
  `M910 ${UP} L940 ${UP} L1050 ${DOWN} L1080 ${DOWN}`,
  `M1080 ${DOWN} L1185 ${DOWN}`,
]

export function Board() {
  const { photo, status, error, board, leave, fail } = useJourney()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  const take = (file: File | undefined) => {
    if (file) void board(file, file.name, false).then(() => goToFirstStop())
  }

  const useSample = async () => {
    try {
      const res = await fetch('./samples/placeholder.jpg')
      if (!res.ok) throw new Error(String(res.status))
      await board(await res.blob(), 'placeholder.jpg', true)
      goToFirstStop()
    } catch {
      fail('The stand-in picture could not be loaded. Check your connection and try again.')
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    take(e.dataTransfer.files[0])
  }

  return (
    <section
      className="board"
      id="top"
      data-over={over}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <div className="board__words">
        <h1>Follow one photo</h1>
        <p className="board__why">
          Every time you post a photo, you hand it to a chain of machines you never see. They shrink it, read it, copy it and
          learn from it. Put one photo on the line and see what comes out the other end, and what it told them about you.
        </p>
      </div>

      <div className="map">
        <svg className="map__line" viewBox="0 0 1200 250" aria-hidden="true" focusable="false">
          {SECTIONS.map((d, i) => (
            <path key={i} d={d} pathLength={1} style={{ stroke: `var(--line-${i + 1})`, ['--i' as string]: i }} />
          ))}
          <line x1="1185" y1="150" x2="1185" y2="210" className="map__end" />
          {STATIONS.slice(0, 5).map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r="13" className="map__ring" />
          ))}
        </svg>

        <ol className="map__stops">
          {STOPS.map((stop, i) => (
            <li
              key={stop.id}
              data-side={STATIONS[i].side}
              data-end={i === 5}
              style={{
                ['--x' as string]: `${(STATIONS[i].x / 1200) * 100}%`,
                ['--y' as string]: `${(STATIONS[i].y / 250) * 100}%`,
                ['--line' as string]: `var(--line-${i + 1})`,
                ['--next' as string]: `var(--line-${Math.min(i + 2, 6)})`,
              }}
            >
              <span className="map__dot" aria-hidden="true" />
              <strong>{stop.short}</strong>
              <span>{stop.line}</span>
            </li>
          ))}
        </ol>

        <div className="start" data-filled={Boolean(photo)}>
          <div className="start__ring">
            {photo ? (
              <img src={photo.preview} alt="The photo you put on the line" />
            ) : (
              <button className="start__empty" onClick={() => input.current?.click()} aria-label="Choose a photo">
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <rect x="6" y="12" width="36" height="26" rx="3" />
                  <circle cx="24" cy="25" r="7" />
                  <path d="M17 12l3-5h8l3 5" />
                </svg>
              </button>
            )}
          </div>

          <div className="start__actions">
            <input
              ref={input}
              type="file"
              accept="image/*"
              className="visually-hidden"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                take(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            {photo ? (
              <>
                <a className="button" href="#hidden">
                  Go to the first stop
                </a>
                <button className="button button--quiet" onClick={leave}>
                  Start again with another photo
                </button>
              </>
            ) : (
              <>
                <button className="button" onClick={() => input.current?.click()} disabled={status === 'loading'}>
                  {status === 'loading' ? 'Opening your photo…' : 'Choose a photo'}
                </button>
                <button className="button button--quiet" onClick={() => void useSample()} disabled={status === 'loading'}>
                  Use the stand-in picture
                </button>
              </>
            )}
            <p className="start__promise">
              Your photo stays on this device. Nothing is uploaded.
              {error && (
                <span className="start__error" role="alert">
                  {error}
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function goToFirstStop() {
  requestAnimationFrame(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('hidden')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  })
}
