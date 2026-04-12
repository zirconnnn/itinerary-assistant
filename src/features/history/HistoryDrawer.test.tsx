import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HistoryDrawer } from './HistoryDrawer'
import { useHistoryStore } from '../../stores/history-store'
import { useItineraryStore } from '../../stores/itinerary-store'

describe('HistoryDrawer', () => {
  beforeEach(() => {
    useHistoryStore.setState({ history: [] })
    useItineraryStore.setState({
      sourceText: '',
      extractedLocations: null,
      confirmationStatus: 'idle',
      confirmedLocations: null,
      selectedDay: null,
    })
    vi.stubGlobal('confirm', () => true)
  })

  it('shows empty state when no history', () => {
    const onClose = vi.fn()
    render(<HistoryDrawer isOpen={true} onClose={onClose} />)
    expect(screen.getByText('暂无历史记录')).toBeInTheDocument()
    expect(screen.getByText('保存过的路线会出现在这里，方便下次查看和编辑。')).toBeInTheDocument()
  })

  it('shows close button', () => {
    const onClose = vi.fn()
    render(<HistoryDrawer isOpen={true} onClose={onClose} />)
    const closeBtn = screen.getByLabelText('关闭')
    fireEvent.click(closeBtn)
    expect(onClose).toHaveBeenCalled()
  })

  it('renders history items when history exists', () => {
    useHistoryStore.getState().addHistoryEntry({
      sourceText: 'Test Trip',
      extractedLocations: [{ id: '1', name: 'A', order: 1, day: 1, region: 'R' }],
      selectedDay: 1,
    })
    const onClose = vi.fn()
    render(<HistoryDrawer isOpen={true} onClose={onClose} />)
    expect(screen.getByText('Test Trip')).toBeInTheDocument()
    expect(screen.getByText(/1 个地点/)).toBeInTheDocument()
  })

  it('clicking history item loads entry and closes drawer', () => {
    useHistoryStore.getState().addHistoryEntry({
      sourceText: 'Test Trip',
      extractedLocations: [{ id: '1', name: 'A', order: 1, day: 1, region: 'R' }],
      selectedDay: 1,
    })
    const onClose = vi.fn()
    render(<HistoryDrawer isOpen={true} onClose={onClose} />)
    const title = screen.getByText('Test Trip')
    fireEvent.click(title)
    expect(onClose).toHaveBeenCalled()
    expect(useItineraryStore.getState().sourceText).toBe('Test Trip')
  })
})
