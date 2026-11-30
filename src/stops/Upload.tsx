import { useEffect, useMemo, useState } from 'react'
import { Loupe, centrePatch } from '../components/Loupe'
import { Reading, Station } from '../components/Station'
import { useJourney, type UploadResult } from '../journey'
import { applyRecipe, measureDetailLeft, measureFingerprint } from '../lib/image'
import { FULL_FRAME, fingerprintDistance, formatBytes, percent } from '../lib/metrics'
import { RECIPES, RECIPES_ARE_ESTIMATES } from '../lib/recipes'

export function Upload() {
  const { photo, findings, note } = useJourney()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!photo) return
    let cancelled = false
    setFailed(false)
    ;(async () => {
      const results: UploadResult[] = []
      for (const recipe of RECIPES) {
        const { canvas, bytes } = await applyRecipe(photo.canvas, recipe, photo.bytes)
        if (cancelled) return
        results.push({
          id: recipe.id,
          name: recipe.name,
          canvas,
          bytes,
          width: canvas.width,
          height: canvas.height,
          detailLeft: canvas === photo.canvas ? 1 : measureDetailLeft(photo.canvas, canvas, FULL_FRAME),
          bitsChanged: fingerprintDistance(photo.fingerprint, measureFingerprint(canvas)),
          keepsHiddenData: recipe.keepsHiddenData,
        })
      }
      note({ uploads: results })
    })().catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [photo, note])

  const patch = useMemo(() => (photo ? centrePatch(photo.canvas.width, photo.canvas.height) : FULL_FRAME), [photo])
  if (!photo) return null

  const chosen = findings.uploads.find((u) => u.id === findings.chosenUpload)
  const recipe = RECIPES.find((r) => r.id === findings.chosenUpload)!
  const hasHidden = photo.hidden.count > 0

  return (
    <Station
      index={1}
      lead="The platform does not keep the file you send. It makes its own smaller copy, and that copy is what everyone else gets."
    >
      <fieldset className="choices">
        <legend>Where do you post it?</legend>
        {RECIPES.map((r) => (
          <label key={r.id} className="choice">
            <input
              type="radio"
              name="platform"
              value={r.id}
              checked={findings.chosenUpload === r.id}
              onChange={() => note({ chosenUpload: r.id })}
            />
            <span>{r.name}</span>
          </label>
        ))}
      </fieldset>

      {failed && (
        <p className="notice" role="alert">
          This browser could not make the copies. Try a smaller photo, or a different browser.
        </p>
      )}

      {!chosen && !failed && (
        <p className="waiting" role="status">
          Making each platform’s copy…
        </p>
      )}

      {chosen && (
        <div className="split">
          <div className="pair">
            <Loupe canvas={photo.canvas} patch={patch} label="Yours" caption="a small patch, enlarged" />
            <Loupe canvas={chosen.canvas} patch={patch} label={`After ${chosen.name}`} caption="the same patch" />
          </div>

          <div className="stack" aria-live="polite">
            <h3>{recipe.note}</h3>
            <dl className="readings">
              <Reading
                label="File size"
                value={formatBytes(chosen.bytes)}
                note={chosen.bytes === photo.bytes ? 'unchanged' : `was ${formatBytes(photo.bytes)}`}
              />
              <Reading
                label="Picture size"
                value={`${chosen.width} × ${chosen.height}`}
                note={chosen.width === photo.canvas.width ? 'unchanged' : `was ${photo.canvas.width} × ${photo.canvas.height}`}
              />
              <Reading label="Fine detail left" value={percent(chosen.detailLeft)} />
              <Reading
                label="Hidden note"
                value={!hasHidden ? 'There was none' : chosen.keepsHiddenData ? 'Sent on in full' : 'Removed from the public copy'}
                note={hasHidden && !chosen.keepsHiddenData ? 'The platform still received it.' : undefined}
              />
            </dl>
            {RECIPES_ARE_ESTIMATES && (
              <p className="aside">
                These settings are estimates from published reports, not my own measurements yet. They will be replaced with the
                results of uploading the same photos to each platform and downloading them again.
              </p>
            )}
          </div>
        </div>
      )}
    </Station>
  )
}
