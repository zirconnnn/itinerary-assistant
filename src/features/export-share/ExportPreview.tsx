import { useEffect, useRef } from 'react'

interface ExportPreviewProps {
  ratio: '9:16' | '1:1'
  title: string
  dayCount: number
  mapContainerRef: HTMLDivElement | null
  exportRef: React.RefObject<HTMLDivElement | null>
}

export function ExportPreview({
  ratio,
  title,
  dayCount,
  mapContainerRef,
  exportRef,
}: ExportPreviewProps) {
  const cloneRef = useRef<HTMLDivElement>(null)

  const width = ratio === '9:16' ? 720 : 1080
  const height = ratio === '9:16' ? 1280 : 1080

  useEffect(() => {
    if (cloneRef.current && mapContainerRef) {
      cloneRef.current.innerHTML = mapContainerRef.innerHTML
    }
  }, [mapContainerRef])

  return (
    <div
      ref={exportRef}
      style={{ width, height }}
      className="relative overflow-hidden bg-white"
    >
      <div ref={cloneRef} className="absolute inset-0" />
      <div className="absolute left-0 top-0 w-full bg-gradient-to-b from-black/50 to-transparent">
        <div className="p-6">
          <h2 className="text-[28px] font-semibold text-white drop-shadow-md">
            {title}
          </h2>
          <p className="mt-1 text-base text-white drop-shadow-md">
            共 {dayCount} 天
          </p>
        </div>
      </div>
    </div>
  )
}
