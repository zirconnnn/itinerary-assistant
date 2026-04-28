/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest'
import { batchGeocode, planDrivingRouteForDay } from './amap-service'
import type { AMapNamespace } from './amap-service'

describe('batchGeocode', () => {
  it('returns coordinates for successful geocoding and null for failures', async () => {
    const mockGeocoder = {
      getLocation: vi.fn(),
    }

    const MockAMap = {
      Geocoder: vi.fn(function () {
        return mockGeocoder
      }),
    } as unknown as AMapNamespace

    mockGeocoder.getLocation
      .mockImplementationOnce((_address: string, callback: (status: string, result: any) => void) => {
        callback('complete', {
          geocodes: [{ location: { lng: 116.4, lat: 39.9 } }],
        })
      })
      .mockImplementationOnce((_address: string, callback: (status: string, result: any) => void) => {
        callback('error', {})
      })
      .mockImplementationOnce((_address: string, callback: (status: string, result: any) => void) => {
        callback('complete', {
          geocodes: [],
        })
      })

    const locations = [
      { id: 'loc-1', name: '天安门', order: 1, day: 1, region: '北京' },
      { id: 'loc-2', name: '未知地点', order: 2, day: 1, region: '虚构' },
      { id: 'loc-3', name: '故宫', order: 3, day: 1, region: '北京' },
    ]

    const results = await batchGeocode(MockAMap, locations)

    expect(results).toHaveLength(3)
    expect(results[0]).toEqual({ id: 'loc-1', lng: 116.4, lat: 39.9 })
    expect(results[1]).toBeNull()
    expect(results[2]).toBeNull()

    expect(mockGeocoder.getLocation).toHaveBeenNthCalledWith(
      1,
      '北京天安门',
      expect.any(Function)
    )
    expect(mockGeocoder.getLocation).toHaveBeenNthCalledWith(
      2,
      '虚构未知地点',
      expect.any(Function)
    )
    expect(mockGeocoder.getLocation).toHaveBeenNthCalledWith(
      3,
      '北京故宫',
      expect.any(Function)
    )
  })

  it('returns an empty array when locations is empty', async () => {
    const MockAMap = {
      Geocoder: vi.fn(function () { return {} }),
    } as unknown as AMapNamespace

    const results = await batchGeocode(MockAMap, [])
    expect(results).toEqual([])
    expect(MockAMap.Geocoder).toHaveBeenCalledWith({ city: '全国' })
  })
})

describe('planDrivingRouteForDay', () => {
  it('creates a polyline with the provided color', async () => {
    const mockMap = { add: vi.fn() } as unknown as AMap.Map

    const mockPolyline = {
      setPath: vi.fn(),
    }

    const MockAMap = {
      Driving: vi.fn(function () {
        return {
          search: vi.fn(
            (_start: any, _end: any, _opts: any, callback: (status: string, result: any) => void) => {
              callback('complete', {
                routes: [
                  {
                    steps: [
                      { path: '116.4,39.9;116.5,39.95' },
                    ],
                  },
                ],
              })
            }
          ),
        }
      }),
      Polyline: vi.fn(function (pathOrOpts: any, options?: any) {
        const opts = options !== undefined ? options : pathOrOpts
        Object.assign(mockPolyline, opts)
        return mockPolyline
      }),
      DrivingPolicy: { LEAST_TIME: 0 },
    } as unknown as AMapNamespace

    const points: Array<[number, number]> = [
      [116.4, 39.9],
      [116.5, 39.95],
    ]

    const polylines = await planDrivingRouteForDay(MockAMap, mockMap, points, '#10B981')

    expect(polylines).toHaveLength(2)
    expect(MockAMap.Polyline).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({
        strokeColor: '#ffffff',
        strokeWeight: 9,
        strokeOpacity: 0.85,
      })
    )
    expect(MockAMap.Polyline).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({
        strokeColor: '#10B981',
        strokeWeight: 5,
        strokeOpacity: 0.95,
      })
    )
  })

  it('returns empty array when points length is less than 2', async () => {
    const MockAMap = {} as unknown as AMapNamespace
    const mockMap = {} as unknown as AMap.Map
    const result = await planDrivingRouteForDay(MockAMap, mockMap, [[116.4, 39.9]], '#2563EB')
    expect(result).toEqual([])
  })
})
