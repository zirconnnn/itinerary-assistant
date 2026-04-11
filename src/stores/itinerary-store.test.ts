import { describe, it, expect } from 'vitest'
import { useItineraryStore } from './itinerary-store'

describe('useItineraryStore', () => {
  it('has correct default state', () => {
    const state = useItineraryStore.getState()
    expect(state.sourceText).toBe('')
    expect(state.extractionStatus).toBe('idle')
    expect(state.extractedLocations).toBeNull()
    expect(state.extractionError).toBeNull()
    expect(state.selectedProvider).toBe('openai')
  })

  it('setSourceText updates sourceText', () => {
    useItineraryStore.getState().setSourceText('Hello world')
    expect(useItineraryStore.getState().sourceText).toBe('Hello world')
  })

  it('setExtracting changes status and clears error', () => {
    useItineraryStore.setState({ extractionError: 'Previous error' })
    useItineraryStore.getState().setExtracting()
    expect(useItineraryStore.getState().extractionStatus).toBe('extracting')
    expect(useItineraryStore.getState().extractionError).toBeNull()
  })

  it('setExtractionSuccess changes status and stores locations', () => {
    const locations = [
      { name: '大理古城', order: 1, day: 1, region: '云南大理' },
    ]
    useItineraryStore.getState().setExtractionSuccess(locations)
    expect(useItineraryStore.getState().extractionStatus).toBe('success')
    expect(useItineraryStore.getState().extractedLocations).toEqual(locations)
  })

  it('setExtractionError changes status and stores error', () => {
    useItineraryStore.getState().setExtractionError('Network failed')
    expect(useItineraryStore.getState().extractionStatus).toBe('error')
    expect(useItineraryStore.getState().extractionError).toBe('Network failed')
  })

  it('setSelectedProvider updates provider', () => {
    useItineraryStore.getState().setSelectedProvider('anthropic')
    expect(useItineraryStore.getState().selectedProvider).toBe('anthropic')
  })

  it('resetExtraction returns to idle with cleared data', () => {
    useItineraryStore.setState({
      extractionStatus: 'success',
      extractedLocations: [{ name: '洱海', order: 1, day: 1, region: '云南大理' }],
      extractionError: 'some error',
    })
    useItineraryStore.getState().resetExtraction()
    expect(useItineraryStore.getState().extractionStatus).toBe('idle')
    expect(useItineraryStore.getState().extractedLocations).toBeNull()
    expect(useItineraryStore.getState().extractionError).toBeNull()
  })
})
