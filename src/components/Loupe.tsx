import { useEffect, useRef } from 'react'
import type { Rect } from '../lib/metrics'

const SIDE = 360

/**
 * A close look at one small patch of a picture.
 * `patch` is in fractions of the canvas being shown.
 */
export function Loupe({ canvas, patch, label, caption }: { canvas: HTMLCanvasElement; patch: Rect; label: string; caption: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.clearRect(0, 0, SIDE, SIDE)
    ctx.drawImage(
      canvas,
      patch.x * canvas.width,
      patch.y * canvas.height,
      patch.w * canvas.width,
      patch.h * canvas.height,
      0,
      0,
      SIDE,
      SIDE,
    )
  }, [canvas, patch.x, patch.y, patch.w, patch.h])

  return (
    <figure className="loupe">
      <canvas ref={ref} width={SIDE} height={SIDE} role="img" aria-label={`${label}: ${caption}`} />
      <figcaption>
        <strong>{label}</strong>
        <span>{caption}</span>
      </figcaption>
    </figure>
  )
}

/** A whole picture, drawn from its real pixels at the size it is shown. */
export function Whole({ canvas, label }: { canvas: HTMLCanvasElement; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const scale = Math.min(1, 1400 / canvas.width, 1400 / canvas.height)
  // Small copies are enlarged to a steady size, as they would be when viewed full screen.
  const grow = Math.max(scale, Math.min(900 / canvas.width, 900 / canvas.height))
  const width = Math.round(canvas.width * grow)
  const height = Math.round(canvas.height * grow)

  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(canvas, 0, 0, width, height)
  }, [canvas, width, height])

  return <canvas ref={ref} width={width} height={height} role="img" aria-label={label} className="whole" />
}

/** A square patch in the middle of a picture, one fifth of its shorter side. */
export function centrePatch(width: number, height: number): Rect {
  const side = Math.min(width, height) / 5
  return { x: 0.5 - side / width / 2, y: 0.5 - side / height / 2, w: side / width, h: side / height }
}
