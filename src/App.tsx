import { useItineraryStore } from './stores/itinerary-store'
import { TextInputPanel } from './features/text-input/TextInputPanel'

function App() {
  const { extractionStatus, extractedLocations } = useItineraryStore()
  const hasResults = extractionStatus === 'success' && extractedLocations && extractedLocations.length > 0

  return (
    <div className="flex h-screen w-full">
      <aside className="w-[360px] shrink-0 overflow-y-auto bg-[#F9FAFB]">
        <TextInputPanel />
      </aside>
      <main className="flex-1 overflow-y-auto bg-white">
        <div className="flex h-full flex-col p-8">
          {hasResults ? (
            <div className="mx-auto w-full max-w-2xl">
              <h2 className="text-lg font-semibold text-gray-900">提取结果</h2>
              <ol className="mt-4 flex flex-col gap-3">
                {extractedLocations!.map((loc) => (
                  <li
                    key={`${loc.name}-${loc.order}`}
                    className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-sm font-semibold text-white">
                        {loc.order}
                      </span>
                      <div>
                        <p className="text-base font-semibold text-gray-900">{loc.name}</p>
                        <p className="text-sm text-gray-500">
                          第{loc.day}天 · {loc.region}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <h2 className="text-xl font-semibold text-gray-900">暂无提取结果</h2>
              <p className="mt-2 max-w-sm text-base text-gray-500">
                在左侧粘贴旅游攻略并点击「提取地点」，AI 将在几秒内帮你整理出路线地点。
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
