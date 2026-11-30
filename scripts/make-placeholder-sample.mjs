// Makes the stand-in sample picture used until real photographs are added.
// The scene is drawn, not photographed, and its hidden data is made up. The site says so.
//
//   npm run samples

import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import sharp from 'sharp'

const piexif = createRequire(import.meta.url)('piexifjs')

const W = 3000
const H = 2000

function seeded(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const r = seeded(20261130)

// A street of arcaded buildings at dusk: plenty of small windows, roof tiles and paving for detail to be lost from.
let buildings = ''
let x = -40
while (x < W) {
  const w = 260 + r() * 260
  const h = 700 + r() * 620
  const top = H - 420 - h
  const hue = 12 + r() * 28
  const light = 38 + r() * 22
  buildings += `<rect x="${x}" y="${top}" width="${w}" height="${h + 40}" fill="hsl(${hue} 55% ${light}%)"/>`
  buildings += `<rect x="${x - 8}" y="${top - 26}" width="${w + 16}" height="30" fill="hsl(${hue - 4} 45% ${light - 16}%)"/>`
  for (let wy = top + 70; wy < H - 640; wy += 130) {
    for (let wx = x + 34; wx < x + w - 60; wx += 78) {
      const lit = r() > 0.62
      buildings += `<rect x="${wx}" y="${wy}" width="38" height="74" fill="${lit ? 'hsl(44 95% 72%)' : `hsl(${hue + 190} 22% ${14 + r() * 10}%)`}"/>`
      buildings += `<rect x="${wx - 5}" y="${wy + 74}" width="48" height="7" fill="hsl(${hue} 30% ${light - 20}%)"/>`
      if (r() > 0.5) buildings += `<rect x="${wx}" y="${wy}" width="18" height="74" fill="hsl(150 26% 24%)"/>`
    }
  }
  for (let ax = x + 20; ax < x + w - 90; ax += 120) {
    buildings += `<path d="M${ax} ${H - 420} v-150 a50 50 0 0 1 100 0 v150 z" fill="hsl(${hue + 200} 30% 11%)"/>`
  }
  x += w + 6
}

let paving = ''
for (let i = 0; i < 46; i++) {
  const y = H - 420 + i * i * 0.2 + i * 2
  paving += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="hsl(24 14% ${22 + (i % 3) * 5}%)" stroke-width="${1 + i * 0.08}"/>`
}
for (let i = -30; i < 60; i++) {
  paving += `<line x1="${W / 2 + i * 22}" y1="${H - 420}" x2="${W / 2 + i * 150}" y2="${H}" stroke="hsl(24 12% 20%)" stroke-width="2"/>`
}

let people = ''
for (let i = 0; i < 9; i++) {
  const px = 200 + r() * (W - 400)
  const s = 0.7 + r() * 0.9
  const py = H - 400 + s * 90
  people += `<g transform="translate(${px} ${py}) scale(${s})"><circle cx="0" cy="-150" r="20" fill="hsl(${r() * 40} 30% 22%)"/><path d="M-26 -126 h52 l10 96 h-22 l-6 90 h-16 l-6 -90 h-22 z" fill="hsl(${r() * 360} 35% ${20 + r() * 25}%)"/></g>`
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(228 52% 30%)"/><stop offset="0.55" stop-color="hsl(300 36% 52%)"/><stop offset="1" stop-color="hsl(26 92% 66%)"/>
    </linearGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/>
      <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0.5 0.3 0.2 0 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="${W * 0.72}" cy="${H * 0.5}" r="120" fill="hsl(40 100% 78%)"/>
  ${buildings}
  <rect x="0" y="${H - 420}" width="${W}" height="420" fill="hsl(24 16% 30%)"/>
  ${paving}
  ${people}
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.5" style="mix-blend-mode:overlay"/>
</svg>`

const jpeg = await sharp(Buffer.from(svg)).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toBuffer()

// Made-up hidden data, in the shape a phone would write it.
const deg = (v) => {
  const d = Math.floor(v)
  const m = Math.floor((v - d) * 60)
  const s = Math.round(((v - d) * 60 - m) * 60 * 100)
  return [[d, 1], [m, 1], [s, 100]]
}
const exif = {
  '0th': {
    [piexif.ImageIFD.Make]: 'Apple',
    [piexif.ImageIFD.Model]: 'iPhone 15',
    [piexif.ImageIFD.Software]: '18.1',
    [piexif.ImageIFD.DateTime]: '2026:07:14 20:41:09',
  },
  Exif: {
    [piexif.ExifIFD.DateTimeOriginal]: '2026:07:14 20:41:09',
    [piexif.ExifIFD.LensModel]: 'iPhone 15 back dual wide camera 5.96mm f/1.6',
    [piexif.ExifIFD.ExposureTime]: [1, 60],
    [piexif.ExifIFD.FNumber]: [16, 10],
    [piexif.ExifIFD.ISOSpeedRatings]: 320,
    [piexif.ExifIFD.FocalLength]: [596, 100],
  },
  GPS: {
    [piexif.GPSIFD.GPSLatitudeRef]: 'N',
    [piexif.GPSIFD.GPSLatitude]: deg(44.4938),
    [piexif.GPSIFD.GPSLongitudeRef]: 'E',
    [piexif.GPSIFD.GPSLongitude]: deg(11.343),
    [piexif.GPSIFD.GPSAltitude]: [54, 1],
  },
}
const withExif = piexif.insert(piexif.dump(exif), jpeg.toString('binary'))
writeFileSync(new URL('../public/samples/placeholder.jpg', import.meta.url), Buffer.from(withExif, 'binary'))
console.log('wrote public/samples/placeholder.jpg', Math.round(withExif.length / 1024), 'KB')
