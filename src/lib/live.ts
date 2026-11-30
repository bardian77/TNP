// Live AI redraw. Only available when the site is opened on the same computer that is
// running scripts/ai-server.py. The public site never looks for it.

import { resize, toJpeg } from './image'
import { fitWithin } from './recipes'

const PORT = 8765

export interface LiveModels {
  describe: string
  draw: string
}

export interface LiveRound {
  words: string
  image: string
}

/** Where the local program is, or null when this page was not opened on the computer running it. */
function base(): string | null {
  const { hostname, port, protocol } = window.location
  if (hostname !== '127.0.0.1' && hostname !== 'localhost') return null
  return port === String(PORT) ? '' : `${protocol}//127.0.0.1:${PORT}`
}

/** Asks the local program whether it is running. Never contacts anything but this computer. */
export async function findLive(): Promise<LiveModels | null> {
  const at = base()
  if (at === null) return null
  try {
    const res = await fetch(`${at}/live/health`, { signal: AbortSignal.timeout(2500) })
    if (!res.ok) return null
    const body = (await res.json()) as { ok?: boolean; describe?: string; draw?: string }
    return body.ok && body.describe && body.draw ? { describe: body.describe, draw: body.draw } : null
  } catch {
    return null
  }
}

function asDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('The picture could not be prepared.'))
    reader.readAsDataURL(blob)
  })
}

/** A small copy of the photo to hand to the local program. Re-drawing it here drops the hidden data. */
export async function prepare(canvas: HTMLCanvasElement): Promise<string> {
  const size = fitWithin(canvas.width, canvas.height, 1024)
  return asDataUrl(await toJpeg(resize(canvas, size.width, size.height), 0.9))
}

/** One round: the local program describes the picture, then draws a new one from the words. */
export async function liveRound(image: string, seed: number, signal: AbortSignal): Promise<LiveRound> {
  const at = base()
  if (at === null) throw new Error('The local AI program is not available.')
  const res = await fetch(`${at}/live/round`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, seed }),
    signal,
  })
  const body = (await res.json()) as Partial<LiveRound> & { error?: string }
  if (!res.ok || !body.words || !body.image) throw new Error(body.error ?? 'The local AI program could not finish that round.')
  return { words: body.words, image: body.image }
}
