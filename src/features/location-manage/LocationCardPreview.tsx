import type { ExtractedLocation } from '../../types'
import { LocationCard } from './LocationCard'

export interface LocationCardPreviewProps {
  location: ExtractedLocation
}

export function LocationCardPreview({ location }: LocationCardPreviewProps) {
  return (
    <LocationCard
      location={location}
      isOverlay={true}
      onSave={() => {}}
      onDelete={() => {}}
      dragHandleProps={{}}
    />
  )
}
