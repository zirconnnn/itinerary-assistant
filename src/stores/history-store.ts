import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { ExtractedLocation, HistoryEntry } from '../types'

interface HistoryState {
  history: HistoryEntry[]
  addHistoryEntry: (
    payload: {
      sourceText: string
      extractedLocations: ExtractedLocation[]
      selectedDay: number | null
    },
    replaceId?: string
  ) => void
  renameHistoryEntry: (id: string, title: string) => void
  deleteHistoryEntry: (id: string) => void
  clearHistory: () => void
  loadHistoryEntry: (entry: HistoryEntry) => {
    sourceText: string
    extractedLocations: ExtractedLocation[]
    selectedDay: number | null
    confirmationStatus: 'confirmed'
    confirmedLocations: ExtractedLocation[]
  }
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      history: [],

      addHistoryEntry: (payload, replaceId) => {
        set((state) => {
          const existing = replaceId
            ? state.history.find((h) => h.id === replaceId)
            : undefined
          const id = replaceId || crypto.randomUUID()
          const firstLine = payload.sourceText.split('\n')[0].trim()
          const defaultTitle =
            firstLine.slice(0, 15) + (firstLine.length > 15 ? '…' : '')
          const title = existing?.title ?? defaultTitle
          const entry: HistoryEntry = {
            ...payload,
            id,
            title,
            createdAt: Date.now(),
          }
          let next: HistoryEntry[]
          if (replaceId && state.history.some((h) => h.id === replaceId)) {
            next = state.history.map((h) => (h.id === replaceId ? entry : h))
          } else {
            next = [entry, ...state.history]
          }
          if (next.length > 50) {
            return { history: next.slice(0, 50) }
          }
          return { history: next }
        })
      },

      renameHistoryEntry: (id, title) =>
        set((state) => ({
          history: state.history.map((h) =>
            h.id === id ? { ...h, title } : h
          ),
        })),

      deleteHistoryEntry: (id) =>
        set((state) => ({
          history: state.history.filter((h) => h.id !== id),
        })),

      clearHistory: () => set({ history: [] }),

      loadHistoryEntry: (entry) => ({
        sourceText: entry.sourceText,
        extractedLocations: entry.extractedLocations,
        selectedDay: entry.selectedDay,
        confirmationStatus: 'confirmed',
        confirmedLocations: entry.extractedLocations,
      }),
    }),
    {
      name: 'itinerary-history',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
