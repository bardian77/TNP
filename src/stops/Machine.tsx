import { useEffect, useMemo, useState } from 'react'
import { Station } from '../components/Station'
import { useJourney } from '../journey'
import { readFaces, type FaceReading } from '../lib/faces'
import { mainColours, resize } from '../lib/image'
import { SAME_PICTURE_BITS, percent } from '../lib/metrics'
import { fitWithin } from '../lib/recipes'

type State = { status: 'looking' } | { status: 'done'; faces: FaceReading[] } | { status: 'failed' }

/** The 64 bits of a fingerprint, as a grid of on and off squares. */
function bits(hex: string): boolean[] {
  return [...hex].flatMap((h) => [...parseInt(h, 16).toString(2).padStart(4, '0')].map((b) => b === '1'))
}

export function Machine() {
  const { photo, findings, note } = useJourney()
  const [state, setState] = useState<State>({ status: 'looking' })

  useEffect(() => {
    if (!photo) return
    let cancelled = false
    setState({ status: 'looking' })
    const size = fitWithin(photo.canvas.width, photo.canvas.height, 1280)
    readFaces(resize(photo.canvas, size.width, size.height))
      .then((faces) => {
        if (cancelled) return
        setState({ status: 'done', faces })
        note({ faces: faces.length })
      })
      .catch(() => !cancelled && setState({ status: 'failed' }))
    return () => {
      cancelled = true
    }
  }, [photo, note])

  const colours = useMemo(() => (photo ? mainColours(photo.canvas) : []), [photo])
  if (!photo) return null

  const grid = bits(photo.fingerprint)
  const upload = findings.uploads.find((u) => u.id === findings.chosenUpload)
  const faces = state.status === 'done' ? state.faces : []

  return (
    <Station
      index={2}
      lead="Before a single person sees your post, software has already looked at it. It is searching for faces, checking it against pictures it has seen before, and sorting it into categories."
    >
      <div className="split">
        <figure className="plate plate--read">
          <div className="plate__frame">
            <img src={photo.preview} alt="Your photo with a box drawn around each face the software found" />
            {faces.map((f, i) => (
              <span
                key={i}
                className="facebox"
                style={{ left: percent(f.box.x), top: percent(f.box.y), width: percent(f.box.w), height: percent(f.box.h) }}
              >
                <b>{i + 1}</b>
              </span>
            ))}
          </div>
          <figcaption>
            {state.status === 'looking' && 'Looking for faces…'}
            {state.status === 'failed' && 'The face reader could not start in this browser.'}
            {state.status === 'done' && (faces.length === 0 ? 'No faces found.' : `${faces.length} ${faces.length === 1 ? 'face' : 'faces'} found.`)}
          </figcaption>
        </figure>

        <div className="stack" aria-live="polite">
          <h3>What it decides about the people in it</h3>
          {state.status === 'done' && faces.length === 0 && (
            <p>
              It found no faces in this picture. On a photo of you or your friends, it would put a box round each face and guess an
              age, a gender and a mood for it.
            </p>
          )}
          {faces.length > 0 && (
            <ol className="faces">
              {faces.map((f, i) => (
                <li key={i}>
                  <b>{i + 1}</b>
                  <span>
                    About {f.age} years old. “{f.gender}”, {percent(f.genderSure)} sure. “{f.mood}”, {percent(f.moodSure)} sure.
                  </span>
                </li>
              ))}
            </ol>
          )}
          <p>
            These are guesses, and they are often wrong. The reader only knows two genders and seven moods, because those are the
            boxes the people who built it chose. It cannot tell you who anyone is. It will still file them somewhere.
          </p>
          <p className="aside">This ran on your device with a small open face reader stored in the page. No face was sent anywhere.</p>
        </div>
      </div>

      <div className="split split--even">
        <div className="stack">
          <h3>Its fingerprint of your picture</h3>
          <div className="finger" role="img" aria-label={`A grid of 64 squares, the fingerprint ${photo.fingerprint}`}>
            {grid.map((on, i) => (
              <span key={i} data-on={on} />
            ))}
          </div>
          <p>
            Platforms boil each picture down to a short code like this one. It lets them recognise your photo when it turns up
            again, even shrunk or recompressed.
          </p>
          {upload && (
            <p>
              After {upload.name}, <strong>{upload.bitsChanged} of the 64 squares</strong> changed.{' '}
              {upload.bitsChanged <= SAME_PICTURE_BITS
                ? 'To a machine it is still plainly the same picture.'
                : 'That is enough for a machine to lose track of it.'}
            </p>
          )}
        </div>

        <div className="stack">
          <h3>The colours it reduces you to</h3>
          <ul className="swatches" aria-label="The five most common colours in your photo">
            {colours.map((c) => (
              <li key={c} style={{ background: c }} />
            ))}
          </ul>
          <p>
            Sorting by colour is one of the simplest ways a machine groups pictures. It is part of how a feed or a search page ends
            up looking the way it does.
          </p>
        </div>
      </div>
    </Station>
  )
}
