import Anthropic from '@anthropic-ai/sdk'
import type { RawExtractedLocation } from '../../types'
import type { LlmDriver } from './types'
import { buildExtractionPrompt, extractionSchema } from './prompt'

export const anthropicDriver: LlmDriver = {
  async extractLocations(text: string, apiKey: string): Promise<RawExtractedLocation[]> {
    const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
    const response = await client.beta.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [{ role: 'user', content: buildExtractionPrompt(text) }],
      output_config: {
        format: {
          type: 'json_schema',
          schema: extractionSchema,
        },
      },
    })

    const block = response.content[0]
    if (block.type !== 'text') {
      throw new Error('Unexpected Anthropic response block type')
    }

    const parsed = JSON.parse(block.text)
    if (!Array.isArray(parsed.locations)) {
      throw new Error('Invalid Anthropic response: missing locations array')
    }

    return parsed.locations
      .map((loc: unknown) => loc as RawExtractedLocation)
      .sort((a: RawExtractedLocation, b: RawExtractedLocation) => a.order - b.order)
  },
}
