/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ExtractedLocation } from '../../types'

const mockUpdateName = vi.fn()
const mockDelete = vi.fn()
const mockUpdateAfterDrag = vi.fn()
const mockReassignDay = vi.fn()

vi.mock('../../stores/itinerary-store', () => ({
  useItineraryStore: vi.fn((selector: any) =>
    selector({
      extractedLocations: [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
        { id: 'loc-3', name: '丽江古城', order: 3, day: 2, region: '云南丽江' },
      ] satisfies ExtractedLocation[],
      updateLocationName: mockUpdateName,
      deleteLocation: mockDelete,
      updateLocationOrderAfterDrag: mockUpdateAfterDrag,
      reassignLocationDay: mockReassignDay,
    })
  ),
}))

import { LocationCardList } from './LocationCardList'

describe('LocationCardList', () => {
  beforeAll(() => {
    global.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  })

  afterAll(() => {
    vi.clearAllMocks()
  })

  it('renders day dividers between different day groups', () => {
    render(<LocationCardList />)
    expect(screen.getByText('第1天')).toBeTruthy()
    expect(screen.getByText('第2天')).toBeTruthy()
  })

  it('renders colored dots in day dividers', () => {
    render(<LocationCardList />)
    const day1Divider = screen.getByText('第1天').closest('li')
    const dot = day1Divider?.querySelector('span[class*="rounded-full"]') as HTMLElement | null
    expect(dot?.style.backgroundColor).toBe('rgb(37, 99, 235)')
  })

  it('renders sequence badges with day colors', () => {
    render(<LocationCardList />)
    const badge1 = screen.getByText('1')
    expect(badge1.style.backgroundColor).toBe('rgb(37, 99, 235)')
    const badge3 = screen.getByText('3')
    expect(badge3.style.backgroundColor).toBe('rgb(16, 185, 129)')
  })
})
