import type { LlmProvider } from '../../types'

const PROVIDERS: { id: LlmProvider; label: string }[] = [
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
  { id: 'moonshot', label: 'Moonshot' },
  { id: 'minimax', label: 'MiniMax' },
  { id: 'zhipu', label: 'Zhipu' },
]

interface ProviderSelectorProps {
  value: LlmProvider
  onChange: (provider: LlmProvider) => void
}

export function ProviderSelector({ value, onChange }: ProviderSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {PROVIDERS.map((p) => {
        const active = p.id === value
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange(p.id)}
            className={[
              'px-3 py-2 rounded-lg border text-sm font-semibold transition-colors',
              active
                ? 'border-[#2563EB] text-[#2563EB] bg-blue-50'
                : 'border-gray-200 text-gray-600 bg-white hover:bg-gray-50',
            ].join(' ')}
          >
            {p.label}
          </button>
        )
      })}
    </div>
  )
}
