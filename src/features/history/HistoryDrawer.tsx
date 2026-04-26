import { X, History } from 'lucide-react'
import { useHistoryStore } from '../../stores/history-store'
import { useItineraryStore } from '../../stores/itinerary-store'
import { HistoryItem } from './HistoryItem'

interface HistoryDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function HistoryDrawer({ isOpen, onClose }: HistoryDrawerProps) {
  const history = useHistoryStore((state) => state.history)
  const sortedHistory = [...history].sort((a, b) => b.createdAt - a.createdAt)
  const renameHistoryEntry = useHistoryStore((state) => state.renameHistoryEntry)
  const deleteHistoryEntry = useHistoryStore((state) => state.deleteHistoryEntry)
  const clearHistory = useHistoryStore((state) => state.clearHistory)
  const loadHistoryEntry = useHistoryStore((state) => state.loadHistoryEntry)

  const extractedLocations = useItineraryStore((state) => state.extractedLocations)

  const handleLoad = (entry: ReturnType<typeof useHistoryStore.getState>['history'][number]) => {
    const hasWorkspace = extractedLocations && extractedLocations.length > 0
    if (hasWorkspace) {
      if (!window.confirm('加载记录: 当前编辑的内容将被覆盖，确定继续吗？')) {
        return
      }
    }
    const stateUpdate = loadHistoryEntry(entry)
    useItineraryStore.setState({ ...stateUpdate, activeHistoryId: entry.id })
    onClose()
  }

  const handleClearAll = () => {
    if (window.confirm('清空全部: 确定要删除全部历史记录吗？此操作不可撤销。')) {
      clearHistory()
    }
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <div
        className={[
          'fixed z-50 bg-white shadow-xl transition-transform duration-300 ease-in-out',
          'bottom-0 left-0 right-0 rounded-t-2xl h-[80vh]',
          'md:top-0 md:left-0 md:right-auto md:bottom-auto md:h-full md:w-80 md:rounded-none',
          isOpen
            ? 'translate-y-0 md:translate-y-0 md:translate-x-0'
            : 'translate-y-full md:translate-y-0 md:-translate-x-full',
        ].join(' ')}
        aria-hidden={!isOpen}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">历史记录</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
              aria-label="关闭"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {sortedHistory.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center px-4">
                <History className="h-12 w-12 text-gray-300" />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">暂无历史记录</h3>
                <p className="mt-2 text-sm text-gray-500">
                  保存过的路线会出现在这里，方便下次查看和编辑。
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {sortedHistory.map((entry) => (
                  <HistoryItem
                    key={entry.id}
                    entry={entry}
                    onLoad={() => handleLoad(entry)}
                    onRename={(title) => renameHistoryEntry(entry.id, title)}
                    onDelete={() => {
                      if (window.confirm('删除记录: 确定要删除这条历史记录吗？此操作不可撤销。')) {
                        deleteHistoryEntry(entry.id)
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {sortedHistory.length > 0 && (
            <div className="border-t border-gray-200 bg-white p-4">
              <button
                type="button"
                onClick={handleClearAll}
                className="w-full text-center text-sm font-semibold text-[#DC2626] hover:text-red-700"
              >
                清空全部
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
