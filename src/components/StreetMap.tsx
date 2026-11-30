import { useEffect, useRef } from 'react'
import type { Map as LeafletMap } from 'leaflet'
import 'leaflet/dist/leaflet.css'

/**
 * A real, zoomable street map centred on one spot.
 *
 * Unlike the outline map, this one has to ask a map service (OpenStreetMap) for pictures
 * of the area, so it is only ever shown after the visitor has asked for it.
 */
export function StreetMap({ latitude, longitude, label }: { latitude: number; longitude: number; label: string }) {
  const holder = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let map: LeafletMap | null = null
    let cancelled = false

    void import('leaflet').then((L) => {
      if (cancelled || !holder.current) return
      map = L.map(holder.current, { scrollWheelZoom: false, zoomControl: true }).setView([latitude, longitude], 16)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        referrerPolicy: 'strict-origin-when-cross-origin',
      }).addTo(map)
      L.marker([latitude, longitude], {
        icon: L.divIcon({ className: 'streetmap__pin', iconSize: [34, 34], iconAnchor: [17, 17] }),
        keyboard: false,
        alt: 'Where the photo was taken',
      }).addTo(map)
      // Let the wheel zoom the map only once someone has clicked into it, so it never traps page scrolling.
      map.on('click', () => map?.scrollWheelZoom.enable())
      map.on('mouseout', () => map?.scrollWheelZoom.disable())
    })

    return () => {
      cancelled = true
      map?.remove()
    }
  }, [latitude, longitude])

  return <div ref={holder} className="streetmap" role="application" aria-label={label} />
}
