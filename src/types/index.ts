export interface ExtractedLocation {
  id: string
  name: string
  order: number
  day: number
  region: string
}

export type RawExtractedLocation = Omit<ExtractedLocation, 'id'>

export type ExtractionStatus = 'idle' | 'extracting' | 'success' | 'error'

export type LlmProvider = 'openai' | 'anthropic' | 'moonshot' | 'minimax' | 'zhipu'

export interface HistoryEntry {
  id: string
  title: string
  createdAt: number
  sourceText: string
  extractedLocations: ExtractedLocation[]
  selectedDay: number | null
}

export interface ItineraryState {
  sourceText: string
  extractionStatus: ExtractionStatus
  extractedLocations: ExtractedLocation[] | null
  extractionError: string | null
  selectedProvider: LlmProvider
}
