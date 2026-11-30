// The telephone game: one photo passed along again and again.

import { cropTo, measureDetailLeft, measureFingerprint, recompress, resize, applyRecipe, thumbnail } from './image'
import { FULL_FRAME, frameLeft, fingerprintDistance, trim, type Rect } from './metrics'
import { RESHARE_RECIPES } from './recipes'

export const MAX_PASSES = 40

/** A current phone screen, in pixels. A screenshot is always captured at this scale. */
const PHONE_SCREEN = { width: 1179, height: 2556 }

export type PassKind = 'start' | 'screenshot' | 'crop' | 'reupload'

export interface Generation {
  /** 0 is the original. */
  index: number
  kind: PassKind
  /** What happened, in a short sentence. */
  story: string
  canvas: HTMLCanvasElement
  thumb: string
  bytes: number
  width: number
  height: number
  /** Which part of the original this copy still shows. */
  rect: Rect
  detailLeft: number
  frameLeft: number
  /** Fingerprint bits changed since the original, out of 64. */
  bitsChanged: number
}

export function firstGeneration(original: HTMLCanvasElement, bytes: number): Generation {
  return {
    index: 0,
    kind: 'start',
    story: 'Your photo, as you took it.',
    canvas: original,
    thumb: thumbnail(original, 240),
    bytes,
    width: original.width,
    height: original.height,
    rect: FULL_FRAME,
    detailLeft: 1,
    frameLeft: 1,
    bitsChanged: 0,
  }
}

/** A small random trim, the way a hand-dragged crop is never quite where it was. */
function looseTrim(rect: Rect, random: () => number, most: number): Rect {
  const t = () => random() * most
  return trim(rect, t(), t(), t(), t())
}

/**
 * Pass the picture along once.
 * `random` decides what the next person does with it.
 */
export async function passItOn(
  original: HTMLCanvasElement,
  originalFingerprint: string,
  previous: Generation,
  random: () => number,
): Promise<Generation> {
  const roll = random()
  let kind: PassKind
  let story: string
  let rect = previous.rect
  let canvas: HTMLCanvasElement
  let bytes: number

  if (roll < 0.4) {
    kind = 'screenshot'
    story = 'Someone screenshotted it.'
    // The picture is fitted to a phone screen, larger or smaller, then captured with a slightly loose crop.
    const fit = Math.min(PHONE_SCREEN.width / previous.width, PHONE_SCREEN.height / previous.height)
    const onScreen = resize(previous.canvas, previous.width * fit, previous.height * fit)
    const cut = looseTrim(FULL_FRAME, random, 0.025)
    rect = trim(previous.rect, cut.x, cut.y, 1 - cut.x - cut.w, 1 - cut.y - cut.h)
    ;({ canvas, bytes } = await recompress(cropTo(onScreen, cut), 0.85))
  } else if (roll < 0.8) {
    const recipe = RESHARE_RECIPES[Math.floor(random() * RESHARE_RECIPES.length)]
    kind = 'reupload'
    story = `Someone posted it to ${recipe.name}.`
    ;({ canvas, bytes } = await applyRecipe(previous.canvas, recipe, previous.bytes))
  } else {
    kind = 'crop'
    story = 'Someone cropped it.'
    const cut = looseTrim(FULL_FRAME, random, 0.05)
    rect = trim(previous.rect, cut.x, cut.y, 1 - cut.x - cut.w, 1 - cut.y - cut.h)
    ;({ canvas, bytes } = await recompress(cropTo(previous.canvas, cut), 0.82))
  }

  return {
    index: previous.index + 1,
    kind,
    story,
    canvas,
    thumb: thumbnail(canvas, 240),
    bytes,
    width: canvas.width,
    height: canvas.height,
    rect,
    detailLeft: Math.min(previous.detailLeft, measureDetailLeft(original, canvas, rect)),
    frameLeft: frameLeft(rect),
    bitsChanged: fingerprintDistance(originalFingerprint, measureFingerprint(canvas)),
  }
}
