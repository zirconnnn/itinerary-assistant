import type { LlmProvider } from '../../types'

interface ApiKeyInputProps {
  provider?: LlmProvider
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function ApiKeyInput({ value, onChange, placeholder }: ApiKeyInputProps) {
  return (
    <input
      type="password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder ?? '输入你的 API Key'}
      className="w-full rounded-lg bg-[#F9FAFB] px-4 py-3 text-sm outline-none ring-1 ring-inset ring-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-[#2563EB]"
    />
  )
}
