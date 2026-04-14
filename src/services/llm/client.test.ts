import { describe, it, expect, vi } from 'vitest'
import { llmDrivers, extractLocations } from './client'
import { extractionSchema, buildExtractionPrompt } from './prompt'
import { openaiDriver } from './openai'

describe('LLM client', () => {
  it('llmDrivers has all 5 provider keys', () => {
    expect(Object.keys(llmDrivers).sort()).toEqual([
      'anthropic',
      'minimax',
      'moonshot',
      'openai',
      'zhipu',
    ])
  })

  it('extractionSchema requires name, order, day, region', () => {
    const required = extractionSchema.schema.properties.locations.items.required
    expect(required).toContain('name')
    expect(required).toContain('order')
    expect(required).toContain('day')
    expect(required).toContain('region')
  })

  it('buildExtractionPrompt includes input text and JSON instruction', () => {
    const prompt = buildExtractionPrompt('大理古城')
    expect(prompt).toContain('大理古城')
    expect(prompt).toContain('JSON')
  })

  it('extractLocations delegates to the correct driver and injects ids', async () => {
    const mockExtract = vi.fn().mockResolvedValue([
      { name: '大理古城', order: 1, day: 1, region: '云南大理' },
    ])
    vi.spyOn(openaiDriver, 'extractLocations').mockImplementation(mockExtract)

    const result = await extractLocations('大理古城', 'openai', 'sk-test')

    expect(mockExtract).toHaveBeenCalledWith('大理古城', 'sk-test')
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ name: '大理古城', order: 1, day: 1, region: '云南大理' })
    expect(typeof result[0].id).toBe('string')

    vi.restoreAllMocks()
  })

  it('extractLocations throws for unsupported provider', async () => {
    await expect(
      // @ts-expect-error testing unsupported provider
      extractLocations('text', 'unknown', 'key')
    ).rejects.toThrow('Unsupported provider')
  })

  it('post-processes adjacent similar locations by keeping the first', async () => {
    const mockExtract = vi.fn().mockResolvedValue([
      { name: '篁岭', order: 1, day: 1, region: '江西婺源' },
      { name: '篁岭山下', order: 2, day: 1, region: '江西婺源' },
      { name: '江岭', order: 3, day: 1, region: '江西婺源' },
    ])
    vi.spyOn(openaiDriver, 'extractLocations').mockImplementation(mockExtract)

    const result = await extractLocations('text', 'openai', 'sk-test')
    expect(result.map((r) => r.name)).toEqual(['篁岭', '江岭'])
    expect(result[0].order).toBe(1)
    expect(result[1].order).toBe(2)

    vi.restoreAllMocks()
  })

  it('post-processes day 2 to start with day 1 last location', async () => {
    const mockExtract = vi.fn().mockResolvedValue([
      { name: '大理古城', order: 1, day: 1, region: '云南大理' },
      { name: '洱海', order: 2, day: 1, region: '云南大理' },
      { name: '丽江古城', order: 1, day: 2, region: '云南丽江' },
    ])
    vi.spyOn(openaiDriver, 'extractLocations').mockImplementation(mockExtract)

    const result = await extractLocations('text', 'openai', 'sk-test')
    const day2 = result.filter((r) => r.day === 2)
    expect(day2[0].name).toBe('洱海')
    expect(day2[0].region).toBe('云南大理')
    expect(day2[1].name).toBe('丽江古城')
    expect(day2.map((r) => r.order)).toEqual([1, 2])

    vi.restoreAllMocks()
  })

  it('supplements missing stay locations from raw text', async () => {
    const mockExtract = vi.fn().mockResolvedValue([
      { name: '篁岭', order: 1, day: 1, region: '江西婺源' },
    ])
    vi.spyOn(openaiDriver, 'extractLocations').mockImplementation(mockExtract)

    const text = `Day1 南京→婺源→篁岭（夜景）
• 住：篁岭山下/婺源县城

Day2 卧龙谷→婺女洲（夜景）
• 住：婺源县城`
    const result = await extractLocations(text, 'openai', 'sk-test')
    const day1 = result.filter((r) => r.day === 1)
    expect(day1.some((r) => r.name === '篁岭山下')).toBe(true)
    const day2 = result.filter((r) => r.day === 2)
    expect(day2.some((r) => r.name === '婺源县城')).toBe(true)
    vi.restoreAllMocks()
  })
})
