import { useEffect, useRef, useState } from 'react'
import { GripVertical, Trash2 } from 'lucide-react'
import type { ExtractedLocation } from '../../types'

export interface LocationCardProps {
  id?: string
  location: ExtractedLocation
  dayColor?: string
  dragHandleProps?: React.HTMLAttributes<HTMLElement>
  style?: React.CSSProperties
  setNodeRef?: (node: HTMLElement | null) => void
  isDragging?: boolean
  isOverlay?: boolean
  onSave: (name: string) => void
  onDelete: () => void
  onCenterMap?: () => void
}

export function LocationCard({
  id,
  location,
  dayColor = '#2563EB',
  dragHandleProps,
  style,
  setNodeRef,
  isDragging,
  isOverlay,
  onSave,
  onDelete,
  onCenterMap,
}: LocationCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(location.name)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = () => {
    const trimmed = draft.trim()
    if (trimmed === '') {
      setDraft(location.name)
    } else {
      onSave(trimmed)
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setDraft(location.name)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      handleCancel()
    }
  }

  const rootClasses = [
    'flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white py-2.5 px-3 shadow-sm transition-shadow hover:shadow-md',
    isDragging ? 'opacity-50' : '',
    isOverlay ? 'shadow-lg' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const rootStyle: React.CSSProperties = {
    ...style,
    boxShadow: isOverlay ? `0 0 0 2px ${dayColor}` : undefined,
  }

  return (
    <li id={id} ref={setNodeRef} style={rootStyle} className={rootClasses} onClick={onCenterMap}>
      <button
        type="button"
        aria-label="拖动排序"
        className="shrink-0 flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center text-gray-400 hover:text-gray-600 touch-none"
        {...dragHandleProps}
        onPointerDown={(e) => {
          dragHandleProps?.onPointerDown?.(e as unknown as React.PointerEvent<HTMLElement>)
          e.stopPropagation()
        }}
      >
        <GripVertical size={20} />
      </button>

      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
        style={{ backgroundColor: dayColor }}
      >
        {location.order}
      </span>

      <div className="min-w-0 flex-1">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
            className="w-full rounded-md border border-gray-300 bg-gray-100 px-2 py-1 text-base font-semibold text-gray-900 focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB] min-h-[44px]"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraft(location.name)
              setIsEditing(true)
            }}
            className="text-left text-base font-semibold text-gray-900 hover:text-[#2563EB] min-h-[44px] flex items-center"
          >
            {location.name}
          </button>
        )}
        <p className="text-sm text-gray-500">
          第{location.day}天 · {location.region}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDelete()
        }}
        aria-label="删除"
        className="shrink-0 flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center text-gray-400 hover:text-red-600"
      >
        <Trash2 size={18} />
      </button>
    </li>
  )
}
