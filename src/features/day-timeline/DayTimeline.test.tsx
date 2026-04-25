/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DayTimeline } from './DayTimeline'

const mockSetSelectedDay = vi.fn()

vi.mock('../../stores/itinerary-store', () => ({
  useItineraryStore: vi.fn(),
}))

import { useItineraryStore } from '../../stores/itinerary-store'

function renderWithStore(
  extractedLocations: { id: string; name: string; order: number; day: number; region: string }[] | null,
  selectedDay: number | null
) {
  ;(useItineraryStore as any).mockImplementation((selector: any) =>
    selector({
      extractedLocations,
      selectedDay,
      setSelectedDay: mockSetSelectedDay,
    })
  )
  return render(<DayTimeline />)
}

describe('DayTimeline', () => {
  beforeEach(() => {
    mockSetSelectedDay.mockClear()
  })

  it('renders nothing when extractedLocations is null', () => {
    const { container } = renderWithStore(null, null)
    expect(container.firstChild).toBeNull()
  })

  it('renders nothing when extractedLocations is empty', () => {
    const { container } = renderWithStore([], null)
    expect(container.firstChild).toBeNull()
  })

  it('renders "全部" and unique day tabs', () => {
    renderWithStore(
      [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 2, region: '云南大理' },
        { id: 'loc-3', name: '苍山', order: 3, day: 2, region: '云南大理' },
      ],
      null
    )
    expect(screen.getByRole('button', { name: '全部' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /第1天/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /第2天/ })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /第3天/ })).toBeNull()
  })

  it('clicking "全部" calls setSelectedDay(null)', () => {
    renderWithStore(
      [{ id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' }],
      1
    )
    fireEvent.click(screen.getByRole('button', { name: '全部' }))
    expect(mockSetSelectedDay).toHaveBeenCalledWith(null)
  })

  it('clicking a day tab calls setSelectedDay with that day', () => {
    renderWithStore(
      [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 2, region: '云南大理' },
      ],
      null
    )
    fireEvent.click(screen.getByRole('button', { name: /第2天/ }))
    expect(mockSetSelectedDay).toHaveBeenCalledWith(2)
  })

  it('renders day tabs with min-h-[44px]', () => {
    renderWithStore(
      [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
      ],
      null
    )
    const dayTab = screen.getByRole('button', { name: /第1天/ })
    expect(dayTab.className).toContain('min-h-[44px]')
  })

  it('renders 全部 tab with min-h-[44px]', () => {
    renderWithStore(
      [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
      ],
      null
    )
    const allTab = screen.getByRole('button', { name: '全部' })
    expect(allTab.className).toContain('min-h-[44px]')
  })
})
