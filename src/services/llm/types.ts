import type { RawExtractedLocation } from '../../types'

export interface LlmDriver {
  extractLocations(text: string, apiKey: string): Promise<RawExtractedLocation[]>
}
