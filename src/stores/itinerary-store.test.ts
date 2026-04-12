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
    expect(state.confirmationStatus).toBe('idle')
    expect(state.confirmedLocations).toBeNull()
    expect(state.amapKey).toBe('')
    expect(state.amapSecurityCode).toBe('')
    expect(state.selectedDay).toBeNull()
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
      { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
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
      extractedLocations: [{ id: 'loc-1', name: '洱海', order: 1, day: 1, region: '云南大理' }],
      extractionError: 'some error',
      confirmationStatus: 'confirmed',
      confirmedLocations: [{ id: 'loc-1', name: '洱海', order: 1, day: 1, region: '云南大理' }],
    })
    useItineraryStore.getState().resetExtraction()
    expect(useItineraryStore.getState().extractionStatus).toBe('idle')
    expect(useItineraryStore.getState().extractedLocations).toBeNull()
    expect(useItineraryStore.getState().extractionError).toBeNull()
    expect(useItineraryStore.getState().confirmationStatus).toBe('idle')
    expect(useItineraryStore.getState().confirmedLocations).toBeNull()
  })

  it('updateLocationName changes the name for a given id', () => {
    useItineraryStore.setState({
      extractedLocations: [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
      ],
    })
    useItineraryStore.getState().updateLocationName('loc-2', '苍山')
    const locations = useItineraryStore.getState().extractedLocations
    expect(locations).toHaveLength(2)
    expect(locations![0].name).toBe('大理古城')
    expect(locations![1].name).toBe('苍山')
    expect(locations![1].order).toBe(2)
  })

  it('deleteLocation removes the location and recalculates order', () => {
    useItineraryStore.setState({
      extractedLocations: [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
        { id: 'loc-3', name: '丽江古城', order: 3, day: 2, region: '云南丽江' },
      ],
    })
    useItineraryStore.getState().deleteLocation('loc-2')
    const locations = useItineraryStore.getState().extractedLocations
    expect(locations).toHaveLength(2)
    expect(locations![0].id).toBe('loc-1')
    expect(locations![0].order).toBe(1)
    expect(locations![1].id).toBe('loc-3')
    expect(locations![1].order).toBe(2)
  })

  it('reorderLocations updates the array and recalculates order', () => {
    useItineraryStore.setState({
      extractedLocations: [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
        { id: 'loc-3', name: '丽江古城', order: 3, day: 2, region: '云南丽江' },
      ],
    })
    const reordered = [
      { id: 'loc-3', name: '丽江古城', order: 3, day: 2, region: '云南丽江' },
      { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
      { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
    ]
    useItineraryStore.getState().reorderLocations(reordered)
    const locations = useItineraryStore.getState().extractedLocations
    expect(locations).toHaveLength(3)
    expect(locations![0].id).toBe('loc-3')
    expect(locations![0].order).toBe(1)
    expect(locations![1].id).toBe('loc-1')
    expect(locations![1].order).toBe(2)
    expect(locations![2].id).toBe('loc-2')
    expect(locations![2].order).toBe(3)
  })

  it('confirmLocations sets confirmationStatus to confirmed and copies extractedLocations', () => {
    const locs = [
      { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
    ]
    useItineraryStore.setState({ extractedLocations: locs })
    useItineraryStore.getState().confirmLocations()
    const state = useItineraryStore.getState()
    expect(state.confirmationStatus).toBe('confirmed')
    expect(state.confirmedLocations).toEqual(locs)
  })

  it('resetConfirmation returns confirmationStatus to idle and clears confirmedLocations', () => {
    const locs = [
      { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
    ]
    useItineraryStore.setState({
      extractedLocations: locs,
      confirmationStatus: 'confirmed',
      confirmedLocations: locs,
    })
    useItineraryStore.getState().resetConfirmation()
    const state = useItineraryStore.getState()
    expect(state.confirmationStatus).toBe('idle')
    expect(state.confirmedLocations).toBeNull()
    expect(state.extractedLocations).toEqual(locs)
  })

  it('setAmapKey updates amapKey', () => {
    useItineraryStore.getState().setAmapKey('test-key')
    expect(useItineraryStore.getState().amapKey).toBe('test-key')
  })

  it('setAmapSecurityCode updates amapSecurityCode', () => {
    useItineraryStore.getState().setAmapSecurityCode('test-secret')
    expect(useItineraryStore.getState().amapSecurityCode).toBe('test-secret')
  })

  it('setSelectedDay updates selectedDay', () => {
    useItineraryStore.getState().setSelectedDay(2)
    expect(useItineraryStore.getState().selectedDay).toBe(2)
    useItineraryStore.getState().setSelectedDay(null)
    expect(useItineraryStore.getState().selectedDay).toBeNull()
  })

  it('reassignLocationDay changes the day for a given id', () => {
    useItineraryStore.setState({
      extractedLocations: [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
      ],
    })
    useItineraryStore.getState().reassignLocationDay('loc-2', 3)
    const locations = useItineraryStore.getState().extractedLocations
    expect(locations).toHaveLength(2)
    expect(locations![0].day).toBe(1)
    expect(locations![1].day).toBe(3)
  })

  it('reassignLocationDay returns unchanged state when location not found', () => {
    useItineraryStore.setState({
      extractedLocations: [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
      ],
    })
    useItineraryStore.getState().reassignLocationDay('nonexistent', 2)
    const locations = useItineraryStore.getState().extractedLocations
    expect(locations).toHaveLength(1)
    expect(locations![0].day).toBe(1)
  })

  it('updateLocationOrderAfterDrag updates order from 1..N', () => {
    useItineraryStore.setState({
      extractedLocations: [
        { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
        { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
        { id: 'loc-3', name: '丽江古城', order: 3, day: 2, region: '云南丽江' },
      ],
    })
    const reordered = [
      { id: 'loc-3', name: '丽江古城', order: 3, day: 2, region: '云南丽江' },
      { id: 'loc-1', name: '大理古城', order: 1, day: 1, region: '云南大理' },
      { id: 'loc-2', name: '洱海', order: 2, day: 1, region: '云南大理' },
    ]
    useItineraryStore.getState().updateLocationOrderAfterDrag(reordered)
    const locations = useItineraryStore.getState().extractedLocations
    expect(locations).toHaveLength(3)
    expect(locations![0].id).toBe('loc-3')
    expect(locations![0].order).toBe(1)
    expect(locations![1].id).toBe('loc-1')
    expect(locations![1].order).toBe(2)
    expect(locations![2].id).toBe('loc-2')
    expect(locations![2].order).toBe(3)
  })
})
