import { create } from 'zustand'
import type { ExtractedLocation, LlmProvider } from '../types'

export interface ItineraryActions {
  setSourceText: (text: string) => void
  setExtracting: () => void
  setExtractionSuccess: (locations: ExtractedLocation[]) => void
  setExtractionError: (error: string) => void
  setSelectedProvider: (provider: LlmProvider) => void
  resetExtraction: () => void
}

interface State extends ItineraryActions {
  sourceText: string
  extractionStatus: 'idle' | 'extracting' | 'success' | 'error'
  extractedLocations: ExtractedLocation[] | null
  extractionError: string | null
  selectedProvider: LlmProvider
}

export const useItineraryStore = create<State>((set) => ({
  sourceText: '',
  extractionStatus: 'idle',
  extractedLocations: null,
  extractionError: null,
  selectedProvider: 'openai',

  setSourceText: (text: string) => set({ sourceText: text }),

  setExtracting: () =>
    set({ extractionStatus: 'extracting', extractionError: null }),

  setExtractionSuccess: (locations: ExtractedLocation[]) =>
    set({ extractionStatus: 'success', extractedLocations: locations }),

  setExtractionError: (error: string) =>
    set({ extractionStatus: 'error', extractionError: error }),

  setSelectedProvider: (provider: LlmProvider) =>
    set({ selectedProvider: provider }),

  resetExtraction: () =>
    set({
      extractionStatus: 'idle',
      extractedLocations: null,
      extractionError: null,
    }),
}))
