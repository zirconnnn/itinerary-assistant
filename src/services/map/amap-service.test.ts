import { describe, it, expect, vi } from 'vitest'
import { batchGeocode } from './amap-service'

describe('batchGeocode', () => {
  it('returns coordinates for successful geocoding and null for failures', async () => {
    const mockGeocoder = {
      getLocation: vi.fn(),
    }

    const MockAMap = {
      Geocoder: vi.fn(function () {
        return mockGeocoder
      }),
    } as unknown as typeof AMap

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
    } as unknown as typeof AMap

    const results = await batchGeocode(MockAMap, [])
    expect(results).toEqual([])
    expect(MockAMap.Geocoder).toHaveBeenCalledWith({ city: '全国' })
  })
})
