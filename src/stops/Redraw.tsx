import { useEffect, useState } from 'react'
import { Station } from '../components/Station'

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

/** Chains are made ahead of time by scripts/ai-telephone.py and stored with the site. */
export function Redraw() {
  const [chains, setChains] = useState<Chain[] | null>(null)

  useEffect(() => {
    fetch('./ai/chains.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Chain[]) => setChains(Array.isArray(data) ? data : []))
      .catch(() => setChains([]))
  }, [])

  return (
    <Station
      index={4}
      lead="The last copy is not a copy at all. One AI looks at a photo and writes down what it sees. A second AI, which never sees the photo, draws a new picture from those words. Then it happens again."
    >
      {chains && chains.length > 0 ? (
        chains.map((chain) => (
          <article key={chain.title} className="chain">
            <h3>{chain.title}</h3>
            <p className="aside">
              Made ahead of time, not with your photo: this is the one stop where a picture would have to leave your device.
              {chain.models && ` Described by ${chain.models.describe} and drawn by ${chain.models.draw}, both free open-source models.`}
            </p>
            <ol className="chain__rounds">
              <li>
                <img src={chain.start} alt={`${chain.title}: the photograph the chain started from`} />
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
        ))
      ) : (
        <div className="split split--even">
          <div className="notice notice--works">
            <h3>This station is not open yet</h3>
            <p>
              The chains for this stop are made ahead of time with my own photographs and have not been run yet. Your photo is not
              used here, because this is the one stop where a picture would have to leave your device.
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
