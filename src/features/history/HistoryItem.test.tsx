import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HistoryItem } from './HistoryItem'
import type { HistoryEntry } from '../../types'

const mockEntry: HistoryEntry = {
  id: '1',
  title: 'Test Trip',
  createdAt: 1710000000000,
  sourceText: 'Test Trip\nDay1',
  extractedLocations: [{ id: 'a', name: 'A', order: 1, day: 1, region: 'R' }],
  selectedDay: null,
}

describe('HistoryItem', () => {
  it('renders title and location count', () => {
    render(
      <HistoryItem
        entry={mockEntry}
        onLoad={vi.fn()}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />
    )
    expect(screen.getByText('Test Trip')).toBeInTheDocument()
    expect(screen.getByText(/1 个地点/)).toBeInTheDocument()
  })

  it('calls onLoad when title is clicked', () => {
    const onLoad = vi.fn()
    render(
      <HistoryItem
        entry={mockEntry}
        onLoad={onLoad}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />
    )
    fireEvent.click(screen.getByText('Test Trip'))
    expect(onLoad).toHaveBeenCalled()
  })

  it('enters edit mode and submits rename', () => {
    const onRename = vi.fn()
    render(
      <HistoryItem
        entry={mockEntry}
        onLoad={vi.fn()}
        onRename={onRename}
        onDelete={vi.fn()}
      />
    )
    fireEvent.click(screen.getByLabelText('重命名'))
    const input = screen.getByDisplayValue('Test Trip')
    fireEvent.change(input, { target: { value: 'Renamed Trip' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onRename).toHaveBeenCalledWith('Renamed Trip')
  })

  it('calls onDelete when delete button clicked', () => {
    const onDelete = vi.fn()
    render(
      <HistoryItem
        entry={mockEntry}
        onLoad={vi.fn()}
        onRename={vi.fn()}
        onDelete={onDelete}
      />
    )
    fireEvent.click(screen.getByLabelText('删除'))
    expect(onDelete).toHaveBeenCalled()
  })
})
