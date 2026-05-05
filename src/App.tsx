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
    confirmedLocations,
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
  const [sheetState, setSheetState] = useState<'collapsed' | 'peek' | 'expanded'>('peek')
  const [mapStatus, setMapStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const mapContainerRef = useRef<HTMLDivElement>(null)

  const sheetHeightClass = {
    collapsed: 'h-12',
    peek: 'h-60',
    expanded: 'h-[80dvh]',
  }[sheetState]

  const cycleSheetState = () =>
    setSheetState((prev) =>
      prev === 'collapsed' ? 'peek' : prev === 'peek' ? 'expanded' : 'collapsed'
    )

  const handleMarkerClick = (locationId: string) => {
    // On mobile, expand the sheet so the card is visible
    if (window.innerWidth < 768) {
      setSheetState('peek')
    }

    // Scroll and highlight the visible card after animation
    const delay = window.innerWidth < 768 ? 350 : 0
    setTimeout(() => {
      const allCards = document.querySelectorAll(`[id="location-card-${locationId}"]`)
      let el: HTMLElement | null = null
      for (const card of allCards) {
        if ((card as HTMLElement).offsetParent !== null) {
          el = card as HTMLElement
          break
        }
      }

      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        el.classList.add('ring-2', 'ring-blue-400')
        setTimeout(() => {
          el.classList.remove('ring-2', 'ring-blue-400')
        }, 1500)
      }
    }, delay)
  }

  useEffect(() => {
    Promise.resolve(useItineraryStore.persist.rehydrate()).then(() => setHydrated(true))
  }, [])

  useEffect(() => {
    if (!saveSuccess) return
    const timer = setTimeout(() => setSaveSuccess(false), 2000)
    return () => clearTimeout(timer)
  }, [saveSuccess])

  if (!hydrated) {
    return (
      <div className="flex h-dvh w-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#2563EB]" />
          <p className="mt-3 text-base font-semibold text-gray-700">正在加载...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-dvh w-full overflow-hidden md:flex">
      {/* Desktop sidebar — hidden on mobile */}
      <aside className="relative hidden w-[360px] shrink-0 flex-col bg-[#F9FAFB] md:flex">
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
          <div className="flex-1 overflow-y-auto px-6 [-webkit-overflow-scrolling:touch]">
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

      {/* Map — full screen on mobile, flex-1 on desktop */}
      <main className="absolute inset-0 bg-white md:static md:flex-1">
        <MapView ref={mapContainerRef} onMarkerClick={handleMarkerClick} onStatusChange={setMapStatus} />
        {/* Desktop floating export button — hidden on mobile, also hidden when map errors */}
        {mapStatus !== 'error' && (
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className={[
              'absolute right-4 z-20 hidden items-center gap-1.5 rounded-lg border border-gray-200 bg-white/80 px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm backdrop-blur-sm hover:bg-white transition-colors md:flex',
              (confirmedLocations?.length ?? 0) > 18 ? 'top-14' : 'top-4',
            ].join(' ')}
          >
            <Image className="h-4 w-4" />
            导出图片
          </button>
        )}
      </main>

      {/* Mobile bottom sheet — hidden on desktop, positioned ABOVE the action bar */}
      <div
        className={[
          'absolute bottom-16 left-0 right-0 z-30 block rounded-t-2xl bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-[height] duration-300 ease-out md:hidden',
          sheetHeightClass,
        ].join(' ')}
      >
        <button
          type="button"
          onClick={cycleSheetState}
          className="flex h-12 w-full items-center justify-center"
          aria-label="展开或收起地点列表"
        >
          <div className="h-1 w-10 rounded-full bg-gray-300" />
        </button>
        <div className="h-[calc(100%-3rem)] overflow-y-auto px-4 [-webkit-overflow-scrolling:touch]">
          <div className="sticky top-0 z-30 -mx-4 bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] [transform:translateZ(0)]">
            <DayTimeline />
            <div className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 text-base font-semibold text-gray-900">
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
          </div>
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

      {/* Mobile bottom action bar — hidden on desktop, fixed at bottom */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white px-2 py-2 pb-6 md:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setInputOpen(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-sm hover:bg-blue-700 transition-colors"
              title="新建攻略"
            >
              <Plus className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="flex h-11 min-w-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white px-2 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <History className="h-4 w-4" />
              <span className="ml-1 hidden text-sm font-semibold min-[320px]:inline">历史</span>
            </button>
          </div>
          <div className="flex items-center gap-1">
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
                'flex h-11 min-w-[44px] items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors',
                isConfirmed
                  ? 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed',
              ].join(' ')}
            >
              <Save className="h-4 w-4" />
              <span className="ml-1 hidden text-sm font-semibold min-[320px]:inline">保存</span>
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="flex h-11 min-w-[44px] items-center justify-center rounded-lg border border-gray-200 bg-white px-2 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Image className="h-4 w-4" />
              <span className="ml-1 hidden text-sm font-semibold min-[320px]:inline">导出</span>
            </button>
            <button
              type="button"
              disabled={!hasLocations}
              onClick={confirmLocations}
              className={[
                'flex h-11 min-w-[44px] items-center justify-center rounded-lg px-3 text-sm font-semibold text-white transition-colors shadow-sm',
                hasLocations ? 'bg-[#2563EB] hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed',
              ].join(' ')}
            >
              <Route className="h-4 w-4" />
              <span className="ml-1 hidden text-sm font-semibold min-[320px]:inline">生成</span>
            </button>
          </div>
        </div>
      </div>

      {/* App-level save success toast — visible on both mobile and desktop */}
      {saveSuccess && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white shadow-lg md:left-[180px] md:bottom-20">
          已保存
        </div>
      )}

      {/* Mobile text input modal — full-screen on mobile, centered on desktop */}
      {inputOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setInputOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full flex-col overflow-hidden rounded-none bg-white shadow-xl md:h-auto md:rounded-xl md:w-full md:max-w-2xl">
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

      <HistoryDrawer isOpen={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ExportModal isOpen={exportOpen} onClose={() => setExportOpen(false)} mapContainerRef={mapContainerRef} />
    </div>
  )
}

export default App
