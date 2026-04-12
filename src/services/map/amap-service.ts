import AMapLoader from '@amap/amap-jsapi-loader'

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
