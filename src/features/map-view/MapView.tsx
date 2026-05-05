import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Map as MapIcon, Loader2, AlertCircle } from 'lucide-react'
import { classifyMapError } from '../../services/llm/errors'
import { useItineraryStore } from '../../stores/itinerary-store'
import { initMap, cleanupMap, batchGeocode, planDrivingRouteForDay, OUTLINE_FLAG, DIRECT_FLAG } from '../../services/map/amap-service'
import { getDayColor } from '../../lib/day-colors'

export interface MapViewProps {
  onMarkerClick?: (locationId: string) => void
  onStatusChange?: (status: 'idle' | 'loading' | 'error') => void
}

export const MapView = forwardRef<HTMLDivElement, MapViewProps>(({ onMarkerClick, onStatusChange }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof ref === 'function') {
      ref(containerRef.current)
    } else if (ref) {
      ref.current = containerRef.current
    }
  }, [ref])

  const mapRef = useRef<AMap.Map | null>(null)
  const AMapRef = useRef<typeof AMap | null>(null)
  const markersRef = useRef<AMap.Marker[]>([])
  const polylinesRef = useRef<AMap.Polyline[]>([])
  const markerDayMap = useRef(new Map<AMap.Marker, number>())
  const polylineDayMap = useRef(new Map<AMap.Polyline, number>())
  const markerByLocationIdRef = useRef(new Map<string, AMap.Marker>())

  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [mapReady, setMapReady] = useState(false)
  const [geoErrorMsg, setGeoErrorMsg] = useState<string>('')

  const amapKey = useItineraryStore((state) => state.amapKey)
  const amapSecurityCode = useItineraryStore((state) => state.amapSecurityCode)
  const confirmedLocations = useItineraryStore((state) => state.confirmedLocations)
  const selectedDay = useItineraryStore((state) => state.selectedDay)
  const focusedLocationId = useItineraryStore((state) => state.focusedLocationId)

  const confirmedLocationsRef = useRef(confirmedLocations)
  confirmedLocationsRef.current = confirmedLocations
  const geoErrorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const key = amapKey.trim()
    if (!container || !key) return

    const currentMarkerDayMap = markerDayMap.current
    const currentPolylineDayMap = polylineDayMap.current
    const currentMarkerByLocationId = markerByLocationIdRef.current

    let mounted = true

    initMap(container, key, amapSecurityCode.trim() || undefined)
      .then(({ AMap, map }) => {
        if (!mounted) {
          cleanupMap(map, container)
          return
        }
        AMapRef.current = AMap
        mapRef.current = map
        setMapReady(true)
      })
      .catch((err) => {
        if (!mounted) return
        setMapReady(false)
        setStatus('error')
        setErrorMessage(
          err instanceof Error ? err.message : '地图初始化失败，请检查高德地图 Key 和安全密钥后重试。'
        )
      })

    return () => {
      mounted = false
      const mapToCleanup = mapRef.current
      cleanupMap(mapToCleanup, container)
      mapRef.current = null
      AMapRef.current = null
      markersRef.current = []
      polylinesRef.current = []
      currentMarkerDayMap.clear()
      currentPolylineDayMap.clear()
      currentMarkerByLocationId.clear()
      setMapReady(false)
    }
  }, [amapKey, amapSecurityCode])

  useLayoutEffect(() => {
    const map = mapRef.current
    const AMap = AMapRef.current
    if (!map || !AMap) return

    if (!confirmedLocations || confirmedLocations.length === 0) {
      map.remove([...markersRef.current, ...polylinesRef.current] as any)
      markersRef.current = []
      polylinesRef.current = []
      markerDayMap.current.clear()
      polylineDayMap.current.clear()
      markerByLocationIdRef.current.clear()
      queueMicrotask(() => {
        setStatus('idle')
        setErrorMessage('')
      })
      return
    }

    let cancelled = false

    const render = async () => {
      if (cancelled) return
      setStatus('loading')
      setErrorMessage('')

      map.remove([...markersRef.current, ...polylinesRef.current] as any)
      markersRef.current = []
      polylinesRef.current = []
      markerDayMap.current.clear()
      polylineDayMap.current.clear()
      markerByLocationIdRef.current.clear()

      try {
        const dayGroups = new Map<number, typeof confirmedLocations>()
        for (const loc of confirmedLocations) {
          if (!dayGroups.has(loc.day)) dayGroups.set(loc.day, [])
          dayGroups.get(loc.day)!.push(loc)
        }
        const sortedDays = Array.from(dayGroups.keys()).sort((a, b) => a - b)

        const allMarkers: AMap.Marker[] = []
        const allPolylines: AMap.Polyline[] = []

        for (const day of sortedDays) {
          const groupLocs = dayGroups.get(day)!
          const results = await batchGeocode(AMap, groupLocs)
          if (cancelled) return

          const dayColor = getDayColor(day).hex
          const points: Array<[number, number]> = []

          results.forEach((result, index) => {
            if (!result) return
            const loc = groupLocs[index]
            const marker = new AMap.Marker({
              position: [result.lng, result.lat],
              content:
                '<div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px">' +
                '<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:' +
                dayColor +
                ';color:#fff;font-size:14px;font-weight:600;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.25)">' +
                loc.order +
                '</div></div>',
              offset: new AMap.Pixel(-22, -22),
              anchor: 'center',
              zIndex: 10,
            })
            marker.on('click', () => {
              onMarkerClick?.(loc.id)
            })
            allMarkers.push(marker)
            markerDayMap.current.set(marker, day)
            markerByLocationIdRef.current.set(loc.id, marker)
            points.push([result.lng, result.lat])
          })

          if (points.length >= 2) {
            const polylines = await planDrivingRouteForDay(AMap, map, points, dayColor)
            if (cancelled) return
            for (const polyline of polylines) {
              allPolylines.push(polyline)
              polylineDayMap.current.set(polyline, day)
            }
          }
        }

        map.add(allMarkers as any)
        markersRef.current = allMarkers
        polylinesRef.current = allPolylines

        const totalPoints = allMarkers.length
        if (totalPoints < 2) {
          if (!cancelled) {
            setStatus('error')
            setErrorMessage('路线生成失败：地点解析失败，未能获取有效坐标。请检查网络和高德地图 Key 后重试。')
          }
          return
        }

        if (allPolylines.length === 0) {
          if (!cancelled) {
            setStatus('error')
            setErrorMessage('路线生成失败：驾车路线规划失败。请检查网络和高德地图 Key 后重试。')
          }
          return
        }

        map.setFitView([...allMarkers, ...allPolylines] as any, false, [60, 60, 60, 60], 18)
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
  }, [confirmedLocations, mapReady])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((marker) => {
      const day = markerDayMap.current.get(marker)
      const isSelected = selectedDay == null || day === selectedDay
      const markerWithOpacity = marker as unknown as { setOpacity?: (opacity: number) => void }
      if (typeof markerWithOpacity.setOpacity === 'function') {
        markerWithOpacity.setOpacity(isSelected ? 1.0 : 0.45)
      }
      marker.setzIndex(isSelected ? 20 : 10)
    })

    polylinesRef.current.forEach((polyline) => {
      const day = polylineDayMap.current.get(polyline)
      const isSelected = selectedDay == null || day === selectedDay
      const isOutline =
        (polyline as unknown as Record<string, unknown>)[OUTLINE_FLAG] === true
      const isDirect =
        (polyline as unknown as Record<string, unknown>)[DIRECT_FLAG] === true
      if (isOutline) {
        polyline.setOptions({
          strokeWeight: isSelected ? (isDirect ? 11 : 9) : (isDirect ? 8 : 6),
          strokeOpacity: isSelected ? 0.9 : 0.2,
        })
      } else {
        polyline.setOptions({
          strokeWeight: isSelected ? (isDirect ? 6 : 5) : (isDirect ? 4 : 3),
          strokeOpacity: isSelected ? (isDirect ? 0.75 : 0.95) : (isDirect ? 0.25 : 0.25),
        })
      }
    })

    if (selectedDay == null) {
      map.setFitView([...markersRef.current, ...polylinesRef.current] as any, false, [60, 60, 60, 60], 18)
    } else {
      const selectedMarkers = markersRef.current.filter((m) => markerDayMap.current.get(m) === selectedDay)
      const selectedPolylines = polylinesRef.current.filter((p) => polylineDayMap.current.get(p) === selectedDay)
      map.setFitView([...selectedMarkers, ...selectedPolylines] as any, false, [60, 60, 60, 60], 18)
    }
  }, [selectedDay])

  useEffect(() => {
    onStatusChange?.(status)
  }, [status, onStatusChange])

  useEffect(() => {
    const map = mapRef.current
    const AMap = AMapRef.current
    if (!map || !AMap || !focusedLocationId) return

    const marker = markerByLocationIdRef.current.get(focusedLocationId)
    if (marker) {
      const position = marker.getPosition()
      if (position) {
        map.setCenter(position)
      }
      return
    }

    const location = confirmedLocationsRef.current?.find(
      (l) => l.id === focusedLocationId
    )
    if (!location) return

    let cancelled = false
    const geocoder = new (AMap as unknown as { Geocoder: new (opts: { city: string }) => AMap.Geocoder }).Geocoder({ city: '全国' })
    geocoder.getLocation(
      `${location.region}${location.name}`,
      (status: string, result: any) => {
        if (cancelled) return
        if (
          status === 'complete' &&
          result?.geocodes != null &&
          result.geocodes.length > 0 &&
          result.geocodes[0].location
        ) {
          const pos = result.geocodes[0].location
          map.setCenter([pos.lng, pos.lat])
        } else {
          setGeoErrorMsg(`「${location.name}」坐标解析失败，无法定位`)
          if (geoErrorTimerRef.current) clearTimeout(geoErrorTimerRef.current)
          geoErrorTimerRef.current = setTimeout(() => setGeoErrorMsg(''), 2500)
        }
      }
    )

    return () => {
      cancelled = true
    }
  }, [focusedLocationId])

  const showSegmentWarning = (confirmedLocations?.length ?? 0) > 18

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="relative h-full w-full" />
      {(!confirmedLocations || confirmedLocations.length === 0) && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/30 backdrop-blur-[2px]">
          <MapIcon className="h-12 w-12 text-gray-400" />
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
        <div className="absolute left-4 right-4 top-4 z-10 rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm">
          {(() => {
            const friendly = classifyMapError(errorMessage)
            return (
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-red-700">{friendly.title}</p>
                  <p className="mt-1 text-sm text-red-600">{friendly.message}</p>
                  {friendly.action && (
                    <p className="mt-2 text-sm text-red-500">{friendly.action}</p>
                  )}
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {status !== 'error' && showSegmentWarning && (
        <div className="absolute right-4 top-4 z-10 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs text-blue-600">
          地点较多，路线已自动分段规划
        </div>
      )}

      {geoErrorMsg && (
        <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2 rounded-full border border-amber-200 bg-amber-50 px-4 py-1.5 text-sm text-amber-700 shadow-sm">
          {geoErrorMsg}
        </div>
      )}
    </div>
  )
})
MapView.displayName = 'MapView'
