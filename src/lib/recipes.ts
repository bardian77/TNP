// What each platform does to a photo on upload.
//
// IMPORTANT: these numbers are ESTIMATES taken from commonly reported behaviour,
// not measurements. They are replaced by `experiments/uploads/results.json` once the
// real upload test has been run (see scripts/measure-uploads.mjs).

export interface Recipe {
  id: string
  name: string
  /** Longest side allowed, in pixels. `null` means the size is left alone. */
  maxSide: number | null
  /** JPEG quality from 0 to 1. `null` means the file is not re-compressed. */
  quality: number | null
  /** Whether the copy other people can download still carries the hidden data. */
  keepsHiddenData: boolean
  /** One plain sentence about what happens. */
  note: string
}

export const RECIPES_ARE_ESTIMATES = true

export const RECIPES: Recipe[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    maxSide: 1350,
    quality: 0.72,
    keepsHiddenData: false,
    note: 'Shrinks the picture to fit a phone feed and compresses it hard.',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    maxSide: 1600,
    quality: 0.7,
    keepsHiddenData: false,
    note: 'Shrinks and compresses so it sends quickly, unless you pick HD.',
  },
  {
    id: 'x',
    name: 'X',
    maxSide: 4096,
    quality: 0.85,
    keepsHiddenData: false,
    note: 'Keeps most of the size and compresses lightly.',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    maxSide: 2048,
    quality: 0.78,
    keepsHiddenData: false,
    note: 'Shrinks large photos and compresses them.',
  },
  {
    id: 'email',
    name: 'Email',
    maxSide: null,
    quality: null,
    keepsHiddenData: true,
    note: 'Sends the file exactly as it is, hidden data included.',
  },
]

/** The platforms a picture can land on when it is passed along. Email changes nothing, so it is left out. */
export const RESHARE_RECIPES = RECIPES.filter((r) => r.quality !== null)

/** Size a picture is shrunk to so that its longest side fits. Never enlarges. */
export function fitWithin(width: number, height: number, maxSide: number | null): { width: number; height: number } {
  const longest = Math.max(width, height)
  if (maxSide === null || longest <= maxSide) return { width, height }
  const scale = maxSide / longest
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}
