// Reads the data a camera or phone writes into a photo file alongside the picture.

import exifr from 'exifr'
import { CITIES } from './cities'

export interface HiddenData {
  /** How many separate facts the file carries. */
  count: number
  where: { latitude: number; longitude: number; near: string; kilometres: number } | null
  when: Date | null
  device: string | null
  lens: string | null
  software: string | null
  /** Shutter, aperture, sensitivity: how the picture was exposed. */
  settings: string | null
}

export const NOTHING_HIDDEN: HiddenData = {
  count: 0,
  where: null,
  when: null,
  device: null,
  lens: null,
  software: null,
  settings: null,
}

function kilometresBetween(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(a))
}

/** The closest large city, worked out on the device from a short built-in list. */
export function nearestCity(latitude: number, longitude: number): { near: string; kilometres: number } {
  let best = CITIES[0]
  let bestDistance = Infinity
  for (const city of CITIES) {
    const d = kilometresBetween(latitude, longitude, city[1], city[2])
    if (d < bestDistance) {
      best = city
      bestDistance = d
    }
  }
  return { near: best[0], kilometres: bestDistance }
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export async function readHiddenData(file: Blob): Promise<HiddenData> {
  let tags: Record<string, unknown> | undefined
  try {
    tags = await exifr.parse(file, { tiff: true, exif: true, gps: true, xmp: false, icc: false, iptc: false })
  } catch {
    return NOTHING_HIDDEN
  }
  if (!tags) return NOTHING_HIDDEN

  const latitude = typeof tags.latitude === 'number' ? tags.latitude : null
  const longitude = typeof tags.longitude === 'number' ? tags.longitude : null
  const when = tags.DateTimeOriginal instanceof Date ? tags.DateTimeOriginal : tags.CreateDate instanceof Date ? tags.CreateDate : null

  const make = text(tags.Make)
  const model = text(tags.Model)
  const device = model ? (make && !model.toLowerCase().startsWith(make.toLowerCase()) ? `${make} ${model}` : model) : make

  const parts: string[] = []
  if (typeof tags.ExposureTime === 'number') {
    parts.push(tags.ExposureTime >= 1 ? `${tags.ExposureTime} s` : `1/${Math.round(1 / tags.ExposureTime)} s`)
  }
  if (typeof tags.FNumber === 'number') parts.push(`f/${tags.FNumber}`)
  if (typeof tags.ISO === 'number') parts.push(`ISO ${tags.ISO}`)

  return {
    count: Object.keys(tags).length,
    where:
      latitude !== null && longitude !== null && Number.isFinite(latitude) && Number.isFinite(longitude)
        ? { latitude, longitude, ...nearestCity(latitude, longitude) }
        : null,
    when,
    device,
    lens: text(tags.LensModel),
    software: text(tags.Software),
    settings: parts.length ? parts.join(', ') : null,
  }
}

/** The place in words, the same wherever it is shown. */
export function describePlace(where: { near: string; kilometres: number }): string {
  return where.kilometres < 1 ? `in the centre of ${where.near}` : `${Math.round(where.kilometres)} km from the centre of ${where.near}`
}

export function formatCoordinates(latitude: number, longitude: number): string {
  const ns = latitude >= 0 ? 'N' : 'S'
  const ew = longitude >= 0 ? 'E' : 'W'
  return `${Math.abs(latitude).toFixed(4)}° ${ns}, ${Math.abs(longitude).toFixed(4)}° ${ew}`
}
