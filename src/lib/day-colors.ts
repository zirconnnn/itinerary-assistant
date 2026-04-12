export const DAY_COLORS = [
  { tailwind: 'blue-600', hex: '#2563EB' },    // Day 1
  { tailwind: 'emerald-500', hex: '#10B981' }, // Day 2
  { tailwind: 'amber-500', hex: '#F59E0B' },   // Day 3
  { tailwind: 'rose-500', hex: '#F43F5E' },    // Day 4
  { tailwind: 'violet-500', hex: '#8B5CF6' },  // Day 5
  { tailwind: 'orange-500', hex: '#F97316' },  // Day 6
  { tailwind: 'cyan-500', hex: '#06B6D4' },    // Day 7
] as const;

export function getDayColor(day: number): { tailwind: string; hex: string } {
  return DAY_COLORS[(day - 1) % DAY_COLORS.length];
}
