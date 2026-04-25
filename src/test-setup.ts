import { vi } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Mock @amap/amap-jsapi-loader before any test imports it
// The real module references `window` at load time, which crashes in jsdom
vi.mock('@amap/amap-jsapi-loader', () => ({
  default: vi.fn(() =>
    Promise.resolve({
      Map: vi.fn(() => ({
        add: vi.fn(),
        remove: vi.fn(),
        clearMap: vi.fn(),
        clearEvents: vi.fn(),
        destroy: vi.fn(),
        setFitView: vi.fn(),
        setCenter: vi.fn(),
      })),
      Marker: vi.fn(() => ({
        on: vi.fn(),
        setOpacity: vi.fn(),
        setzIndex: vi.fn(),
        getPosition: vi.fn(() => ({ lng: 116.4, lat: 39.9 })),
      })),
      Polyline: vi.fn(() => ({
        setOptions: vi.fn(),
      })),
      Pixel: vi.fn(),
      Driving: vi.fn(() => ({
        search: vi.fn((_s, _e, _o, cb) =>
          cb('complete', { routes: [{ steps: [{ path: '116.4,39.9;116.5,39.95' }] }] })
        ),
      })),
      DrivingPolicy: { LEAST_TIME: 0 },
      Geocoder: vi.fn(() => ({
        getLocation: vi.fn((_addr, cb) =>
          cb('complete', { geocodes: [{ location: { lng: 116.4, lat: 39.9 } }] })
        ),
      })),
    })
  ),
}))
