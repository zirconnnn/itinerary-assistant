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
})
