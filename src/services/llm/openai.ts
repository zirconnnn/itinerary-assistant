import OpenAI from 'openai'
import type { ExtractedLocation } from '../../types'
import type { LlmDriver } from './types'
import { buildExtractionPrompt, extractionSchema } from './prompt'

export const openaiDriver: LlmDriver = {
  async extractLocations(text: string, apiKey: string): Promise<ExtractedLocation[]> {
    const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true })
    const completion = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: '你是一个中文地理信息抽取专家。' },
        { role: 'user', content: buildExtractionPrompt(text) },
      ],
      temperature: 0,
      response_format: {
        type: 'json_schema',
        json_schema: extractionSchema,
      },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('Invalid OpenAI response: missing content')
    }

    const parsed = JSON.parse(content)
    if (!Array.isArray(parsed.locations)) {
      throw new Error('Invalid OpenAI response: missing locations array')
    }

    return parsed.locations
      .map((loc: unknown) => loc as ExtractedLocation)
      .sort((a: ExtractedLocation, b: ExtractedLocation) => a.order - b.order)
  },
}
