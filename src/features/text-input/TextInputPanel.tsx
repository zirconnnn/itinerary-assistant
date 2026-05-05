import { Loader2, AlertCircle, RotateCcw } from 'lucide-react'
import { classifyLlmError } from '../../services/llm/errors'
import { useItineraryStore } from '../../stores/itinerary-store'
import { ProviderSelector } from '../llm-extract/ProviderSelector'
import { ApiKeyInput } from '../llm-extract/ApiKeyInput'
import { SAMPLE_ITINERARY } from '../workspace/SampleItinerary'
import { extractLocations } from '../../services/llm/client'

interface TextInputPanelProps {
  onExtractSuccess?: () => void
}

export function TextInputPanel({ onExtractSuccess }: TextInputPanelProps) {
  const {
    sourceText,
    setSourceText,
    selectedProvider,
    setSelectedProvider,
    extractionStatus,
    extractionError,
    setExtracting,
    setExtractionSuccess,
    setExtractionError,
    amapKey,
    setAmapKey,
    amapSecurityCode,
    setAmapSecurityCode,
    apiKey,
    setApiKey,
  } = useItineraryStore()

  const charCount = sourceText.length
  const isOverLimit = charCount > 5000
  const canExtract = sourceText.trim().length > 0 && apiKey.trim().length > 0
  const isExtracting = extractionStatus === 'extracting'
  const isError = extractionStatus === 'error'

  const handleExtract = async () => {
    if (!canExtract || isExtracting) return
    setExtracting()
    try {
      const locations = await extractLocations(sourceText, selectedProvider, apiKey)
      setExtractionSuccess(locations)
      onExtractSuccess?.()
    } catch (err) {
      setExtractionError(err instanceof Error ? err.message : '未知错误')
    }
  }

  return (
    <div className="relative flex flex-col gap-3 p-4">
      <p className="text-sm text-gray-500">
        输入你的旅游攻略，AI 会自动提取地点并生成地图路线。
      </p>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="在此粘贴你的旅游攻略..."
            className="w-full min-h-[200px] resize-y rounded-xl bg-[#F9FAFB] p-4 pb-10 text-base leading-relaxed outline-none ring-1 ring-inset ring-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-[#2563EB]"
          />
          <div
            className={[
              'absolute bottom-3 right-3 rounded-md bg-white/80 px-1.5 py-0.5 text-xs backdrop-blur-sm',
              isOverLimit ? 'text-[#F59E0B]' : 'text-gray-500',
            ].join(' ')}
          >
            {charCount} / 5000
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSourceText(SAMPLE_ITINERARY)}
          className="self-start rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
        >
          填入示例攻略
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <h3 className="text-sm font-bold text-gray-900">大模型配置</h3>
        <div className="flex flex-col gap-3">
          <label className="text-sm font-semibold text-gray-700">选择模型提供商</label>
          <ProviderSelector value={selectedProvider} onChange={setSelectedProvider} />
        </div>
        <div className="flex flex-col gap-3">
          <label className="text-sm font-semibold text-gray-700">API Key</label>
          <ApiKeyInput provider={selectedProvider} value={apiKey} onChange={setApiKey} />
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <h3 className="text-sm font-bold text-gray-900">高德地图配置</h3>
        <div className="flex flex-col gap-3">
          <label className="text-sm font-semibold text-gray-700">高德地图 Key</label>
          <ApiKeyInput value={amapKey} onChange={setAmapKey} placeholder="输入你的高德地图 Key" />
        </div>
        <div className="flex flex-col gap-3">
          <label className="text-sm font-semibold text-gray-700">高德安全密钥</label>
          <ApiKeyInput value={amapSecurityCode} onChange={setAmapSecurityCode} placeholder="如启用了安全密钥，请在此输入（可选）" />
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 mt-2 border-t border-gray-100 bg-white px-4 py-3">
        {isError && extractionError && (
          <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              <div className="flex-1 min-w-0">
                {(() => {
                  const friendly = classifyLlmError(extractionError, selectedProvider)
                  return (
                    <>
                      <p className="text-sm font-semibold text-red-700">{friendly.title}</p>
                      <p className="mt-1 text-sm text-red-600">{friendly.message}</p>
                      {friendly.action && (
                        <p className="mt-1.5 text-sm text-red-500">{friendly.action}</p>
                      )}
                    </>
                  )
                })()}
              </div>
              <button
                type="button"
                onClick={handleExtract}
                className="shrink-0 flex items-center gap-1 rounded-lg bg-red-100 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-200 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重试
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          disabled={!canExtract || isExtracting}
          onClick={handleExtract}
          className={[
            'w-full rounded-lg py-3 text-base font-semibold text-white transition-colors',
            canExtract && !isExtracting
              ? 'bg-[#2563EB] hover:bg-blue-700'
              : 'bg-gray-300 cursor-not-allowed',
          ].join(' ')}
        >
          {isExtracting ? '提取中...' : '提取地点'}
        </button>
      </div>

      {isExtracting && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F9FAFB]/90">
          <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
          <p className="mt-3 text-base font-semibold text-gray-700">正在提取地点，请稍候...</p>
        </div>
      )}
    </div>
  )
}
