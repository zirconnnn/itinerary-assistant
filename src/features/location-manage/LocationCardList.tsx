import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useItineraryStore } from '../../stores/itinerary-store'
import type { ExtractedLocation } from '../../types'
import { LocationCard } from './LocationCard'
import { LocationCardPreview } from './LocationCardPreview'
import { getDayColor } from '../../lib/day-colors'

function SortableLocationCard({
  location,
  onSave,
  onDelete,
  onCenterMap,
}: {
  location: ExtractedLocation
  onSave: (name: string) => void
  onDelete: () => void
  onCenterMap?: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: location.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <LocationCard
      id={`location-card-${location.id}`}
      location={location}
      dayColor={getDayColor(location.day).hex}
      setNodeRef={setNodeRef}
      style={style}
      dragHandleProps={{ ...attributes, ...listeners }}
      isDragging={isDragging}
      onSave={onSave}
      onDelete={onDelete}
      onCenterMap={onCenterMap}
    />
  )
}

function DayDivider({ day }: { day: number }) {
  const color = getDayColor(day)
  return (
    <li
      id={`day-group-${day}`}
      className="border-t border-gray-100 pt-1.5 mt-1 flex items-center gap-1.5 scroll-mt-36"
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color.hex }}
      />
      <span className="text-xs font-semibold text-gray-500">第{day}天</span>
    </li>
  )
}

export function LocationCardList() {
  const extractedLocations = useItineraryStore((state) => state.extractedLocations)
  const updateLocationOrderAfterDrag = useItineraryStore((state) => state.updateLocationOrderAfterDrag)
  const updateLocationName = useItineraryStore((state) => state.updateLocationName)
  const deleteLocation = useItineraryStore((state) => state.deleteLocation)
  const setFocusedLocationId = useItineraryStore((state) => state.setFocusedLocationId)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 10 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const [activeId, setActiveId] = useState<string | null>(null)

  if (!extractedLocations || extractedLocations.length === 0) {
    return null
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (!over) return
    const activeIdStr = String(active.id)
    const overIdStr = String(over.id)
    if (activeIdStr === overIdStr) return
    const oldIndex = extractedLocations.findIndex((l) => l.id === activeIdStr)
    const newIndex = extractedLocations.findIndex((l) => l.id === overIdStr)
    if (oldIndex === -1 || newIndex === -1) return
    const activeLoc = extractedLocations[oldIndex]
    const overLoc = extractedLocations[newIndex]
    let next = arrayMove(extractedLocations, oldIndex, newIndex)
    if (activeLoc.day !== overLoc.day) {
      next = next.map((loc) =>
        loc.id === activeIdStr ? { ...loc, day: overLoc.day } : loc
      )
    }
    updateLocationOrderAfterDrag(next.map((loc, i) => ({ ...loc, order: i + 1 })))
  }

  const activeLocation = activeId
    ? extractedLocations.find((l) => l.id === activeId)
    : undefined

  const items = extractedLocations.map((l) => l.id)

  const groups: { day: number; locations: ExtractedLocation[] }[] = []
  for (const loc of extractedLocations) {
    const last = groups[groups.length - 1]
    if (last && last.day === loc.day) {
      last.locations.push(loc)
    } else {
      groups.push({ day: loc.day, locations: [loc] })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col gap-3 py-4 mt-2">
          {groups.map((group) => (
            <div key={`group-${group.day}`} className="contents">
              <DayDivider day={group.day} />
              {group.locations.map((location) => (
                <SortableLocationCard
                  key={location.id}
                  location={location}
                  onSave={(name) => updateLocationName(location.id, name)}
                  onDelete={() => deleteLocation(location.id)}
                  onCenterMap={() => setFocusedLocationId(location.id)}
                />
              ))}
            </div>
          ))}
        </ul>
      </SortableContext>
      <DragOverlay>
        {activeLocation ? (
          <LocationCardPreview location={activeLocation} />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
