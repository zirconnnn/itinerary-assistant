import { useEffect, useRef, useState } from 'react'
import { Map, Loader2 } from 'lucide-react'
import { useItineraryStore } from '../../stores/itinerary-store'
import { initMap, cleanupMap, batchGeocode, planDrivingRoute } from '../../services/map/amap-service'

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<AMap.Map | null>(null)
  const AMapRef = useRef<typeof AMap | null>(null)
  const markersRef = useRef<AMap.Marker[]>([])
  const polylinesRef = useRef<AMap.Polyline[]>([])

  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')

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
      polylinesRef.current = []
    }
  }, [amapKey])

  useEffect(() => {
    const map = mapRef.current
    const AMap = AMapRef.current
    if (!map || !AMap) return

    if (!confirmedLocations || confirmedLocations.length === 0) {
      map.remove([...markersRef.current, ...polylinesRef.current])
      markersRef.current = []
      polylinesRef.current = []
      setStatus('idle')
      setErrorMessage('')
      return
    }

    let cancelled = false

    const render = async () => {
      if (cancelled) return
      setStatus('loading')
      setErrorMessage('')

      map.remove([...markersRef.current, ...polylinesRef.current])
      markersRef.current = []
      polylinesRef.current = []

      try {
        const results = await batchGeocode(AMap, confirmedLocations)
        if (cancelled) return

        const markers: AMap.Marker[] = []
        const points: Array<[number, number]> = []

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
            zIndex: 10,
          })
          markers.push(marker)
          points.push([result.lng, result.lat])
        })

        map.add(markers)
        markersRef.current = markers

        if (points.length < 2) {
          if (!cancelled) {
            setStatus('error')
            setErrorMessage('路线生成失败：地点解析失败，未能获取有效坐标。请检查网络和高德地图 Key 后重试。')
          }
          return
        }

        const polylines = await planDrivingRoute(AMap, map, points)
        if (cancelled) return

        polylinesRef.current = polylines

        if (polylines.length === 0) {
          if (!cancelled) {
            setStatus('error')
            setErrorMessage('路线生成失败：驾车路线规划失败。请检查网络和高德地图 Key 后重试。')
          }
          return
        }

        map.setFitView([...markers, ...polylines], false, [60, 60, 60, 60], 18)
        if (!cancelled) {
          setStatus('idle')
        }
      } catch (err) {
        if (!cancelled) {
          setStatus('error')
          setErrorMessage(
            err instanceof Error ? err.message : '路线生成失败：未知错误，请检查网络和高德地图 Key 后重试。'
          )
        }
      }
    }

    render()

    return () => {
      cancelled = true
    }
  }, [confirmedLocations])

  const showSegmentWarning = (confirmedLocations?.length ?? 0) > 18

  return (
    <div ref={containerRef} className="relative w-full h-full">
      {(!confirmedLocations || confirmedLocations.length === 0) && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white">
          <Map className="h-12 w-12 text-gray-400" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">暂无路线</h2>
          <p className="mt-2 max-w-sm text-center text-base text-gray-500">
            在左侧确认地点后点击「生成路线」，地图将显示带序号的标记和真实道路连线。
          </p>
        </div>
      )}

      {status === 'loading' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80">
          <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
          <p className="mt-3 text-base font-semibold text-gray-700">正在规划路线…</p>
        </div>
      )}

      {status === 'error' && (
        <>
          <div className="absolute left-4 right-4 top-4 z-10 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {errorMessage}
          </div>
          {showSegmentWarning && (
            <div className="absolute right-4 top-16 z-10 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs text-blue-600">
              地点较多，路线已自动分段规划
            </div>
          )}
        </>
      )}

      {status !== 'error' && showSegmentWarning && (
        <div className="absolute right-4 top-4 z-10 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs text-blue-600">
          地点较多，路线已自动分段规划
        </div>
      )}
    </div>
  )
}
