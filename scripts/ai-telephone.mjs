// The AI telephone loop for stop 5.
//
// One AI describes a photo in words. A second AI draws a new picture from those words alone.
// The new picture is described, redrawn, and so on.
//
//   XAI_API_KEY=...  npm run ai -- photos/my-photo.jpg "Bologna at dusk" 6
//
// Writes the pictures and words to public/ai/ and adds the chain to public/ai/chains.json,
// which the site shows at the last stop.
//
// NOT YET RUN. The request shapes follow xAI's OpenAI-compatible API as I understand it;
// check the model names against https://docs.x.ai before the first run and set
// XAI_VISION_MODEL / XAI_IMAGE_MODEL if they have changed.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, parse } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const [, , photoPath, title, roundsArg] = process.argv
const key = process.env.XAI_API_KEY
if (!photoPath || !title) {
  console.error('Usage: npm run ai -- <photo> "<title>" [rounds]')
  process.exit(1)
}
if (!key) {
  console.error('Set XAI_API_KEY first. Never put the key in a file that gets committed.')
  process.exit(1)
}

const API = process.env.XAI_API_BASE ?? 'https://api.x.ai/v1'
const VISION_MODEL = process.env.XAI_VISION_MODEL ?? 'grok-4'
const IMAGE_MODEL = process.env.XAI_IMAGE_MODEL ?? 'grok-2-image'
const rounds = Math.min(12, Math.max(1, Number(roundsArg ?? 6)))

const ASK = 'Describe this photograph in two sentences, as if to someone who will have to redraw it without seeing it.'

async function call(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${path} failed: ${res.status} ${await res.text()}`)
  return res.json()
}

async function describe(jpeg) {
  const data = await call('/chat/completions', {
    model: VISION_MODEL,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${jpeg.toString('base64')}` } },
          { type: 'text', text: ASK },
        ],
      },
    ],
  })
  return data.choices[0].message.content.trim()
}

async function draw(words) {
  const data = await call('/images/generations', { model: IMAGE_MODEL, prompt: words, n: 1, response_format: 'b64_json' })
  return Buffer.from(data.data[0].b64_json, 'base64')
}

const out = fileURLToPath(new URL('../public/ai/', import.meta.url))
mkdirSync(out, { recursive: true })
const slug = parse(photoPath).name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const small = (buffer) => sharp(buffer).rotate().resize(1024, 1024, { fit: 'inside' }).jpeg({ quality: 85 }).toBuffer()

let current = await small(readFileSync(photoPath))
writeFileSync(join(out, `${slug}-0.jpg`), current)
const chain = { title, start: `./ai/${slug}-0.jpg`, rounds: [], prompt: ASK, models: { describe: VISION_MODEL, draw: IMAGE_MODEL }, ranAt: new Date().toISOString() }

for (let i = 1; i <= rounds; i++) {
  const words = await describe(current)
  current = await small(await draw(words))
  writeFileSync(join(out, `${slug}-${i}.jpg`), current)
  chain.rounds.push({ image: `./ai/${slug}-${i}.jpg`, words })
  console.log(`round ${i}: ${words}`)
}

const file = join(out, 'chains.json')
const chains = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
writeFileSync(file, JSON.stringify([...chains.filter((c) => c.title !== title), chain], null, 2) + '\n')
console.log(`\nAdded "${title}" to ${file}`)
