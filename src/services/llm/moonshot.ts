import type { RawExtractedLocation } from '../../types'
import type { LlmDriver } from './types'
import { buildExtractionPrompt, extractionSchema } from './prompt'

const MOONSHOT_BASE = 'https://api.moonshot.cn/v1'

export const moonshotDriver: LlmDriver = {
  async extractLocations(text: string, apiKey: string): Promise<RawExtractedLocation[]> {
    const response = await fetch(`${MOONSHOT_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'kimi-k2-0905-preview',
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
      throw new Error(`Moonshot API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) {
      throw new Error('Invalid Moonshot response: missing content')
    }

    const parsed = JSON.parse(content)
    if (!Array.isArray(parsed.locations)) {
      throw new Error('Invalid Moonshot response: missing locations array')
    }

    return parsed.locations
      .map((loc: unknown) => loc as RawExtractedLocation)
      .sort((a: RawExtractedLocation, b: RawExtractedLocation) => a.order - b.order)
  },
}
