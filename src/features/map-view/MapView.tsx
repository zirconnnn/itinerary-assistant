import { useEffect, useRef } from 'react'
import { useItineraryStore } from '../../stores/itinerary-store'
import { initMap, cleanupMap, batchGeocode } from '../../services/map/amap-service'

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<AMap.Map | null>(null)
  const AMapRef = useRef<typeof AMap | null>(null)
  const markersRef = useRef<AMap.Marker[]>([])

  const amapKey = useItineraryStore((state) => state.amapKey)
  const confirmedLocations = useItineraryStore((state) => state.confirmedLocations)

  useEffect(() => {
    const container = containerRef.current
    const key = amapKey.trim()
    if (!container || !key) return

    let mounted = true

    initMap(container, key).then(({ AMap, map }) => {
      if (!mounted) {
        cleanupMap(map, container)
        return
      }
      AMapRef.current = AMap
      mapRef.current = map
    })

    return () => {
      mounted = false
      cleanupMap(mapRef.current, containerRef.current)
      mapRef.current = null
      AMapRef.current = null
      markersRef.current = []
    }
  }, [amapKey])

  useEffect(() => {
    const map = mapRef.current
    const AMap = AMapRef.current
    if (!map || !AMap || !confirmedLocations || confirmedLocations.length === 0) {
      if (map && markersRef.current.length > 0) {
        map.remove(markersRef.current)
        markersRef.current = []
      }
      return
    }

    const render = async () => {
      map.remove(markersRef.current)
      markersRef.current = []

      const results = await batchGeocode(AMap, confirmedLocations)

      const markers: AMap.Marker[] = []
      results.forEach((result, index) => {
        if (!result) return
        const order = confirmedLocations[index].order
        const marker = new AMap.Marker({
          position: [result.lng, result.lat],
          content:
            '<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:#2563EB;color:#fff;font-size:14px;font-weight:600;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.25)">' +
            order +
            '</div>',
          offset: new AMap.Pixel(-14, -14),
          anchor: 'center',
        })
        markers.push(marker)
      })

      map.add(markers)
      markersRef.current = markers
    }

    render()
  }, [confirmedLocations])

  return <div ref={containerRef} className="w-full h-full" />
}
