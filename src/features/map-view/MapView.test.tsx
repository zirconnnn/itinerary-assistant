/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { MapView } from './MapView'

const mockMarkers: any[] = []
const mockPolylines: any[] = []

const mockMap = {
  add: vi.fn((items: any | any[]) => {
    const arr = Array.isArray(items) ? items : [items]
    arr.forEach((item: any) => {
      if (item.__type === 'marker') mockMarkers.push(item)
      if (item.__type === 'polyline') mockPolylines.push(item)
    })
  }),
  remove: vi.fn((items: any | any[]) => {
    const arr = Array.isArray(items) ? items : [items]
    arr.forEach((item: any) => {
      if (item.__type === 'marker') {
        const idx = mockMarkers.indexOf(item)
        if (idx > -1) mockMarkers.splice(idx, 1)
      }
      if (item.__type === 'polyline') {
        const idx = mockPolylines.indexOf(item)
        if (idx > -1) mockPolylines.splice(idx, 1)
      }
    })
  }),
  clearMap: vi.fn(() => {
    mockMarkers.length = 0
    mockPolylines.length = 0
  }),
  clearEvents: vi.fn(),
  destroy: vi.fn(),
  setFitView: vi.fn(),
}

function createMockMarker(options: any) {
  const m: Record<string, unknown> = {
    __type: 'marker',
    options,
    setOpacity: vi.fn((v: number) => { m.opacity = v }),
    setzIndex: vi.fn((v: number) => { m.zIndex = v }),
    on: vi.fn(),
    opacity: 1,
    zIndex: 10,
  }
  return m
}

function createMockPolyline(path: any, options: any) {
  const p: Record<string, unknown> & { options: Record<string, unknown> } = {
    __type: 'polyline',
    path,
    options: options as Record<string, unknown>,
    setOptions: vi.fn((opts: any) => { Object.assign(p.options, opts) }),
  }
  return p
}

const MockAMap = {
  Marker: vi.fn(function (_opts: any) { return createMockMarker(_opts) }),
  Polyline: vi.fn(function (_path: any, _opts: any) { return createMockPolyline(_path, _opts) }),
  Pixel: vi.fn(function () {}),
  Driving: vi.fn(function () {
    return {
      search: vi.fn(
        (_start: any, _end: any, _opts: any, callback: (status: string, result: any) => void) => {
          callback('complete', {
            routes: [
              {
                steps: [{ path: '116.4,39.9;116.5,39.95' }],
              },
            ],
          })
        }
      ),
    }
  }),
  DrivingPolicy: { LEAST_TIME: 0 },
  Geocoder: vi.fn(function () {
    return {
      getLocation: vi.fn((_address: string, callback: (status: string, result: any) => void) => {
        callback('complete', {
          geocodes: [{ location: { lng: 116.4, lat: 39.9 } }],
        })
      }),
    }
  }),
}

vi.mock('../../services/map/amap-service', () => {
  const mockBatchGeocode = vi.fn(() =>
    Promise.resolve([
      { id: '1', lng: 116.4, lat: 39.9 },
      { id: '2', lng: 116.5, lat: 39.95 },
    ])
  )
  const mockPlanDrivingRouteForDay = vi.fn((_AMap: any, map: any, _points: any, color: string) => {
    const pl: Record<string, unknown> & { options: Record<string, unknown> } = {
      __type: 'polyline',
      path: _points,
      options: {
        strokeColor: color,
        strokeWeight: 5,
        strokeOpacity: 0.9,
        lineJoin: 'round',
        lineCap: 'round',
      } as Record<string, unknown>,
      setOptions: vi.fn((opts: any) => { Object.assign(pl.options, opts) }),
    }
    map.add(pl)
    return Promise.resolve([pl])
  })
  return {
    initMap: vi.fn(() => Promise.resolve({ AMap: MockAMap, map: mockMap })),
    cleanupMap: vi.fn(),
    batchGeocode: mockBatchGeocode,
    planDrivingRouteForDay: mockPlanDrivingRouteForDay,
    OUTLINE_FLAG: '__ia_outline__',
    DIRECT_FLAG: '__ia_direct__',
  }
})

const mockStoreState: any = {
  amapKey: 'test-key',
  amapSecurityCode: '',
  confirmedLocations: [
    { id: '1', name: '天安门', order: 1, day: 1, region: '北京' },
    { id: '2', name: '颐和园', order: 2, day: 1, region: '北京' },
    { id: '3', name: '故宫', order: 3, day: 2, region: '北京' },
    { id: '4', name: '天坛', order: 4, day: 2, region: '北京' },
  ],
  selectedDay: null as number | null,
}

vi.mock('../../stores/itinerary-store', () => ({
  useItineraryStore: vi.fn((selector: any) => selector(mockStoreState)),
}))

describe('MapView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockMarkers.length = 0
    mockPolylines.length = 0
    mockMap.clearMap()
    mockStoreState.selectedDay = null
  })

  it('renders a map container div', () => {
    const { container } = render(<MapView />)
    const mapDiv = container.querySelector('.w-full.h-full')
    expect(mapDiv).toBeTruthy()
    expect(mapDiv?.tagName).toBe('DIV')
  })

  it('creates markers with per-day badge colors', async () => {
    render(<MapView />)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50))
    })
    expect(mockMarkers.length).toBe(4)
    const day1 = mockMarkers.find((m) => m.options.content.includes('>1<'))
    const day2 = mockMarkers.find((m) => m.options.content.includes('>3<'))
    expect(day1?.options.content).toContain('background:#2563EB')
    expect(day2?.options.content).toContain('background:#10B981')
  })

  it('creates separate polylines per day', async () => {
    render(<MapView />)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50))
    })
    expect(mockPolylines.length).toBe(2)
    const colors = mockPolylines.map((p) => p.options.strokeColor).sort()
    expect(colors).toEqual(['#10B981', '#2563EB'])
  })

  it('de-emphasizes other days when selectedDay is set', async () => {
    const { rerender } = render(<MapView />)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50))
    })
    mockStoreState.selectedDay = 2
    rerender(<MapView />)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50))
    })
    const day2Poly = mockPolylines.find((p) => p.options.strokeColor === '#10B981')
    const day1Poly = mockPolylines.find((p) => p.options.strokeColor === '#2563EB')
    expect(day2Poly?.options.strokeWeight).toBe(5)
    expect(day2Poly?.options.strokeOpacity).toBe(0.95)
    expect(day1Poly?.options.strokeWeight).toBe(3)
    expect(day1Poly?.options.strokeOpacity).toBe(0.25)
  })

  it('creates markers with 44px container and 28px visible circle', async () => {
    render(<MapView />)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50))
    })
    expect(mockMarkers.length).toBe(4)
    expect(mockMarkers[0].options.content).toContain('width:44px')
    expect(mockMarkers[0].options.content).toContain('height:44px')
    expect(mockMarkers[0].options.content).toContain('width:28px')
    expect(mockMarkers[0].options.content).toContain('height:28px')
    expect(MockAMap.Pixel).toHaveBeenCalledWith(-22, -22)
  })
})
