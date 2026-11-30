import { useEffect, useState } from 'react'
import { STOPS, useJourney } from '../journey'

/** The line diagram above the carriage doors: every stop on the route, and where you are now. */
export function StripMap() {
  const { photo } = useJourney()
  const [current, setCurrent] = useState(-1)

  useEffect(() => {
    if (!photo) {
      setCurrent(-1)
      return
    }
    const onScroll = () => {
      const mark = window.innerHeight * 0.4
      let now = -1
      STOPS.forEach((stop, i) => {
        const el = document.getElementById(stop.id)
        if (el && el.getBoundingClientRect().top <= mark) now = i
      })
      setCurrent(now)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [photo])

  return (
    <nav className="strip" aria-label="Stops on this route">
      <a className="strip__home" href="#top" data-quiet={current >= 0}>
        Follow one photo
      </a>
      {current >= 0 && (
        <span className="strip__now" aria-hidden="true">
          {STOPS[current].short}
        </span>
      )}
      <ol className="strip__line">
        {STOPS.map((stop, i) => {
          const state = i === current ? 'here' : i < current ? 'passed' : 'ahead'
          const label = (
            <>
              <span className="strip__ring" aria-hidden="true" />
              <span className="strip__name">{stop.short}</span>
            </>
          )
          return (
            <li key={stop.id} className="strip__stop" data-state={state} style={{ ['--line' as string]: `var(--line-${i + 1})` }}>
              {photo ? (
                <a href={`#${stop.id}`} aria-current={i === current ? 'step' : undefined}>
                  {label}
                </a>
              ) : (
                <span>{label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
