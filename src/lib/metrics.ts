// Pure measuring functions. They take plain pixel arrays so they can be tested without a browser.

export interface Pixels {
  data: Uint8ClampedArray | Uint8Array
  width: number
  height: number
}

/** Brightness of each pixel, 0 to 255. */
export function luminance(px: Pixels): Float32Array {
  const { data, width, height } = px
  const out = new Float32Array(width * height)
  for (let i = 0, j = 0; j < out.length; i += 4, j++) {
    out[j] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
  }
  return out
}

/**
 * The fine detail of a picture: how quickly brightness changes from each pixel to the next,
 * across and down. Flat areas give zero, edges and texture give large values.
 * Returns the across values followed by the down values.
 */
export function fineDetail(lum: Float32Array, width: number, height: number): Float32Array {
  const n = width * height
  const out = new Float32Array(n * 2)
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      out[i] = lum[i + 1] - lum[i - 1]
      out[n + i] = lum[i + width] - lum[i - width]
    }
  }
  return out
}

/**
 * How much of the original's fine detail is still present in a copy, from 0 to 1.
 *
 * Both pictures must show the same part of the scene at the same size.
 * Only detail that lines up with the original counts, so compression blocks and
 * noise added along the way do not raise the score.
 */
export function detailLeft(original: Pixels, copy: Pixels): number {
  if (original.width !== copy.width || original.height !== copy.height) {
    throw new Error('detailLeft needs two pictures of the same size')
  }
  const { width, height } = original
  const a = fineDetail(luminance(original), width, height)
  const b = fineDetail(luminance(copy), width, height)
  let shared = 0
  let total = 0
  for (let i = 0; i < a.length; i++) {
    shared += a[i] * b[i]
    total += a[i] * a[i]
  }
  if (total === 0) return 1 // a perfectly flat picture has no detail to lose
  return Math.min(1, Math.max(0, shared / total))
}

/**
 * A 64-bit fingerprint of what a picture looks like (a "difference hash").
 * Platforms use fingerprints like this to recognise a picture they have seen before,
 * even after it has been shrunk or recompressed.
 *
 * `grid` must be the picture scaled to exactly 9 by 8 pixels.
 */
export function fingerprint(grid: Pixels): string {
  if (grid.width !== 9 || grid.height !== 8) throw new Error('fingerprint needs a 9x8 picture')
  const lum = luminance(grid)
  let bits = ''
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      bits += lum[y * 9 + x] > lum[y * 9 + x + 1] ? '1' : '0'
    }
  }
  let hex = ''
  for (let i = 0; i < 64; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16)
  return hex
}

/** How many of the 64 fingerprint bits differ between two pictures. */
export function fingerprintDistance(a: string, b: string): number {
  if (a.length !== 16 || b.length !== 16) throw new Error('fingerprints must be 16 hex characters')
  let d = 0
  for (let i = 0; i < 16; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16)
    while (x) {
      d += x & 1
      x >>= 1
    }
  }
  return d
}

/** At or below this many changed bits, matching systems usually treat two pictures as the same. */
export const SAME_PICTURE_BITS = 10

/** A crop, as fractions of the original picture (0 to 1). */
export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export const FULL_FRAME: Rect = { x: 0, y: 0, w: 1, h: 1 }

/** Share of the original frame that a crop still shows, 0 to 1. */
export function frameLeft(rect: Rect): number {
  return rect.w * rect.h
}

/** Trim a crop further. Each trim is a fraction of the crop's current width or height. */
export function trim(rect: Rect, left: number, top: number, right: number, bottom: number): Rect {
  return {
    x: rect.x + rect.w * left,
    y: rect.y + rect.h * top,
    w: rect.w * (1 - left - right),
    h: rect.h * (1 - top - bottom),
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function percent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`
}

/** A small repeatable random number generator, so the same photo gives the same run. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
