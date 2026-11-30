import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Loupe, Whole, centrePatch } from '../components/Loupe'
import { Reading, Station } from '../components/Station'
import { useJourney } from '../journey'
import { FULL_FRAME, formatBytes, percent, seededRandom, type Rect } from '../lib/metrics'
import { MAX_PASSES, firstGeneration, passItOn, type Generation } from '../lib/passes'

const CHART = { w: 640, h: 270, left: 14, right: 150, top: 22, bottom: 44 }

/** How much is left after each pass, drawn as two routes with a station every tenth pass. */
function Chart({ generations }: { generations: Generation[] }) {
  const x = (i: number) => CHART.left + (i / MAX_PASSES) * (CHART.w - CHART.left - CHART.right)
  const y = (v: number) => CHART.top + (1 - v) * (CHART.h - CHART.top - CHART.bottom)
  const path = (pick: (g: Generation) => number) => generations.map((g, i) => `${i ? 'L' : 'M'}${x(g.index).toFixed(1)} ${y(pick(g)).toFixed(1)}`).join(' ')
  const last = generations[generations.length - 1]
  const tenths = generations.filter((g) => g.index % 10 === 0 || g.index === last.index)
  const detailY = y(last.detailLeft)
  let frameY = y(last.frameLeft)
  if (Math.abs(frameY - detailY) < 26) frameY = detailY + (frameY > detailY ? 26 : -26)

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${CHART.w} ${CHART.h}`} role="img" aria-label={`After ${last.index} passes, ${percent(last.detailLeft)} of the fine detail and ${percent(last.frameLeft)} of the frame are left.`}>
        <line x1={x(0)} x2={x(MAX_PASSES)} y1={y(0)} y2={y(0)} className="chart__base" />
        {[0, 10, 20, 30, 40].map((i) => (
          <text key={i} x={x(i)} y={CHART.h - 10} className="chart__tick" textAnchor={i === 0 ? 'start' : 'middle'}>
            {i === 0 ? 'Start' : `Pass ${i}`}
          </text>
        ))}
        <path d={path((g) => g.frameLeft)} className="chart__frame" />
        <path d={path((g) => g.detailLeft)} className="chart__detail" />
        {tenths.map((g) => (
          <g key={g.index}>
            <circle cx={x(g.index)} cy={y(g.frameLeft)} r="8" className="chart__ring" />
            <circle cx={x(g.index)} cy={y(g.detailLeft)} r="8" className="chart__ring" />
          </g>
        ))}
        <text x={x(last.index) + 18} y={frameY + 7} className="chart__label">
          Frame {percent(last.frameLeft)}
        </text>
        <text x={x(last.index) + 18} y={detailY + 7} className="chart__label chart__label--detail">
          Detail {percent(last.detailLeft)}
        </text>
      </svg>
      <figcaption>How much of your photo is left after each pass. Both lines start at 100%.</figcaption>
    </figure>
  )
}

/** The part of the current copy that shows the same scene as `patch` of the original. */
function within(patch: Rect, rect: Rect): Rect | null {
  const x = (patch.x - rect.x) / rect.w
  const y = (patch.y - rect.y) / rect.h
  const w = patch.w / rect.w
  const h = patch.h / rect.h
  return x < 0 || y < 0 || x + w > 1 || y + h > 1 ? null : { x, y, w, h }
}

export function PassItOn() {
  const { photo, note } = useJourney()
  const [generations, setGenerations] = useState<Generation[]>([])
  const [busy, setBusy] = useState(false)
  const [shown, setShown] = useState(0)
  const random = useRef(seededRandom(1))
  const track = useRef<HTMLOListElement>(null)
  const run = useRef(0)

  const reset = useCallback(() => {
    if (!photo) return
    run.current++
    random.current = seededRandom(parseInt(photo.fingerprint.slice(0, 8), 16) || 1)
    setGenerations([firstGeneration(photo.canvas, photo.bytes)])
    setShown(0)
    setBusy(false)
    note({ lastPass: null })
  }, [photo, note])

  useEffect(reset, [reset])

  const pass = useCallback(
    async (times: number) => {
      if (!photo || busy) return
      const mine = run.current
      setBusy(true)
      try {
        let list = generations
        for (let i = 0; i < times && list.length <= MAX_PASSES; i++) {
          const next = await passItOn(photo.canvas, photo.fingerprint, list[list.length - 1], random.current)
          if (run.current !== mine) return
          list = [...list, next]
          setGenerations(list)
          setShown(next.index)
          note({ lastPass: next })
        }
      } finally {
        if (run.current === mine) setBusy(false)
      }
    },
    [photo, busy, generations, note],
  )

  // On a phone the trail scrolls sideways, so keep the newest copy in view.
  useEffect(() => {
    const el = track.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [generations.length])

  const patch = useMemo(() => (photo ? centrePatch(photo.canvas.width, photo.canvas.height) : FULL_FRAME), [photo])
  if (!photo || generations.length === 0) return null

  const last = generations[generations.length - 1]
  const view = generations[Math.min(shown, generations.length - 1)]
  const done = last.index >= MAX_PASSES
  const viewPatch = within(patch, view.rect)

  return (
    <Station
      index={3}
      lead="A post does not stay where you put it. People screenshot it, crop it and post it again, and every one of them makes a copy of a copy. This is the old game of Telephone, played with your picture."
    >
      <div className="split">
        <figure className="plate">
          <Whole canvas={view.canvas} label={view.index === 0 ? 'Your photo before it is passed on' : `Your photo after ${view.index} passes`} />
          <figcaption aria-live="polite">
            {view.index === 0 ? 'Start. ' : `Pass ${view.index}. `}
            {view.story}
          </figcaption>
        </figure>

        <div className="stack">
          <div className="actions">
            <button className="button" onClick={() => void pass(1)} disabled={busy || done}>
              {done ? 'End of the line' : busy ? 'Passing it on…' : 'Pass it on'}
            </button>
            <button className="button button--quiet" onClick={() => void pass(10)} disabled={busy || done}>
              Do it 10 times
            </button>
            {last.index > 0 && (
              <button className="button button--quiet" onClick={reset}>
                Start again
              </button>
            )}
          </div>

          <dl className="readings">
            <Reading label="Passes" value={`${last.index} of ${MAX_PASSES}`} />
            <Reading label="File size" value={formatBytes(last.bytes)} note={last.index ? `was ${formatBytes(photo.bytes)}` : undefined} />
            <Reading label="Fine detail left" value={percent(last.detailLeft)} />
            <Reading label="Frame left" value={percent(last.frameLeft)} note={last.frameLeft < 1 ? 'the rest has been cropped away' : undefined} />
          </dl>
        </div>
      </div>

      {last.index > 0 && (
        <>
          <ol className="track" ref={track} aria-label="Every copy so far. Choose one to look at it.">
            {generations.map((g) => (
              <li key={g.index}>
                <button aria-pressed={g.index === view.index} onClick={() => setShown(g.index)} title={g.story}>
                  <img src={g.thumb} alt="" />
                  <span>{g.index === 0 ? 'Start' : g.index}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="split split--even">
            <div className="pair">
              <Loupe canvas={photo.canvas} patch={patch} label="Yours" caption="a small patch, enlarged" />
              {viewPatch ? (
                <Loupe canvas={view.canvas} patch={viewPatch} label={view.index === 0 ? 'Start' : `Pass ${view.index}`} caption="the same patch" />
              ) : (
                <figure className="loupe loupe--gone">
                  <div>This part of the picture has been cropped away.</div>
                  <figcaption>
                    <strong>Pass {view.index}</strong>
                    <span>the same patch</span>
                  </figcaption>
                </figure>
              )}
            </div>
            <Chart generations={generations} />
          </div>
        </>
      )}
    </Station>
  )
}
