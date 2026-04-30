import AMapLoader from '@amap/amap-jsapi-loader'
import type { ExtractedLocation } from '../../types'

interface AMapSecurityConfig {
  securityJsCode?: string
}

interface WindowWithSecurity extends Window {
  _AMapSecurityConfig?: AMapSecurityConfig
}

export type AMapNamespace = typeof AMap

export async function initMap(
  container: HTMLDivElement,
  key: string,
  securityCode?: string
): Promise<{ AMap: AMapNamespace; map: AMap.Map }> {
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

  // Hide AMap logo and copyright to prevent them from bleeding through UI layers
  const styleId = `amap-hide-logo-${container.id || Math.random().toString(36).slice(2)}`
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style')
    style.id = styleId
    style.textContent = `.amap-logo,.amap-copyright{opacity:0!important;pointer-events:none!important}`
    document.head.appendChild(style)
  }

  return { AMap, map }
}

export function cleanupMap(map: AMap.Map | null, _container?: HTMLDivElement | null): void {
  if (map) {
    map.clearMap()
    ;(map as unknown as { clearEvents?: (eventName?: string) => void }).clearEvents?.()
    map.destroy()
  }
}

export async function batchGeocode(
  AMap: AMapNamespace,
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

export const OUTLINE_FLAG = '__ia_outline__'

function extractPathFromRoute(route: {
  steps?: Array<{ path?: unknown }> | null
  path?: unknown
}): Array<[number, number]> {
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

  return path
}

function addRoutePolylines(
  AMap: AMapNamespace,
  map: AMap.Map,
  path: Array<[number, number]>,
  color: string
): AMap.Polyline[] {
  const outlinePolyline = new AMap.Polyline({
    path,
    strokeColor: '#ffffff',
    strokeWeight: 9,
    strokeOpacity: 0.85,
    lineJoin: 'round',
    lineCap: 'round',
  })
  const mainPolyline = new AMap.Polyline({
    path,
    strokeColor: color,
    strokeWeight: 5,
    strokeOpacity: 0.95,
    lineJoin: 'round',
    lineCap: 'round',
    showDir: true,
  })
  ;(outlinePolyline as unknown as Record<string, unknown>)[OUTLINE_FLAG] = true
  map.add(outlinePolyline as any)
  map.add(mainPolyline as any)
  return [outlinePolyline, mainPolyline]
}

async function searchSegment(
  driving: AMap.Driving,
  start: [number, number],
  end: [number, number],
  waypoints: Array<[number, number]>
): Promise<Array<[number, number]> | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 15000)
    driving.search(
      start,
      end,
      { waypoints },
      (status, result) => {
        clearTimeout(timer)
        if (
          status === 'complete' &&
          result != null &&
          result.routes != null &&
          result.routes.length > 0
        ) {
          const route = result.routes[0]
          const path = extractPathFromRoute(route)
          resolve(path.length > 0 ? path : null)
        } else {
          resolve(null)
        }
      }
    )
  })
}

export const DIRECT_FLAG = '__ia_direct__'

function addDirectLinePolylines(
  AMap: AMapNamespace,
  map: AMap.Map,
  start: [number, number],
  end: [number, number],
  color: string
): AMap.Polyline[] {
  const path = [start, end]
  const outline = new AMap.Polyline({
    path,
    strokeColor: '#ffffff',
    strokeWeight: 11,
    strokeOpacity: 0.9,
    lineJoin: 'round',
    lineCap: 'round',
  })
  const main = new AMap.Polyline({
    path,
    strokeColor: color,
    strokeWeight: 6,
    strokeOpacity: 0.75,
    lineJoin: 'round',
    lineCap: 'round',
  })
  ;(outline as unknown as Record<string, unknown>)[OUTLINE_FLAG] = true
  ;(main as unknown as Record<string, unknown>)[DIRECT_FLAG] = true
  map.add(outline as any)
  map.add(main as any)
  return [outline, main]
}

export async function planDrivingRouteForDay(
  AMap: AMapNamespace,
  map: AMap.Map,
  points: Array<[number, number]>,
  color: string
): Promise<AMap.Polyline[]> {
  if (points.length < 2) {
    return []
  }

  const driving = new AMap.Driving({
    hideMarkers: true,
    autoFitView: false,
    policy: AMap.DrivingPolicy.LEAST_TIME,
  })

  const polylines: AMap.Polyline[] = []

  for (let i = 0; i < points.length - 1; i++) {
    const path = await searchSegment(driving, points[i], points[i + 1], [])
    if (path && path.length > 0) {
      polylines.push(...addRoutePolylines(AMap, map, path, color))
    } else {
      polylines.push(...addDirectLinePolylines(AMap, map, points[i], points[i + 1], color))
    }
    if (i < points.length - 2) {
      await new Promise((r) => setTimeout(r, 150))
    }
  }

  return polylines
}

// planDrivingRoute was an orphaned export removed in v1.0 gap closure
