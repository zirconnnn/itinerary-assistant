import type { RawExtractedLocation } from '../../types'
import type { LlmDriver } from './types'
import { buildExtractionPrompt, extractionSchema } from './prompt'

const MINIMAX_BASE = 'https://api.minimaxi.chat/v1'

export const minimaxDriver: LlmDriver = {
  async extractLocations(text: string, apiKey: string): Promise<RawExtractedLocation[]> {
    const response = await fetch(`${MINIMAX_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'MiniMax-M2.7',
        messages: [
          { role: 'system', content: '你是一个中文旅游攻略地点提取专家。' },
          { role: 'user', content: buildExtractionPrompt(text) },
        ],
        temperature: 0,
        response_format: {
          type: 'json_schema',
          json_schema: extractionSchema,
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`MiniMax API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) {
      throw new Error('Invalid MiniMax response: missing content')
    }

    const parsed = JSON.parse(content)
    if (!Array.isArray(parsed.locations)) {
      throw new Error('Invalid MiniMax response: missing locations array')
    }

    return parsed.locations
      .map((loc: unknown) => loc as RawExtractedLocation)
      .sort((a: RawExtractedLocation, b: RawExtractedLocation) => a.order - b.order)
  },
}
