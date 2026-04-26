import { useItineraryStore } from '../../stores/itinerary-store'
import { getDayColor } from '../../lib/day-colors'

function scrollToDayGroup(day: number) {
  const allEls = document.querySelectorAll<HTMLElement>(`[id="day-group-${day}"]`)
  for (const el of allEls) {
    let container: HTMLElement | null = el.parentElement
    while (container) {
      const style = window.getComputedStyle(container)
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        break
      }
      container = container.parentElement
    }
    if (!container) continue

    if (el.offsetParent === null) continue

    const containerRect = container.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    const containerStyle = window.getComputedStyle(container)
    const borderTop = parseFloat(containerStyle.borderTopWidth) || 0
    const relativeTop = elRect.top - containerRect.top + container.scrollTop - borderTop

    const stickyHeader = container.querySelector('.sticky') as HTMLElement | null
    const headerHeight = stickyHeader ? stickyHeader.getBoundingClientRect().height : 0

    container.scrollTo({
      top: Math.max(0, relativeTop - headerHeight),
      behavior: 'smooth',
    })
    return
  }
}

const DAY_ACTIVE_CLASSES = [
  'bg-blue-50 border-blue-500 text-blue-700 shadow-sm',
  'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm',
  'bg-amber-50 border-amber-500 text-amber-700 shadow-sm',
  'bg-rose-50 border-rose-500 text-rose-700 shadow-sm',
  'bg-violet-50 border-violet-500 text-violet-700 shadow-sm',
  'bg-orange-50 border-orange-500 text-orange-700 shadow-sm',
  'bg-cyan-50 border-cyan-500 text-cyan-700 shadow-sm',
]

export function DayTimeline() {
  const extractedLocations = useItineraryStore((state) => state.extractedLocations)
  const selectedDay = useItineraryStore((state) => state.selectedDay)
  const setSelectedDay = useItineraryStore((state) => state.setSelectedDay)

  if (!extractedLocations || extractedLocations.length === 0) {
    return null
  }

  const uniqueDays = Array.from(new Set(extractedLocations.map((loc) => loc.day))).sort((a, b) => a - b)

  const allTabBase = 'shrink-0 whitespace-nowrap px-3 py-1 text-sm font-semibold rounded-full border transition-colors min-h-[36px] flex items-center'
  const allTabInactive = 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
  const allTabActive = 'bg-gray-100 border-gray-300 text-gray-900'

  const dayTabBase = 'shrink-0 whitespace-nowrap px-3 py-1 text-sm font-semibold rounded-full border transition-colors flex items-center min-h-[36px]'
  const dayTabInactive = 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'

  return (
    <div className="sticky top-0 z-30 isolate border-b border-gray-200 bg-white px-4 py-2 pb-3 shadow-[0_4px_12px_rgba(0,0,0,0.06)] [transform:translateZ(0)]">
      <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setSelectedDay(null)}
          className={[
            allTabBase,
            selectedDay === null ? allTabActive : allTabInactive,
          ].join(' ')}
        >
          全部
        </button>
        {uniqueDays.map((day) => {
          const color = getDayColor(day)
          const activeClasses = DAY_ACTIVE_CLASSES[(day - 1) % DAY_ACTIVE_CLASSES.length]
          const isActive = selectedDay === day
          return (
            <button
              key={day}
              type="button"
              onClick={(e) => {
                setSelectedDay(day)
                e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
                setTimeout(() => scrollToDayGroup(day), 0)
              }}
              className={[
                dayTabBase,
                isActive ? activeClasses : dayTabInactive,
              ].join(' ')}
            >
              <span
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: color.hex }}
                aria-hidden="true"
              />
              第{day}天
            </button>
          )
        })}
      </div>
    </div>
  )
}
