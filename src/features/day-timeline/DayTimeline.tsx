import { useItineraryStore } from '../../stores/itinerary-store'
import { getDayColor } from '../../lib/day-colors'

const DAY_ACTIVE_CLASSES = [
  'bg-blue-50 border-blue-300 text-blue-700 ring-2 ring-blue-200 ring-offset-1',
  'bg-emerald-50 border-emerald-300 text-emerald-700 ring-2 ring-emerald-200 ring-offset-1',
  'bg-amber-50 border-amber-300 text-amber-700 ring-2 ring-amber-200 ring-offset-1',
  'bg-rose-50 border-rose-300 text-rose-700 ring-2 ring-rose-200 ring-offset-1',
  'bg-violet-50 border-violet-300 text-violet-700 ring-2 ring-violet-200 ring-offset-1',
  'bg-orange-50 border-orange-300 text-orange-700 ring-2 ring-orange-200 ring-offset-1',
  'bg-cyan-50 border-cyan-300 text-cyan-700 ring-2 ring-cyan-200 ring-offset-1',
]

export function DayTimeline() {
  const extractedLocations = useItineraryStore((state) => state.extractedLocations)
  const selectedDay = useItineraryStore((state) => state.selectedDay)
  const setSelectedDay = useItineraryStore((state) => state.setSelectedDay)

  if (!extractedLocations || extractedLocations.length === 0) {
    return null
  }

  const uniqueDays = Array.from(new Set(extractedLocations.map((loc) => loc.day))).sort((a, b) => a - b)

  const allTabBase = 'shrink-0 whitespace-nowrap px-3 py-1.5 text-sm font-semibold rounded-full border transition-colors'
  const allTabInactive = 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
  const allTabActive = 'bg-gray-100 border-gray-300 text-gray-900'

  const dayTabBase = 'shrink-0 whitespace-nowrap px-3 py-1.5 text-sm font-semibold rounded-full border transition-colors flex items-center'
  const dayTabInactive = 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'

  return (
    <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-3">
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
              onClick={() => {
                setSelectedDay(day)
                setTimeout(() => {
                  const el = document.getElementById(`day-group-${day}`)
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                }, 0)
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
