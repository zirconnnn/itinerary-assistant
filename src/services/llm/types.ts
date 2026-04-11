import type { ExtractedLocation } from '../../types'

export interface LlmDriver {
  extractLocations(text: string, apiKey: string): Promise<ExtractedLocation[]>
}
