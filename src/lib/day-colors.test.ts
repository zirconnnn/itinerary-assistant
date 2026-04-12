import { describe, it, expect } from 'vitest'
import { DAY_COLORS, getDayColor } from './day-colors'

describe('day-colors', () => {
  it('DAY_COLORS has 7 curated colors', () => {
    expect(DAY_COLORS).toHaveLength(7)
  })

  it('getDayColor(1) returns blue-600', () => {
    const color = getDayColor(1)
    expect(color.tailwind).toBe('blue-600')
    expect(color.hex).toBe('#2563EB')
  })

  it('getDayColor(8) wraps to the same as getDayColor(1)', () => {
    expect(getDayColor(8)).toEqual(getDayColor(1))
  })

  it('getDayColor cycles through all 7 colors', () => {
    for (let i = 1; i <= 7; i++) {
      expect(getDayColor(i)).toBe(DAY_COLORS[i - 1])
    }
  })
})
