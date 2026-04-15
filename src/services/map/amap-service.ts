import AMapLoader from '@amap/amap-jsapi-loader'
import type { ExtractedLocation } from '../../types'

interface AMapSecurityConfig {
  securityJsCode?: string
}

interface WindowWithSecurity extends Window {
  _AMapSecurityConfig?: AMapSecurityConfig
}

export async function initMap(
  container: HTMLDivElement,
  key: string,
  securityCode?: string
): Promise<{ AMap: typeof AMap; map: AMap.Map }> {
  if (securityCode) {
    ;(window as WindowWithSecurity)._AMapSecurityConfig = {
      securityJsCode: securityCode,
    }
  }

  const AMap = await AMapLoader.load({
    key,
    version: '2.0',
    plugins: ['AMap.Geocoder', 'AMap.Driving'],
  })

  const map = new AMap.Map(container, {
    zoom: 10,
    viewMode: '2D',
    WebGLParams: {
      preserveDrawingBuffer: true,
    },
  })

  return { AMap, map }
}

export function cleanupMap(map: AMap.Map | null): void {
  if (map) {
    map.clearMap()
    map.clearEvents()
    map.destroy()
  }
}

export async function batchGeocode(
  AMap: typeof AMap,
  locations: ExtractedLocation[]
): Promise<Array<{ id: string; lng: number; lat: number } | null>> {
  const geocoder = new AMap.Geocoder({ city: '全国' })

  const results: Array<{ id: string; lng: number; lat: number } | null> = []

  for (let i = 0; i < locations.length; i++) {
    const loc = locations[i]
    const address = `${loc.region}${loc.name}`

    const coord = await new Promise<{ lng: number; lat: number } | null>(
      (resolve) => {
        const timer = setTimeout(() => resolve(null), 10000)
        geocoder.getLocation(address, (status, result) => {
          clearTimeout(timer)
          if (
            status === 'complete' &&
            result != null &&
            result.geocodes != null &&
            result.geocodes.length > 0
          ) {
            const first = result.geocodes[0]
            if (first && first.location) {
              resolve({ lng: first.location.lng, lat: first.location.lat })
            } else {
              resolve(null)
            }
          } else {
            resolve(null)
          }
        })
      }
    )

    results.push(coord ? { id: loc.id, lng: coord.lng, lat: coord.lat } : null)

    if (i < locations.length - 1) {
      await new Promise((r) => setTimeout(r, 150))
    }
  }

  return results
}

export function splitSegments(
  points: Array<[number, number]>,
  maxWaypoints = 16
): Array<{ start: [number, number]; end: [number, number]; waypoints: Array<[number, number]> }> {
  const segments: Array<{ start: [number, number]; end: [number, number]; waypoints: Array<[number, number]> }> = []
  let i = 0
  while (i < points.length - 1) {
    const j = Math.min(i + maxWaypoints + 1, points.length - 1)
    const slice = points.slice(i, j + 1)
    segments.push({
      start: slice[0],
      end: slice[slice.length - 1],
      waypoints: slice.slice(1, -1),
    })
    i = j
  }
  return segments
}

export async function planDrivingRouteForDay(
  AMap: typeof AMap,
  map: AMap.Map,
  points: Array<[number, number]>,
  color: string
): Promise<AMap.Polyline[]> {
  if (points.length < 2) {
    return []
  }

  const segments = splitSegments(points, 16)
  const driving = new AMap.Driving({
    hideMarkers: true,
    autoFitView: false,
    policy: AMap.DrivingPolicy.LEAST_TIME,
  })

  const polylines: AMap.Polyline[] = []

  for (const seg of segments) {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => resolve(), 15000)
      driving.search(
        seg.start,
        seg.end,
        { waypoints: seg.waypoints },
        (status, result) => {
          clearTimeout(timer)
          if (
            status === 'complete' &&
            result != null &&
            result.routes != null &&
            result.routes.length > 0
          ) {
            const route = result.routes[0]
            const path: Array<[number, number]> = []

            function pushPoint(p: unknown) {
              if (Array.isArray(p) && p.length >= 2) {
                const lng = Number(p[0])
                const lat = Number(p[1])
                if (!Number.isNaN(lng) && !Number.isNaN(lat)) {
                  path.push([lng, lat])
                }
              } else if (p && typeof p === 'object' && 'lng' in p && 'lat' in p) {
                const maybe = p as { lng: unknown; lat: unknown }
                if (typeof maybe.lng === 'number' && typeof maybe.lat === 'number') {
                  path.push([maybe.lng, maybe.lat])
                }
              }
            }

            function parsePathList(list: unknown) {
              if (!list) return
              if (Array.isArray(list)) {
                for (const p of list) pushPoint(p)
              } else if (typeof list === 'string') {
                const coords = list.split(';')
                for (const c of coords) {
                  const [lng, lat] = c.split(',').map(Number)
                  if (!Number.isNaN(lng) && !Number.isNaN(lat)) {
                    path.push([lng, lat])
                  }
                }
              }
            }

            if (route.steps && Array.isArray(route.steps)) {
              for (const step of route.steps) {
                if (step.path) parsePathList(step.path)
              }
            }
            if (path.length === 0 && route.path) {
              parsePathList(route.path)
            }

            if (path.length > 0) {
              const polyline = new AMap.Polyline({
                path,
                strokeColor: color,
                strokeWeight: 5,
                strokeOpacity: 0.9,
                lineJoin: 'round',
                lineCap: 'round',
              })
              map.add(polyline)
              polylines.push(polyline)
            }
          }
          resolve()
        }
      )
    })
  }

  return polylines
}

export async function planDrivingRoute(
  AMap: typeof AMap,
  map: AMap.Map,
  points: Array<[number, number]>
): Promise<AMap.Polyline[]> {
  return planDrivingRouteForDay(AMap, map, points, '#2563EB')
}
