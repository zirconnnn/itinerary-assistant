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

function SortableLocationCard({
  location,
  onSave,
  onDelete,
}: {
  location: ExtractedLocation
  onSave: (name: string) => void
  onDelete: () => void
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
      location={location}
      setNodeRef={setNodeRef}
      style={style}
      dragHandleProps={{ ...attributes, ...listeners }}
      isDragging={isDragging}
      onSave={onSave}
      onDelete={onDelete}
    />
  )
}

export function LocationCardList() {
  const extractedLocations = useItineraryStore((state) => state.extractedLocations)
  const reorderLocations = useItineraryStore((state) => state.reorderLocations)
  const updateLocationName = useItineraryStore((state) => state.updateLocationName)
  const deleteLocation = useItineraryStore((state) => state.deleteLocation)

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
    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      reorderLocations(arrayMove(extractedLocations, oldIndex, newIndex))
    }
  }

  const activeLocation = activeId
    ? extractedLocations.find((l) => l.id === activeId)
    : undefined

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={extractedLocations.map((l) => l.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="flex flex-col gap-3">
          {extractedLocations.map((location) => (
            <SortableLocationCard
              key={location.id}
              location={location}
              onSave={(name) => updateLocationName(location.id, name)}
              onDelete={() => deleteLocation(location.id)}
            />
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
