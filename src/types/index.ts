export interface ExtractedLocation {
  name: string
  order: number
  day: number
  region: string
}

export type ExtractionStatus = 'idle' | 'extracting' | 'success' | 'error'

export type LlmProvider = 'openai' | 'anthropic' | 'moonshot' | 'minimax' | 'zhipu'

export interface ItineraryState {
  sourceText: string
  extractionStatus: ExtractionStatus
  extractedLocations: ExtractedLocation[] | null
  extractionError: string | null
  selectedProvider: LlmProvider
}
