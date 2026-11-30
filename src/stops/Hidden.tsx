import { Reading, Station } from '../components/Station'
import { WorldMap } from '../components/WorldMap'
import { useJourney } from '../journey'
import { describePlace, formatCoordinates } from '../lib/hidden'
import { formatBytes } from '../lib/metrics'

const WHEN = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeStyle: 'short' })

export function Hidden() {
  const { photo } = useJourney()
  if (!photo) return null
  const { hidden } = photo
  const empty = hidden.count === 0
  const place = hidden.where ? describePlace(hidden.where) : null
  const nearby = place ? place[0].toUpperCase() + place.slice(1) : null

  return (
    <Station
      index={0}
      lead="A photo file is a picture plus a note the camera writes for itself. You never see the note, but anyone you send the file to can read it."
    >
      <div className="split">
        <figure className="plate">
          <img src={photo.preview} alt="Your photo before anything has happened to it" />
          <figcaption>
            {photo.name}, {formatBytes(photo.bytes)}, {photo.fileWidth} × {photo.fileHeight} pixels
            {photo.fileWidth !== photo.canvas.width && `. Scaled to ${photo.canvas.width} × ${photo.canvas.height} to work on it here`}
          </figcaption>
        </figure>

        <div className="stack">
          {empty ? (
            <div className="notice">
              <h3>Nothing is hidden in this file</h3>
              <p>
                That usually means it has already been through an app. Screenshots, pictures saved from WhatsApp or Instagram,
                and photos picked through some phone menus arrive with the note already removed.
              </p>
              <p>Try a photo straight from your camera roll on a laptop, or use the stand-in picture to see what a full note looks like.</p>
            </div>
          ) : (
            <>
              <h3>The hidden note in this file</h3>
              <p>
                It has {hidden.count} {hidden.count === 1 ? 'entry' : 'entries'}. Most are camera housekeeping. These are the ones that say
                something about you.
              </p>
              <dl className="readings">
                {hidden.where && (
                  <Reading label="Where you stood" value={nearby} note={formatCoordinates(hidden.where.latitude, hidden.where.longitude)} code />
                )}
                {hidden.when && <Reading label="When" value={WHEN.format(hidden.when)} />}
                {hidden.device && <Reading label="Taken with" value={hidden.device} note={hidden.lens ?? undefined} />}
                {hidden.settings && <Reading label="Camera settings" value={hidden.settings} />}
                {hidden.software && <Reading label="Saved by software" value={hidden.software} note="the app or phone system that wrote the file" />}
              </dl>
              {!hidden.where && (
                <p className="aside">No location was saved. The camera had location turned off, or the app that passed this file on removed it.</p>
              )}
            </>
          )}
          {photo.isSample && (
            <p className="aside">
              The stand-in picture is a drawing, and its hidden note is made up. It is here until the author’s own photographs are added.
            </p>
          )}
        </div>
      </div>

      {hidden.where && (
        <div className="split split--map">
          <WorldMap
            latitude={hidden.where.latitude}
            longitude={hidden.where.longitude}
            label={`Map with a marker ${place}`}
          />
          <div className="stack">
            <h3>The file knows where you were standing</h3>
            <p>
              Phones save the location to within a few metres. Posted from home, that is your address. This map was drawn on your
              device from an outline stored in the page, so the location went nowhere.
            </p>
          </div>
        </div>
      )}
    </Station>
  )
}
