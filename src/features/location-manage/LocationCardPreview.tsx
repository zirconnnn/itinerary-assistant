import type { ExtractedLocation } from '../../types'
import { LocationCard } from './LocationCard'
import { getDayColor } from '../../lib/day-colors'

export interface LocationCardPreviewProps {
  location: ExtractedLocation
}

export function LocationCardPreview({ location }: LocationCardPreviewProps) {
  const dayColor = getDayColor(location.day).hex
  return (
    <LocationCard
      location={location}
      dayColor={dayColor}
      isOverlay={true}
      onSave={() => {}}
      onDelete={() => {}}
      dragHandleProps={{}}
    />
  )
}
