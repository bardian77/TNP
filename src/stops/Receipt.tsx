import { useMemo } from 'react'
import { STOPS, useJourney } from '../journey'
import { formatBytes, percent } from '../lib/metrics'

interface Line {
  stop: string
  what: string
}

export function Receipt() {
  const { photo, findings } = useJourney()

  const lines = useMemo<Line[]>(() => {
    if (!photo) return []
    const out: Line[] = []
    const h = photo.hidden

    const known = [h.where && `where you stood (near ${h.where.near})`, h.when && 'when you took it', h.device && `your ${h.device}`].filter(Boolean)
    out.push({
      stop: STOPS[0].short,
      what: h.count === 0 ? 'The file carried no hidden note.' : `The file gave away ${h.count} facts${known.length ? `, including ${known.join(', ')}` : ''}.`,
    })

    const up = findings.uploads.find((u) => u.id === findings.chosenUpload)
    if (up) {
      out.push({
        stop: STOPS[1].short,
        what:
          up.bytes === photo.bytes
            ? `${up.name} sent the file on untouched, hidden note included.`
            : `${up.name} took ${formatBytes(photo.bytes)} and kept ${formatBytes(up.bytes)}. ${percent(up.detailLeft)} of the fine detail survived.`,
      })
    }

    if (findings.faces !== null) {
      out.push({
        stop: STOPS[2].short,
        what:
          findings.faces === 0
            ? 'Software found no faces, and took a fingerprint of the picture.'
            : `Software found ${findings.faces} ${findings.faces === 1 ? 'face' : 'faces'}, guessed an age, gender and mood for each, and took a fingerprint of the picture.`,
      })
    }

    const p = findings.lastPass
    out.push({
      stop: STOPS[3].short,
      what: p
        ? `After ${p.index} ${p.index === 1 ? 'pass' : 'passes'}, ${percent(p.detailLeft)} of the fine detail and ${percent(p.frameLeft)} of the frame were left.`
        : 'You did not pass it on.',
    })
    return out
  }, [photo, findings])

  if (!photo) return null
  const last = findings.lastPass

  const save = () => {
    const scale = 2
    const width = 720
    const pad = 48
    const c = document.createElement('canvas')
    const ctx = c.getContext('2d')
    if (!ctx) return
    const font = (weight: number, size: number) => `${weight} ${size}px "Overpass Variable", sans-serif`

    const wrap = (text: string, max: number): string[] => {
      const rows: string[] = []
      let row = ''
      for (const word of text.split(' ')) {
        const trial = row ? `${row} ${word}` : word
        if (ctx.measureText(trial).width > max && row) {
          rows.push(row)
          row = word
        } else row = trial
      }
      if (row) rows.push(row)
      return rows
    }

    ctx.font = font(400, 20)
    const blocks = lines.map((l) => ({ ...l, rows: wrap(l.what, width - pad * 2) }))
    const height = pad + 64 + 34 + blocks.reduce((sum, b) => sum + 34 + b.rows.length * 28 + 22, 0) + 40 + pad
    c.width = width * scale
    c.height = height * scale
    ctx.scale(scale, scale)
    ctx.fillStyle = '#f3f6f9'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#141a2e'
    ctx.textBaseline = 'top'
    ctx.font = font(800, 44)
    ctx.fillText('Follow one photo', pad, pad)
    ctx.font = font(400, 20)
    ctx.fillText(`Receipt for ${photo.name}`, pad, pad + 60)
    let y = pad + 64 + 34 + 12
    for (const b of blocks) {
      ctx.fillRect(pad, y, width - pad * 2, 2)
      ctx.font = font(800, 18)
      ctx.fillText(b.stop.toUpperCase(), pad, y + 12)
      ctx.font = font(400, 20)
      b.rows.forEach((row, i) => ctx.fillText(row, pad, y + 40 + i * 28))
      y += 34 + b.rows.length * 28 + 22
    }
    ctx.fillRect(pad, y, width - pad * 2, 2)
    ctx.font = font(400, 16)
    ctx.fillText('Made on your device. Nothing was uploaded.', pad, y + 16)

    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'follow-one-photo-receipt.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }, 'image/png')
  }

  return (
    <section className="terminus" id="receipt" aria-labelledby="receipt-name">
      <div className="wrap terminus__in">
        <div className="terminus__words">
          <h2 id="receipt-name">Your receipt</h2>
          <p>This is the end of the line. Here is what the trip cost your photo, and what it told the machines about you.</p>
          <div className="actions">
            <button className="button button--light" onClick={save}>
              Save the receipt as a picture
            </button>
            <a className="button button--ghost" href="#top">
              Back to the start
            </a>
          </div>
        </div>

        <div className="ticket">
          <div className="ticket__pair">
            <figure>
              <img src={photo.preview} alt="Your photo at the start" />
              <figcaption>Boarded</figcaption>
            </figure>
            <figure>
              <img src={last ? last.thumb : photo.preview} alt={last ? `Your photo after ${last.index} passes` : 'Your photo, not passed on'} />
              <figcaption>{last ? `Arrived, after ${last.index} ${last.index === 1 ? 'pass' : 'passes'}` : 'Arrived'}</figcaption>
            </figure>
          </div>
          <dl className="ticket__lines">
            {lines.map((l) => (
              <div key={l.stop}>
                <dt>{l.stop}</dt>
                <dd>{l.what}</dd>
              </div>
            ))}
          </dl>
          <p className="ticket__foot">Made on your device. Nothing was uploaded.</p>
        </div>
      </div>
    </section>
  )
}
