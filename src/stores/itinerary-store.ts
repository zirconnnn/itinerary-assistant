import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ExtractedLocation, LlmProvider } from '../types'

export interface ItineraryActions {
  setSourceText: (text: string) => void
  setExtracting: () => void
  setExtractionSuccess: (locations: ExtractedLocation[]) => void
  setExtractionError: (error: string) => void
  setSelectedProvider: (provider: LlmProvider) => void
  resetExtraction: () => void
  updateLocationName: (id: string, name: string) => void
  deleteLocation: (id: string) => void
  updateLocationOrderAfterDrag: (locations: ExtractedLocation[]) => void
  setSelectedDay: (day: number | null) => void
  confirmLocations: () => void
  setAmapKey: (key: string) => void
  setAmapSecurityCode: (code: string) => void
  setApiKey: (key: string) => void
  setFocusedLocationId: (id: string | null) => void
}

interface State extends ItineraryActions {
  sourceText: string
  extractionStatus: 'idle' | 'extracting' | 'success' | 'error'
  extractedLocations: ExtractedLocation[] | null
  extractionError: string | null
  selectedProvider: LlmProvider
  confirmationStatus: 'idle' | 'confirmed'
  confirmedLocations: ExtractedLocation[] | null
  amapKey: string
  amapSecurityCode: string
  apiKey: string
  selectedDay: number | null
  activeHistoryId: string | null
  focusedLocationId: string | null
}

export const useItineraryStore = create<State>()(
  persist(
    (set) => ({
      sourceText: '',
      extractionStatus: 'idle',
      extractedLocations: null,
      extractionError: null,
      selectedProvider: 'openai',
      confirmationStatus: 'idle',
      confirmedLocations: null,
      amapKey: '',
      amapSecurityCode: '',
      apiKey: '',
      selectedDay: null,
      activeHistoryId: null,
      focusedLocationId: null,

      setSourceText: (text: string) => set({ sourceText: text }),

      setExtracting: () =>
        set({ extractionStatus: 'extracting', extractionError: null }),

      setExtractionSuccess: (locations: ExtractedLocation[]) =>
        set({
          extractionStatus: 'success',
          extractedLocations: locations,
          activeHistoryId: null,
        }),

      setExtractionError: (error: string) =>
        set({ extractionStatus: 'error', extractionError: error }),

      setSelectedProvider: (provider: LlmProvider) =>
        set({ selectedProvider: provider }),

      resetExtraction: () =>
        set({
          extractionStatus: 'idle',
          extractedLocations: null,
          extractionError: null,
          confirmationStatus: 'idle',
          confirmedLocations: null,
          selectedDay: null,
          activeHistoryId: null,
          focusedLocationId: null,
        }),

      updateLocationName: (id: string, name: string) =>
        set((state) => {
          if (!state.extractedLocations) return state
          const next = state.extractedLocations.map((loc) =>
            loc.id === id ? { ...loc, name } : loc
          )
          return { extractedLocations: next }
        }),

      deleteLocation: (id: string) =>
        set((state) => {
          if (!state.extractedLocations) return state
          const next = state.extractedLocations
            .filter((loc) => loc.id !== id)
            .map((loc, i) => ({ ...loc, order: i + 1 }))
          return { extractedLocations: next }
        }),

      updateLocationOrderAfterDrag: (locations: ExtractedLocation[]) =>
        set({
          extractedLocations: locations.map((loc, i) => ({ ...loc, order: i + 1 })),
        }),

      setSelectedDay: (day: number | null) => set({ selectedDay: day }),

      confirmLocations: () =>
        set((state) => ({
          confirmationStatus: 'confirmed',
          confirmedLocations: state.extractedLocations,
        })),

      setAmapKey: (key: string) => set({ amapKey: key }),

      setAmapSecurityCode: (code: string) => set({ amapSecurityCode: code }),

      setApiKey: (key: string) => set({ apiKey: key }),

      setFocusedLocationId: (id: string | null) => set({ focusedLocationId: id }),
    }),
    {
      name: 'itinerary-storage',
      skipHydration: true,
      partialize: (state) => ({
        sourceText: state.sourceText,
        extractedLocations: state.extractedLocations,
        selectedProvider: state.selectedProvider,
        amapKey: state.amapKey,
        amapSecurityCode: state.amapSecurityCode,
        apiKey: state.apiKey,
        confirmationStatus: state.confirmationStatus,
        confirmedLocations: state.confirmedLocations,
        selectedDay: state.selectedDay,
        activeHistoryId: state.activeHistoryId,
        focusedLocationId: state.focusedLocationId,
      }),
    }
  )
)
