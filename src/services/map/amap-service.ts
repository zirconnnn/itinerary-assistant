import AMapLoader from '@amap/amap-jsapi-loader'
import type { ExtractedLocation } from '../../types'

export async function initMap(
  container: HTMLDivElement,
  key: string,
  securityCode?: string
): Promise<{ AMap: typeof AMap; map: AMap.Map }> {
  if (securityCode) {
    ;(window as any)._AMapSecurityConfig = {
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
  })

  return { AMap, map }
}

export function cleanupMap(
  map: AMap.Map | null,
  container: HTMLDivElement | null
): void {
  if (map) {
    map.clearMap()
    map.clearEvents()
    map.destroy()
  }
  if (container) {
    container.innerHTML = ''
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
        geocoder.getLocation(address, (status, result) => {
          if (
            status === 'complete' &&
            result != null &&
            result.geocodes != null &&
            result.geocodes.length > 0
          ) {
            const location = result.geocodes[0].location
            resolve({ lng: location.lng, lat: location.lat })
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
