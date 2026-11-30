import { describe, expect, it } from 'vitest'
import {
  FULL_FRAME,
  detailLeft,
  fingerprint,
  fingerprintDistance,
  formatBytes,
  frameLeft,
  seededRandom,
  trim,
  type Pixels,
} from './metrics'

/** A grey picture built from a brightness function. */
function picture(width: number, height: number, f: (x: number, y: number) => number): Pixels {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = f(x, y)
      const i = (y * width + x) * 4
      data[i] = data[i + 1] = data[i + 2] = v
      data[i + 3] = 255
    }
  }
  return { data, width, height }
}

const rand = seededRandom(7)
const noise = Array.from({ length: 64 * 64 }, () => rand() * 255)
// Broad shapes plus fine grain, like a real photograph.
const textured = picture(64, 64, (x, y) => 110 + 60 * Math.sin(x / 2.5) * Math.cos(y / 3.5) + noise[y * 64 + x] * 0.15)

/** A gentle blur: each pixel becomes a weighted average of itself and its neighbours. */
function blur(src: Pixels): Pixels {
  const weights = [1, 2, 1]
  return picture(src.width, src.height, (x, y) => {
    let sum = 0
    let n = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx
        const yy = y + dy
        if (xx < 0 || yy < 0 || xx >= src.width || yy >= src.height) continue
        const w = weights[dx + 1] * weights[dy + 1]
        sum += src.data[(yy * src.width + xx) * 4] * w
        n += w
      }
    }
    return sum / n
  })
}

describe('detailLeft', () => {
  it('reads 100% for an untouched copy', () => {
    expect(detailLeft(textured, textured)).toBe(1)
  })

  it('reads 0% when the copy is a flat grey', () => {
    expect(detailLeft(textured, picture(64, 64, () => 128))).toBe(0)
  })

  it('drops when the copy is blurred, and drops further when blurred twice', () => {
    const once = detailLeft(textured, blur(textured))
    const twice = detailLeft(textured, blur(blur(textured)))
    expect(once).toBeLessThan(0.95)
    expect(once).toBeGreaterThan(0)
    expect(twice).toBeLessThan(once)
  })

  it('does not count new noise as detail', () => {
    const r = seededRandom(99)
    const smooth = picture(64, 64, (x) => 100 + 50 * Math.sin(x / 3))
    const noisy = picture(64, 64, (x) => 100 + 50 * Math.sin(x / 3) + (r() - 0.5) * 40)
    const score = detailLeft(smooth, noisy)
    expect(score).toBeGreaterThan(0.8)
    expect(score).toBeLessThanOrEqual(1)
  })

  it('reads 100% for a flat original, which has nothing to lose', () => {
    const flat = picture(16, 16, () => 90)
    expect(detailLeft(flat, flat)).toBe(1)
  })

  it('refuses pictures of different sizes', () => {
    expect(() => detailLeft(textured, picture(32, 32, () => 0))).toThrow()
  })
})

describe('fingerprint', () => {
  const ramp = picture(9, 8, (x) => 255 - x * 20)
  const reverse = picture(9, 8, (x) => x * 20)

  it('is 16 hex characters and stable', () => {
    expect(fingerprint(ramp)).toBe('ffffffffffffffff')
    expect(fingerprint(reverse)).toBe('0000000000000000')
  })

  it('counts changed bits', () => {
    expect(fingerprintDistance(fingerprint(ramp), fingerprint(ramp))).toBe(0)
    expect(fingerprintDistance(fingerprint(ramp), fingerprint(reverse))).toBe(64)
    expect(fingerprintDistance('0000000000000000', '0000000000000003')).toBe(2)
  })

  it('survives an overall change in brightness', () => {
    const darker = picture(9, 8, (x) => (255 - x * 20) * 0.6)
    expect(fingerprintDistance(fingerprint(ramp), fingerprint(darker))).toBe(0)
  })
})

describe('frame', () => {
  it('starts at 100%', () => {
    expect(frameLeft(FULL_FRAME)).toBe(1)
  })

  it('shrinks with each trim and stays inside the original', () => {
    const once = trim(FULL_FRAME, 0.1, 0, 0.1, 0)
    expect(frameLeft(once)).toBeCloseTo(0.8)
    const twice = trim(once, 0, 0.5, 0, 0)
    expect(frameLeft(twice)).toBeCloseTo(0.4)
    expect(twice.x).toBeCloseTo(0.1)
    expect(twice.y).toBeCloseTo(0.5)
    expect(twice.x + twice.w).toBeLessThanOrEqual(1)
  })
})

describe('helpers', () => {
  it('formats file sizes', () => {
    expect(formatBytes(900)).toBe('900 B')
    expect(formatBytes(240 * 1024)).toBe('240 KB')
    expect(formatBytes(3.24 * 1024 * 1024)).toBe('3.2 MB')
  })

  it('gives the same random run for the same seed', () => {
    const a = seededRandom(1)
    const b = seededRandom(1)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
})
