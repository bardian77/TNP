// The upload test: what each platform really does to a photo.
//
// 1. Put your untouched photos in            experiments/uploads/original/
// 2. Post each one to a platform, download it back, and save it under the SAME file name in
//                                             experiments/uploads/<platform>/     (e.g. instagram, whatsapp, x, facebook)
// 3. Run:  npm run measure
//
// Writes experiments/uploads/results.json and prints a table for the research log.

import { readdirSync, existsSync, statSync, writeFileSync } from 'node:fs'
import { join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import exifr from 'exifr'
import sharp from 'sharp'

const root = fileURLToPath(new URL('../experiments/uploads/', import.meta.url))
const originals = join(root, 'original')
if (!existsSync(originals)) {
  console.error(`Nothing to measure yet. Put your untouched photos in ${originals}`)
  process.exit(1)
}

const isPicture = (f) => /\.(jpe?g|png|webp|heic)$/i.test(f)
const stem = (f) => parse(f).name.toLowerCase()

/** Reads one file. Returns null, with a warning, if it cannot be opened. */
async function describe(path) {
  let meta
  try {
    meta = await sharp(path).metadata()
  } catch (error) {
    console.warn(`Skipped ${path}: ${error.message}. Convert it to JPEG and run again.`)
    return null
  }
  let tags = null
  try {
    tags = await exifr.parse(path, { gps: true })
  } catch {
    /* no readable hidden data */
  }
  return {
    bytes: statSync(path).size,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    hiddenFacts: tags ? Object.keys(tags).length : 0,
    hasLocation: Boolean(tags && typeof tags.latitude === 'number'),
  }
}

const platforms = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== 'original')
  .map((d) => d.name)

const results = []
for (const file of readdirSync(originals).filter(isPicture)) {
  const before = await describe(join(originals, file))
  if (!before) continue
  for (const platform of platforms) {
    const match = readdirSync(join(root, platform)).find((f) => isPicture(f) && stem(f) === stem(file))
    if (!match) continue
    const after = await describe(join(root, platform, match))
    if (!after) continue
    results.push({
      photo: file,
      platform,
      before,
      after,
      sizeKept: after.bytes / before.bytes,
      longestSide: Math.max(after.width, after.height),
      hiddenDataKept: after.hiddenFacts > 0,
      locationKept: after.hasLocation,
    })
  }
}

if (results.length === 0) {
  console.error('No downloaded copies found. Save each one under the same file name as its original.')
  process.exit(1)
}

writeFileSync(join(root, 'results.json'), JSON.stringify(results, null, 2) + '\n')
console.table(
  results.map((r) => ({
    photo: r.photo,
    platform: r.platform,
    'size before': `${Math.round(r.before.bytes / 1024)} KB`,
    'size after': `${Math.round(r.after.bytes / 1024)} KB`,
    'pixels before': `${r.before.width}x${r.before.height}`,
    'pixels after': `${r.after.width}x${r.after.height}`,
    'hidden facts': `${r.before.hiddenFacts} -> ${r.after.hiddenFacts}`,
    location: r.locationKept ? 'KEPT' : r.before.hasLocation ? 'removed' : 'none',
  })),
)
console.log(`\nWrote ${join(root, 'results.json')}`)
