import { anthropicDriver } from './anthropic'
import { openaiDriver } from './openai'
import { moonshotDriver } from './moonshot'
import { minimaxDriver } from './minimax'
import { zhipuDriver } from './zhipu'
import type { LlmProvider } from '../../types'

export const llmDrivers = {
  anthropic: anthropicDriver,
  openai: openaiDriver,
  moonshot: moonshotDriver,
  minimax: minimaxDriver,
  zhipu: zhipuDriver,
}

export async function extractLocations(text: string, provider: LlmProvider, apiKey: string) {
  const driver = llmDrivers[provider]
  if (!driver) throw new Error(`Unsupported provider: ${provider}`)
  return driver.extractLocations(text, apiKey)
}
