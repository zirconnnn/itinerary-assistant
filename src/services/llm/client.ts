import { anthropicDriver } from './anthropic'
import { openaiDriver } from './openai'
import { moonshotDriver } from './moonshot'
import { minimaxDriver } from './minimax'
import { zhipuDriver } from './zhipu'
import type { ExtractedLocation, LlmProvider } from '../../types'

export const llmDrivers = {
  anthropic: anthropicDriver,
  openai: openaiDriver,
  moonshot: moonshotDriver,
  minimax: minimaxDriver,
  zhipu: zhipuDriver,
}

export async function extractLocations(text: string, provider: LlmProvider, apiKey: string): Promise<ExtractedLocation[]> {
  const driver = llmDrivers[provider]
  if (!driver) throw new Error(`Unsupported provider: ${provider}`)
  const raw = await driver.extractLocations(text, apiKey)
  return raw.map((loc) => ({ ...loc, id: crypto.randomUUID() }))
}
