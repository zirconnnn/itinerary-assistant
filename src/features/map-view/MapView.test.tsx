import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MapView } from './MapView'

vi.mock('../../services/map/amap-service', () => ({
  initMap: vi.fn(() =>
    Promise.resolve({
      AMap: {
        Marker: vi.fn(() => ({
          setMap: vi.fn(),
        })),
        Pixel: vi.fn(),
      },
      map: {
        add: vi.fn(),
        remove: vi.fn(),
        clearMap: vi.fn(),
        clearEvents: vi.fn(),
        destroy: vi.fn(),
      },
    })
  ),
  cleanupMap: vi.fn(),
  batchGeocode: vi.fn(() => Promise.resolve([{ id: '1', lng: 116.4, lat: 39.9 }])),
}))

vi.mock('../../stores/itinerary-store', () => ({
  useItineraryStore: vi.fn((selector: any) =>
    selector({
      amapKey: 'test-key',
      confirmedLocations: [{ id: '1', name: 'Test', order: 1, day: 1, region: '北京' }],
    })
  ),
}))

describe('MapView', () => {
  it('renders a map container div', () => {
    const { container } = render(<MapView />)
    const mapDiv = container.querySelector('.w-full.h-full')
    expect(mapDiv).toBeTruthy()
    expect(mapDiv?.tagName).toBe('DIV')
  })
})
