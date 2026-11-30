import { feature } from 'topojson-client'
import type { Topology } from 'topojson-specification'
import type { MultiPolygon, Polygon } from 'geojson'
import land from 'world-atlas/land-110m.json'

// The outline of the world's land, built into the site so that showing a location
// never means asking a map company about it.
const LAND = (() => {
  const topology = land as unknown as Topology
  const shape = feature(topology, topology.objects.land) as unknown as {
    features?: Array<{ geometry: Polygon | MultiPolygon }>
    geometry?: Polygon | MultiPolygon
  }
  const geometries = shape.features ? shape.features.map((f) => f.geometry) : shape.geometry ? [shape.geometry] : []
  let d = ''
  for (const g of geometries) {
    const polygons = g.type === 'Polygon' ? [g.coordinates] : g.coordinates
    for (const polygon of polygons) {
      for (const ring of polygon) {
        d += ring.map(([lon, lat], i) => `${i ? 'L' : 'M'}${(lon + 180).toFixed(2)} ${(90 - lat).toFixed(2)}`).join('') + 'Z'
      }
    }
  }
  return d
})()

const SPAN_LON = 36
const SPAN_LAT = 24

export function WorldMap({ latitude, longitude, label }: { latitude: number; longitude: number; label: string }) {
  const x = longitude + 180
  const y = 90 - latitude
  const left = Math.min(360 - SPAN_LON, Math.max(0, x - SPAN_LON / 2))
  const top = Math.min(180 - SPAN_LAT, Math.max(0, y - SPAN_LAT / 2))

  return (
    <figure className="worldmap">
      <svg viewBox={`${left} ${top} ${SPAN_LON} ${SPAN_LAT}`} role="img" aria-label={label}>
        <path d={LAND} className="worldmap__land" />
        <circle cx={x} cy={y} r="1.5" className="worldmap__pin" />
        <circle cx={x} cy={y} r="0.45" className="worldmap__dot" />
      </svg>
      <svg className="worldmap__inset" viewBox="0 0 360 180" aria-hidden="true">
        <path d={LAND} className="worldmap__land" />
        <rect x={left} y={top} width={SPAN_LON} height={SPAN_LAT} className="worldmap__window" />
      </svg>
    </figure>
  )
}
