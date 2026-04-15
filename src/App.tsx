import { useEffect, useRef, useState } from 'react'
import { MapPin, History, Image, Plus, Trash2, X, Save, Route } from 'lucide-react'
import { useItineraryStore } from './stores/itinerary-store'
import { useHistoryStore } from './stores/history-store'
import { TextInputPanel } from './features/text-input/TextInputPanel'
import { LocationCardList } from './features/location-manage/LocationCardList'
import { DayTimeline } from './features/day-timeline/DayTimeline'
import { MapView } from './features/map-view/MapView'
import { HistoryDrawer } from './features/history/HistoryDrawer'
import { ExportModal } from './features/export-share/ExportModal'

function App() {
  const {
    sourceText,
    extractedLocations,
    confirmationStatus,
    confirmLocations,
    resetExtraction,
    selectedDay,
    activeHistoryId,
  } = useItineraryStore()
  const addHistoryEntry = useHistoryStore((state) => state.addHistoryEntry)
  const hasLocations = extractedLocations && extractedLocations.length > 0
  const isConfirmed = confirmationStatus === 'confirmed'
  const [hydrated, setHydrated] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [inputOpen, setInputOpen] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    useItineraryStore.persist.rehydrate().then(() => setHydrated(true))
  }, [])

  useEffect(() => {
    if (!saveSuccess) return
    const timer = setTimeout(() => setSaveSuccess(false), 2000)
    return () => clearTimeout(timer)
  }, [saveSuccess])

  if (!hydrated) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#2563EB]" />
          <p className="mt-3 text-base font-semibold text-gray-700">正在加载...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen w-full">
      <aside className="relative flex w-[360px] shrink-0 flex-col bg-[#F9FAFB]">
        <div className="flex min-h-0 flex-1 flex-col">
          <DayTimeline />
          <div className="flex items-center justify-between border-b border-gray-100 bg-white p-4 text-base font-semibold text-gray-900">
            <span>共 {extractedLocations?.length ?? 0} 个地点</span>
            {hasLocations && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('删除地点: 确定要删除全部地点吗？此操作不可撤销。')) {
                    resetExtraction()
                  }
                }}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#DC2626] hover:bg-red-50 transition-colors"
                title="清空全部"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {hasLocations ? (
              <LocationCardList />
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <MapPin className="h-12 w-12 text-gray-300" />
                <h2 className="mt-4 text-xl font-semibold text-gray-900">暂无地点</h2>
                <p className="mt-2 max-w-sm text-center text-base text-gray-500">
                  点击底部 + 号添加攻略并提取地点
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="relative border-t border-gray-200 bg-white p-2 shadow-[0_-2px_8px_rgba(0,0,0,0.04)]">
          {saveSuccess && (
            <div className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white shadow-lg">
              已保存
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInputOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-sm hover:bg-blue-700 transition-colors"
                title="新建攻略"
              >
                <Plus className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <History className="h-4 w-4" />
                <span className="hidden sm:inline">历史</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!isConfirmed}
                onClick={() => {
                  if (extractedLocations) {
                    addHistoryEntry(
                      { sourceText, extractedLocations, selectedDay },
                      activeHistoryId ?? undefined
                    )
                    setSaveSuccess(true)
                  }
                }}
                className={[
                  'flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                  isConfirmed
                    ? 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed',
                ].join(' ')}
              >
                <Save className="h-4 w-4" />
                保存
              </button>
              <button
                type="button"
                disabled={!hasLocations}
                onClick={confirmLocations}
                className={[
                  'flex shrink-0 items-center gap-1 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors shadow-sm',
                  hasLocations ? 'bg-[#2563EB] hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed',
                ].join(' ')}
              >
                <Route className="h-4 w-4" />
                生成
              </button>
            </div>
          </div>
        </div>

        {inputOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setInputOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
              <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
                <h2 className="text-xl font-semibold text-gray-900">输入攻略</h2>
                <button
                  type="button"
                  onClick={() => setInputOpen(false)}
                  className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                  aria-label="关闭"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <TextInputPanel onExtractSuccess={() => setInputOpen(false)} />
              </div>
            </div>
          </div>
        )}
      </aside>

      <main className="relative flex-1 bg-white">
        <MapView ref={mapContainerRef} />
        <button
          type="button"
          onClick={() => setExportOpen(true)}
          className="absolute right-4 top-4 z-20 flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white/80 px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm backdrop-blur-sm hover:bg-white transition-colors"
        >
          <Image className="h-4 w-4" />
          导出图片
        </button>
      </main>

      <HistoryDrawer isOpen={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ExportModal isOpen={exportOpen} onClose={() => setExportOpen(false)} mapContainerRef={mapContainerRef} />
    </div>
  )
}

export default App
