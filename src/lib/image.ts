// Browser-side picture handling. Everything here runs on the visitor's device.

import { detailLeft, fingerprint, type Pixels, type Rect } from './metrics'
import { fitWithin, type Recipe } from './recipes'

/** Longest side used when comparing fine detail. Larger is more exact and slower. */
const ANALYSIS_SIDE = 1600

export function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(width))
  c.height = Math.max(1, Math.round(height))
  return c
}

function context(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('This browser could not open a drawing surface.')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  return ctx
}

/**
 * The largest picture worked on, along its longest side. Phones refuse drawing surfaces
 * much bigger than this, so larger photos are scaled down to it on opening.
 */
export const MAX_SIDE = 4096

export interface Opened {
  canvas: HTMLCanvasElement
  /** The size of the picture in the file, before any scaling down. */
  fileWidth: number
  fileHeight: number
}

/** Open a picture file as pixels, turned the right way up. */
export async function open(blob: Blob): Promise<Opened> {
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' })
  const size = fitWithin(bitmap.width, bitmap.height, MAX_SIDE)
  const canvas = makeCanvas(size.width, size.height)
  context(canvas).drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const opened = { canvas, fileWidth: bitmap.width, fileHeight: bitmap.height }
  bitmap.close()
  return opened
}

/** Decode a picture file into pixels. */
export async function decode(blob: Blob): Promise<HTMLCanvasElement> {
  return (await open(blob)).canvas
}

export function resize(source: HTMLCanvasElement, width: number, height: number): HTMLCanvasElement {
  const out = makeCanvas(width, height)
  context(out).drawImage(source, 0, 0, out.width, out.height)
  return out
}

/** Cut out part of a picture. The rectangle is in fractions of the source. */
export function cropTo(source: HTMLCanvasElement, rect: Rect): HTMLCanvasElement {
  const sx = rect.x * source.width
  const sy = rect.y * source.height
  const sw = rect.w * source.width
  const sh = rect.h * source.height
  const out = makeCanvas(sw, sh)
  context(out).drawImage(source, sx, sy, sw, sh, 0, 0, out.width, out.height)
  return out
}

export function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('This browser could not save the picture.'))),
      'image/jpeg',
      quality,
    )
  })
}

export interface Encoded {
  canvas: HTMLCanvasElement
  bytes: number
}

/** Save as JPEG and read it back, so the pixels carry the real compression damage. */
export async function recompress(canvas: HTMLCanvasElement, quality: number): Promise<Encoded> {
  const blob = await toJpeg(canvas, quality)
  return { canvas: await decode(blob), bytes: blob.size }
}

/** Do to a picture what a platform does on upload. */
export async function applyRecipe(source: HTMLCanvasElement, recipe: Recipe, sourceBytes: number): Promise<Encoded> {
  if (recipe.quality === null) return { canvas: source, bytes: sourceBytes }
  const size = fitWithin(source.width, source.height, recipe.maxSide)
  const sized = size.width === source.width ? source : resize(source, size.width, size.height)
  return recompress(sized, recipe.quality)
}

export function pixels(canvas: HTMLCanvasElement): Pixels {
  const data = context(canvas).getImageData(0, 0, canvas.width, canvas.height)
  return { data: data.data, width: data.width, height: data.height }
}

/**
 * How much of the original's fine detail a copy still has.
 * `rect` says which part of the original the copy shows.
 */
export function measureDetailLeft(original: HTMLCanvasElement, copy: HTMLCanvasElement, rect: Rect): number {
  const regionW = rect.w * original.width
  const regionH = rect.h * original.height
  const scale = Math.min(1, ANALYSIS_SIDE / Math.max(regionW, regionH))
  const w = Math.max(8, Math.round(regionW * scale))
  const h = Math.max(8, Math.round(regionH * scale))

  const a = makeCanvas(w, h)
  context(a).drawImage(original, rect.x * original.width, rect.y * original.height, regionW, regionH, 0, 0, w, h)
  const b = makeCanvas(w, h)
  context(b).drawImage(copy, 0, 0, w, h)
  return detailLeft(pixels(a), pixels(b))
}

/**
 * The picture's fingerprint. The picture is first averaged down to a 9 by 8 grid.
 * Shrinking in gentle steps and averaging by hand keeps the result steady from one
 * browser to the next, which a single large shrink does not.
 */
export function measureFingerprint(canvas: HTMLCanvasElement): string {
  let step = canvas
  while (step.width > 576 || step.height > 512) {
    step = resize(step, Math.max(72, step.width / 2), Math.max(64, step.height / 2))
  }
  const fine = pixels(resize(step, 72, 64))
  const data = new Uint8ClampedArray(9 * 8 * 4)
  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 9; gx++) {
      const sum = [0, 0, 0]
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const i = ((gy * 8 + y) * 72 + gx * 8 + x) * 4
          sum[0] += fine.data[i]
          sum[1] += fine.data[i + 1]
          sum[2] += fine.data[i + 2]
        }
      }
      const o = (gy * 9 + gx) * 4
      data[o] = sum[0] / 64
      data[o + 1] = sum[1] / 64
      data[o + 2] = sum[2] / 64
      data[o + 3] = 255
    }
  }
  return fingerprint({ data, width: 9, height: 8 })
}

/** A small preview, as a data URL that never leaves the page. */
export function thumbnail(canvas: HTMLCanvasElement, side: number): string {
  const size = fitWithin(canvas.width, canvas.height, side)
  return resize(canvas, size.width, size.height).toDataURL('image/jpeg', 0.85)
}

/** The few colours that take up most of the picture, most common first. */
export function mainColours(canvas: HTMLCanvasElement, count = 5): string[] {
  const small = resize(canvas, 48, 48)
  const { data } = pixels(small)
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>()
  for (let i = 0; i < data.length; i += 4) {
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5)
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    bucket.n++
    bucket.r += data[i]
    bucket.g += data[i + 1]
    bucket.b += data[i + 2]
    buckets.set(key, bucket)
  }
  return [...buckets.values()]
    .sort((p, q) => q.n - p.n)
    .slice(0, count)
    .map((c) => `rgb(${Math.round(c.r / c.n)} ${Math.round(c.g / c.n)} ${Math.round(c.b / c.n)})`)
}
