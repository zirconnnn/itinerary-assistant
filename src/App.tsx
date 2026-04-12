import { useEffect, useRef, useState } from 'react'
import { MapPin, History, Image } from 'lucide-react'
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
  } = useItineraryStore()
  const addHistoryEntry = useHistoryStore((state) => state.addHistoryEntry)
  const hasLocations = extractedLocations && extractedLocations.length > 0
  const isConfirmed = confirmationStatus === 'confirmed'
  const [hydrated, setHydrated] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    useItineraryStore.persist.rehydrate().then(() => setHydrated(true))
  }, [])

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
      <aside className="flex w-[360px] shrink-0 flex-col bg-[#F9FAFB]">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <History className="h-4 w-4" />
            历史记录
          </button>
          <h1 className="text-xl font-semibold text-gray-900">旅游攻略路线图</h1>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <Image className="h-4 w-4" />
            导出图片
          </button>
        </div>
        <div className="shrink-0">
          <TextInputPanel />
        </div>
        <div className="flex min-h-0 flex-1 flex-col border-t border-gray-200">
          <DayTimeline />
          <div className="border-b border-gray-100 p-4 text-base font-semibold text-gray-900">
            共 {extractedLocations?.length ?? 0} 个地点
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {hasLocations ? (
              <LocationCardList />
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <MapPin className="h-12 w-12 text-gray-300" />
                <h2 className="mt-4 text-xl font-semibold text-gray-900">暂无地点</h2>
                <p className="mt-2 max-w-sm text-center text-base text-gray-500">
                  在左侧粘贴攻略并提取地点，确认无误后即可生成地图路线。
                </p>
              </div>
            )}
          </div>
          <div className="border-t border-gray-100 bg-white p-4">
            <div className="flex items-center justify-between gap-4">
              {hasLocations ? (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('删除地点: 确定要删除全部地点吗？此操作不可撤销。')) {
                      resetExtraction()
                    }
                  }}
                  className="text-sm font-semibold text-[#DC2626] hover:text-red-700"
                >
                  清空全部
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!isConfirmed}
                  onClick={() => {
                    if (extractedLocations) {
                      addHistoryEntry({ sourceText, extractedLocations, selectedDay })
                    }
                  }}
                  className={[
                    'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
                    isConfirmed
                      ? 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed',
                  ].join(' ')}
                >
                  保存路线
                </button>
                <button
                  type="button"
                  disabled={!hasLocations}
                  onClick={confirmLocations}
                  className={[
                    'rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors',
                    hasLocations ? 'bg-[#2563EB] hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed',
                  ].join(' ')}
                >
                  生成路线
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
      <main className="relative flex-1 bg-white">
        <MapView ref={mapContainerRef} />
      </main>
      <HistoryDrawer isOpen={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ExportModal isOpen={exportOpen} onClose={() => setExportOpen(false)} mapContainerRef={mapContainerRef.current} />
    </div>
  )
}

export default App
