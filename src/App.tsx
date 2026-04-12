import { useEffect, useState } from 'react'
import { MapPin } from 'lucide-react'
import { useItineraryStore } from './stores/itinerary-store'
import { TextInputPanel } from './features/text-input/TextInputPanel'
import { LocationCardList } from './features/location-manage/LocationCardList'
import { DayTimeline } from './features/day-timeline/DayTimeline'
import { MapView } from './features/map-view/MapView'

function App() {
  const {
    extractedLocations,
    confirmLocations,
    resetExtraction,
  } = useItineraryStore()
  const hasLocations = extractedLocations && extractedLocations.length > 0
  const [hydrated, setHydrated] = useState(false)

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
              <button
                type="button"
                disabled={!hasLocations}
                onClick={confirmLocations}
                className={[
                  'flex-1 rounded-lg py-3 text-base font-semibold text-white transition-colors',
                  hasLocations ? 'bg-[#2563EB] hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed',
                ].join(' ')}
              >
                生成路线
              </button>
            </div>
          </div>
        </div>
      </aside>
      <main className="relative flex-1 bg-white">
        <MapView />
      </main>
    </div>
  )
}

export default App
