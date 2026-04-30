import { describe, it, expect, beforeEach } from 'vitest'
import { useHistoryStore } from './history-store'
import type { ExtractedLocation } from '../types'

describe('useHistoryStore', () => {
  beforeEach(() => {
    useHistoryStore.setState({ history: [] })
  })

  it('addHistoryEntry creates an entry with id, title and createdAt', () => {
    useHistoryStore.getState().addHistoryEntry({
      sourceText: '北京三日游\nDay1 故宫',
      extractedLocations: [{ id: '1', name: '故宫', order: 1, day: 1, region: '北京' }],
      selectedDay: 1,
    })
    const history = useHistoryStore.getState().history
    expect(history).toHaveLength(1)
    expect(history[0].id).toBeDefined()
    expect(history[0].title).toBe('北京三日游')
    expect(history[0].createdAt).toBeGreaterThan(0)
    expect(history[0].selectedDay).toBe(1)
  })

  it('auto title is truncated to 15 chars with ellipsis', () => {
    useHistoryStore.getState().addHistoryEntry({
      sourceText: '这是一个非常长的标题用于测试截断功能',
      extractedLocations: [],
      selectedDay: null,
    })
    const history = useHistoryStore.getState().history
    expect(history[0].title).toBe('这是一个非常长的标题用于测试截…')
    expect(history[0].title.length).toBe(16)
  })

  it('renameHistoryEntry updates title', () => {
    useHistoryStore.getState().addHistoryEntry({
      sourceText: 'Original',
      extractedLocations: [],
      selectedDay: null,
    })
    const id = useHistoryStore.getState().history[0].id
    useHistoryStore.getState().renameHistoryEntry(id, 'Renamed')
    expect(useHistoryStore.getState().history[0].title).toBe('Renamed')
  })

  it('deleteHistoryEntry removes the entry', () => {
    useHistoryStore.getState().addHistoryEntry({
      sourceText: 'A',
      extractedLocations: [],
      selectedDay: null,
    })
    useHistoryStore.getState().addHistoryEntry({
      sourceText: 'B',
      extractedLocations: [],
      selectedDay: null,
    })
    const id = useHistoryStore.getState().history[0].id
    useHistoryStore.getState().deleteHistoryEntry(id)
    expect(useHistoryStore.getState().history).toHaveLength(1)
    expect(useHistoryStore.getState().history[0].title).toBe('A')
  })

  it('clearHistory removes all entries', () => {
    useHistoryStore.getState().addHistoryEntry({
      sourceText: 'A',
      extractedLocations: [],
      selectedDay: null,
    })
    useHistoryStore.getState().clearHistory()
    expect(useHistoryStore.getState().history).toHaveLength(0)
  })

  it('limits history to 50 entries', () => {
    for (let i = 0; i < 55; i++) {
      useHistoryStore.getState().addHistoryEntry({
        sourceText: `Entry ${i}`,
        extractedLocations: [],
        selectedDay: null,
      })
    }
    expect(useHistoryStore.getState().history).toHaveLength(50)
    expect(useHistoryStore.getState().history[0].title).toBe('Entry 54')
    expect(useHistoryStore.getState().history[49].title).toBe('Entry 5')
  })

  it('loadHistoryEntry returns object with saved selectedDay', () => {
    const entry = {
      id: 'x',
      title: 'Test',
      createdAt: 1,
      sourceText: 'src',
      extractedLocations: [{ id: '1', name: '故宫', order: 1, day: 2, region: '北京' } as ExtractedLocation],
      selectedDay: 3,
    }
    const result = useHistoryStore.getState().loadHistoryEntry(entry)
    expect(result.sourceText).toBe('src')
    expect(result.selectedDay).toBe(3)
    expect(result.confirmationStatus).toBe('confirmed')
    expect(result.confirmedLocations).toEqual(entry.extractedLocations)
  })
})
