import { anthropicDriver } from './anthropic'
import { openaiDriver } from './openai'
import { moonshotDriver } from './moonshot'
import { minimaxDriver } from './minimax'
import { zhipuDriver } from './zhipu'
import { classifyLlmError } from './errors'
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

function extractStayLocations(text: string): { name: string; day: number; region: string }[] {
  const stays: { name: string; day: number; region: string }[] = []
  const regex = /(?:住|住宿)[：:]\s*([^\n，,、；;\r]+)/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(text)) !== null) {
    const rawName = match[1].trim().split('/')[0].trim()
    if (!rawName) continue

    const preceding = text.slice(0, match.index)
    const dayMatches = Array.from(preceding.matchAll(/(?:Day|第)\s*(\d+)(?:\s*天)?/gi))
    const day = dayMatches.length > 0 ? parseInt(dayMatches[dayMatches.length - 1][1], 10) : 1

    const prevLineMatch = preceding.match(/(?:^|\n)([^\n]+)$/)
    let region = ''
    if (prevLineMatch) {
      const line = prevLineMatch[1]
      const regionMatch = line.match(/([^→\s]+)$/)
      if (regionMatch) region = regionMatch[1].trim()
    }
    if (!region) region = rawName

    stays.push({ name: rawName, day, region })
  }
  return stays
}

function postProcessLocations(text: string, raw: RawExtractedLocation[]): RawExtractedLocation[] {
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

  const stayLocs = extractStayLocations(text)
  for (const stay of stayLocs) {
    const group = dayGroups.get(stay.day) || []
    const alreadyHas = group.some((g) => g.name === stay.name)
    if (!alreadyHas) {
      const region = group.length > 0 ? group[group.length - 1].region : stay.region
      group.push({
        name: stay.name,
        region,
        day: stay.day,
        order: group.length + 1,
      })
      dayGroups.set(stay.day, group)
    }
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
  if (!driver) {
    const err = new Error(`Unsupported provider: ${provider}`)
    ;(err as any).__friendly = classifyLlmError(err, provider)
    throw err
  }
  try {
    const raw = await driver.extractLocations(text, apiKey)
    const processed = postProcessLocations(text, raw)
    return processed.map((loc) => ({ ...loc, id: crypto.randomUUID() }))
  } catch (rawErr) {
    const err = rawErr instanceof Error ? rawErr : new Error(String(rawErr))
    ;(err as any).__friendly = classifyLlmError(err, provider)
    throw err
  }
}
