import { useMemo } from 'react'
import { STOPS, useJourney } from '../journey'
import { describePlace } from '../lib/hidden'
import { formatBytes, percent } from '../lib/metrics'

interface Line {
  stop: string
  what: string
}

const LIST = new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' })
const TODAY = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' })

export function Receipt() {
  const { photo, findings } = useJourney()

  const lines = useMemo<Line[]>(() => {
    if (!photo) return []
    const out: Line[] = []
    const h = photo.hidden

    const known = [h.where && `where you stood (${describePlace(h.where)})`, h.when && 'when you took it', h.device && `your ${h.device}`].filter(
      (k): k is string => Boolean(k),
    )
    out.push({
      stop: STOPS[0].short,
      what:
        h.count === 0
          ? 'The file carried no hidden note.'
          : known.length
            ? `The file’s hidden note gave away ${LIST.format(known)}.${findings.mapAsked ? ' You then showed that spot to a map company.' : ''}`
            : 'The file carried a hidden note, with nothing in it about where or when.',
    })

    const up = findings.uploads.find((u) => u.id === findings.chosenUpload)
    out.push({
      stop: STOPS[1].short,
      what: !up
        ? 'The copies were still being made.'
        : up.bytes === photo.bytes
          ? `${up.name} sent the file on untouched, hidden note included.`
          : `${up.name} took ${formatBytes(photo.bytes)} and kept ${formatBytes(up.bytes)}. ${percent(up.detailLeft)} of the fine detail survived.`,
    })

    out.push({
      stop: STOPS[2].short,
      what:
        findings.faces === null
          ? 'Software took a fingerprint of the picture.'
          : findings.faces === 0
            ? 'Software found no faces, and took a fingerprint of the picture.'
            : `Software found ${findings.faces} ${findings.faces === 1 ? 'face' : 'faces'}, guessed an age, gender and mood for each, and took a fingerprint of the picture.`,
    })

    const p = findings.lastPass
    out.push({
      stop: STOPS[3].short,
      what: p
        ? `After ${p.index} ${p.index === 1 ? 'pass' : 'passes'}, ${percent(p.detailLeft)} of the fine detail and ${percent(p.frameLeft)} of the frame were left.`
        : 'You did not pass it on.',
    })

    const r = findings.redrawn
    out.push({
      stop: STOPS[4].short,
      what: r
        ? `A program on this computer redrew it ${r.rounds} ${r.rounds === 1 ? 'time' : 'times'}. By the end it saw only: “${r.lastWords}”`
        : 'Your photo was not sent to any AI. This stop shows chains made ahead of time.',
    })
    return out
  }, [photo, findings])

  if (!photo) return null
  const last = findings.lastPass
  const serial = photo.fingerprint.toUpperCase().replace(/(.{4})(?=.)/g, '$1 ')
  const standIn = photo.isSample ? 'This trip used the stand-in picture. Its hidden note is made up.' : null
  const madeHere = findings.mapAsked
    ? 'Made on your device. Your photo was not uploaded. A map company was asked about its location.'
    : findings.redrawn
      ? 'Made on this computer. Nothing went onto the internet.'
      : 'Made on your device. Nothing was uploaded.'
  const arrived = last ? `Arrived after ${last.index} ${last.index === 1 ? 'pass' : 'passes'}` : 'Arrived, not passed on'

  /** Draws the same receipt as a picture file. */
  const save = () => {
    const css = getComputedStyle(document.documentElement)
    const token = (name: string) => css.getPropertyValue(name).trim()
    const ink = token('--ink')
    const paper = token('--paper')
    const soft = token('--ink-soft')
    const colours = [1, 2, 3, 4, 5].map((i) => token(`--line-${i}`))

    const scale = 2
    const width = 760
    const pad = 44
    const textLeft = pad + 44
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

    ctx.font = font(400, 19)
    const blocks = lines.map((l) => ({ ...l, rows: wrap(l.what, width - textLeft - pad) }))
    const picH = 210
    const headH = 150
    const bodyH = blocks.reduce((sum, b) => sum + 30 + b.rows.length * 26 + 20, 0)
    const footH = (standIn ? 26 : 0) + 64
    const height = pad + headH + bodyH + 36 + picH + 34 + footH + pad

    c.width = width * scale
    c.height = height * scale
    ctx.scale(scale, scale)
    ctx.textBaseline = 'top'
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = ink
    ctx.font = font(860, 40)
    ctx.fillText('Follow one photo', pad, pad)
    ctx.font = font(650, 18)
    ctx.fillText(`Boarded: ${photo.name}`, pad, pad + 54)
    ctx.textAlign = 'right'
    ctx.fillText('End of the line', width - pad, pad + 54)
    ctx.textAlign = 'left'

    // The route: one coloured section and one ring per stop, ending in a bar.
    const routeY = pad + 112
    const step = (width - pad * 2 - 12) / 5
    colours.forEach((colour, i) => {
      ctx.fillStyle = colour
      ctx.fillRect(pad + i * step, routeY - 5, step, 10)
    })
    ctx.fillStyle = ink
    ctx.fillRect(width - pad - 12, routeY - 20, 12, 40)
    const ring = (cx: number, cy: number, r: number, fill: string) => {
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fillStyle = fill
      ctx.fill()
      ctx.lineWidth = 5
      ctx.strokeStyle = ink
      ctx.stroke()
    }
    colours.forEach((_, i) => ring(pad + (i + 0.5) * step, routeY, 11, paper))

    let y = pad + headH
    blocks.forEach((b, i) => {
      ctx.fillStyle = ink
      ctx.fillRect(pad, y, width - pad * 2, 2)
      ring(pad + 14, y + 26, 10, colours[i])
      ctx.fillStyle = ink
      ctx.font = font(800, 19)
      ctx.fillText(b.stop, textLeft, y + 14)
      ctx.font = font(400, 19)
      b.rows.forEach((row, r) => ctx.fillText(row, textLeft, y + 42 + r * 26))
      y += 30 + b.rows.length * 26 + 20
    })
    ctx.fillRect(pad, y, width - pad * 2, 2)
    y += 14
    // The tear line above the stub.
    ctx.setLineDash([9, 7])
    ctx.lineWidth = 3
    ctx.strokeStyle = ink
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
    ctx.setLineDash([])
    y += 22

    // Before and after, cropped to fill their frames.
    const picW = (width - pad * 2 - 16) / 2
    const cover = (source: HTMLCanvasElement, dx: number) => {
      const ratio = picW / picH
      let sw = source.width
      let sh = source.width / ratio
      if (sh > source.height) {
        sh = source.height
        sw = source.height * ratio
      }
      ctx.drawImage(source, (source.width - sw) / 2, (source.height - sh) / 2, sw, sh, dx, y, picW, picH)
    }
    ctx.imageSmoothingQuality = 'high'
    cover(photo.canvas, pad)
    cover(last ? last.canvas : photo.canvas, pad + picW + 16)
    ctx.fillStyle = ink
    ctx.font = font(700, 16)
    ctx.fillText('Boarded', pad, y + picH + 10)
    ctx.fillText(arrived, pad + picW + 16, y + picH + 10)
    y += picH + 34 + 14

    ctx.fillStyle = soft
    ctx.font = font(400, 16)
    if (standIn) {
      ctx.fillText(standIn, pad, y)
      y += 26
    }
    ctx.fillText(`${TODAY.format(new Date())}. Receipt no. ${serial}`, pad, y)
    ctx.fillText(madeHere, pad, y + 24)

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
          <div className="ticket__main">
            <p className="ticket__ends">
              <span>Boarded: {photo.name}</span>
              <span>End of the line</span>
            </p>
            <div className="ticket__route" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} style={{ ['--line' as string]: `var(--line-${i})` }} />
              ))}
            </div>
            <dl className="ticket__lines">
              {lines.map((l, i) => (
                <div key={l.stop} style={{ ['--line' as string]: `var(--line-${i + 1})` }}>
                  <dt>{l.stop}</dt>
                  <dd>{l.what}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="ticket__stub">
            <figure>
              <img src={photo.preview} alt="Your photo at the start" />
              <figcaption>Boarded</figcaption>
            </figure>
            <figure>
              <img src={last ? last.thumb : photo.preview} alt={last ? `Your photo after ${last.index} passes` : 'Your photo, not passed on'} />
              <figcaption>{arrived}</figcaption>
            </figure>
            <p className="ticket__foot">
              {standIn && <span>{standIn}</span>}
              <span>
                {TODAY.format(new Date())}. Receipt no. <b>{serial}</b>
              </span>
              <span>{madeHere}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
