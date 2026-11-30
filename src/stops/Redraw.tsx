import { useEffect, useRef, useState } from 'react'
import { Station } from '../components/Station'
import { useJourney } from '../journey'
import { findLive, liveRound, prepare, type LiveModels, type LiveRound } from '../lib/live'

interface Round {
  image: string
  words: string
}
interface Chain {
  title: string
  start: string
  rounds: Round[]
  models?: { describe: string; draw: string }
}

const LIVE_ROUNDS = 6

/** The loop run on the visitor's own photo, by the program on this computer. */
function Live({ models }: { models: LiveModels }) {
  const { photo, note } = useJourney()
  const [rounds, setRounds] = useState<LiveRound[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const stop = useRef<AbortController | null>(null)

  // A new photo clears the old chain.
  useEffect(() => {
    stop.current?.abort()
    setRounds([])
    setBusy(false)
    setError(null)
  }, [photo])

  useEffect(() => () => stop.current?.abort(), [])

  if (!photo) return null

  const run = async () => {
    const control = new AbortController()
    stop.current = control
    setBusy(true)
    setError(null)
    setRounds([])
    note({ redrawn: null })
    try {
      let current = await prepare(photo.canvas)
      const seed = parseInt(photo.fingerprint.slice(0, 6), 16) || 1
      const done: LiveRound[] = []
      for (let i = 1; i <= LIVE_ROUNDS; i++) {
        const round = await liveRound(current, seed + i, control.signal)
        if (control.signal.aborted) return
        done.push(round)
        setRounds([...done])
        note({ redrawn: { rounds: done.length, lastWords: round.words } })
        current = round.image
      }
    } catch (e) {
      if (!control.signal.aborted) setError(e instanceof Error ? e.message : 'The local AI program stopped answering.')
    } finally {
      if (stop.current === control) setBusy(false)
    }
  }

  return (
    <article className="chain">
      <h3>Your photo</h3>
      <p>
        A program running on this computer can do it to your photo now. The photo is handed to that program and goes nowhere else:
        nothing is sent onto the internet and nothing is saved.
      </p>
      <div className="actions">
        <button className="button" onClick={() => void run()} disabled={busy}>
          {busy ? `Round ${Math.min(rounds.length + 1, LIVE_ROUNDS)} of ${LIVE_ROUNDS}…` : rounds.length ? 'Redraw it again' : 'Redraw my photo'}
        </button>
        {busy && (
          <button className="button button--quiet" onClick={() => stop.current?.abort()}>
            Stop
          </button>
        )}
      </div>
      {error && (
        <p className="notice" role="alert">
          {error} Check that the program is still running, then try again.
        </p>
      )}
      {(rounds.length > 0 || busy) && (
        <ol className="chain__rounds" aria-live="polite">
          <li>
            <img src={photo.preview} alt="Your photo, as it went in" />
            <p>
              <strong>Your photo.</strong>
            </p>
          </li>
          {rounds.map((round, i) => (
            <li key={i}>
              <img src={round.image} alt={`Round ${i + 1}: a picture drawn from the words beneath it`} />
              <p>
                <strong>Round {i + 1}.</strong> “{round.words}”
              </p>
            </li>
          ))}
        </ol>
      )}
      <p className="aside">
        Described by {models.describe} and drawn by {models.draw}, both free open-source models. Each round takes a little while.
      </p>
    </article>
  )
}

/** Chains are made ahead of time by scripts/ai-telephone.py and stored with the site. */
export function Redraw() {
  const [chains, setChains] = useState<Chain[] | null>(null)
  const [live, setLive] = useState<LiveModels | null>(null)

  useEffect(() => {
    fetch('./ai/chains.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Chain[]) => setChains(Array.isArray(data) ? data : []))
      .catch(() => setChains([]))
    void findLive().then(setLive)
  }, [])

  const hasChains = Boolean(chains && chains.length > 0)

  return (
    <Station
      index={4}
      lead="The last copy is not a copy at all. One AI looks at a photo and writes down what it sees. A second AI, which never sees the photo, draws a new picture from those words. Then it happens again."
    >
      {live && <Live models={live} />}

      {hasChains &&
        chains!.map((chain) => (
          <article key={chain.title} className="chain">
            <h3>{chain.title}</h3>
            <p className="aside">
              Made ahead of time{live ? '' : ', not with your photo: this is the one stop where a picture would have to leave your device'}.
              {chain.models && ` Described by ${chain.models.describe} and drawn by ${chain.models.draw}, both free open-source models.`}
            </p>
            <ol className="chain__rounds">
              <li>
                <img src={chain.start} alt={`${chain.title}: the picture the chain started from`} />
                <p>
                  <strong>The picture that went in.</strong>
                </p>
              </li>
              {chain.rounds.map((round, i) => (
                <li key={i}>
                  <img src={round.image} alt={`Round ${i + 1}: a picture drawn from the words beneath it`} />
                  <p>
                    <strong>Round {i + 1}.</strong> “{round.words}”
                  </p>
                </li>
              ))}
            </ol>
          </article>
        ))}

      {!hasChains && !live && (
        <div className="split split--even">
          <div className="notice notice--works">
            <h3>This station is not open yet</h3>
            <p>
              The chains for this stop are made ahead of time and have not been run yet. Your photo is not used here, because this is
              the one stop where a picture would have to leave your device.
            </p>
          </div>
          <ol className="loop" aria-label="How the loop works">
            <li>
              <strong>A photo goes in.</strong> A real place, a real person, a particular light.
            </li>
            <li>
              <strong>An AI describes it.</strong> A sentence or two. Whatever it has no words for is dropped.
            </li>
            <li>
              <strong>Another AI draws the words.</strong> It fills every gap with what such pictures usually look like.
            </li>
            <li>
              <strong>Repeat.</strong> Each round keeps what is typical and loses what was yours.
            </li>
          </ol>
        </div>
      )}
    </Station>
  )
}
