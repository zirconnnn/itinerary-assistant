import { anthropicDriver } from './anthropic'
import { openaiDriver } from './openai'
import { moonshotDriver } from './moonshot'
import { minimaxDriver } from './minimax'
import { zhipuDriver } from './zhipu'
import type { ExtractedLocation, LlmProvider, RawExtractedLocation } from '../../types'

export const llmDrivers = {
  anthropic: anthropicDriver,
  openai: openaiDriver,
  moonshot: moonshotDriver,
  minimax: minimaxDriver,
  zhipu: zhipuDriver,
}

function isSimilarAdjacent(a: string, b: string): boolean {
  const trimA = a.trim()
  const trimB = b.trim()
  if (trimA === trimB) return true
  if (trimA.length > 0 && trimB.startsWith(trimA)) return true
  if (trimB.length > 0 && trimA.startsWith(trimB)) return true
  return false
}

function postProcessLocations(raw: RawExtractedLocation[]): RawExtractedLocation[] {
  const sorted = [...raw].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day
    return a.order - b.order
  })

  const filtered: RawExtractedLocation[] = []
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && isSimilarAdjacent(sorted[i - 1].name, sorted[i].name)) {
      continue
    }
    filtered.push(sorted[i])
  }

  const dayGroups = new Map<number, RawExtractedLocation[]>()
  for (const loc of filtered) {
    if (!dayGroups.has(loc.day)) dayGroups.set(loc.day, [])
    dayGroups.get(loc.day)!.push(loc)
  }

  const days = Array.from(dayGroups.keys()).sort((a, b) => a - b)
  for (let i = 1; i < days.length; i++) {
    const prevDay = days[i - 1]
    const currDay = days[i]
    const prevLocs = dayGroups.get(prevDay)!
    const currLocs = dayGroups.get(currDay)!
    if (prevLocs.length === 0 || currLocs.length === 0) continue

    const lastPrev = prevLocs[prevLocs.length - 1]
    const firstCurr = currLocs[0]
    if (firstCurr.name !== lastPrev.name || firstCurr.region !== lastPrev.region) {
      currLocs.unshift({
        name: lastPrev.name,
        region: lastPrev.region,
        day: currDay,
        order: 0,
      })
    }
  }

  const result: RawExtractedLocation[] = []
  for (const day of days) {
    const locs = dayGroups.get(day)!
    for (let i = 0; i < locs.length; i++) {
      result.push({
        ...locs[i],
        order: i + 1,
      })
    }
  }

  return result
}

export async function extractLocations(text: string, provider: LlmProvider, apiKey: string): Promise<ExtractedLocation[]> {
  const driver = llmDrivers[provider]
  if (!driver) throw new Error(`Unsupported provider: ${provider}`)
  const raw = await driver.extractLocations(text, apiKey)
  const processed = postProcessLocations(raw)
  return processed.map((loc) => ({ ...loc, id: crypto.randomUUID() }))
}
