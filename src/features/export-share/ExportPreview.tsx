import { useEffect, useState } from 'react'
import { toPng } from 'html-to-image'

interface ExportPreviewProps {
  ratio: '9:16' | '1:1'
  title: string
  dayCount: number
  mapContainerRef: React.RefObject<HTMLDivElement | null>
  exportRef: React.RefObject<HTMLDivElement | null>
}

export function ExportPreview({
  ratio,
  title,
  dayCount,
  mapContainerRef,
  exportRef,
}: ExportPreviewProps) {
  const [mapDataUrl, setMapDataUrl] = useState<string | null>(null)

  const width = ratio === '9:16' ? 720 : 1080
  const height = ratio === '9:16' ? 1280 : 1080

  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) {
      return
    }
    const timer = setTimeout(() => {
      toPng(container, {
        pixelRatio: 1,
        cacheBust: true,
        backgroundColor: '#ffffff',
        imagePlaceholder:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      })
        .then((dataUrl) => setMapDataUrl(dataUrl))
        .catch(() => setMapDataUrl(null))
    }, 300)
    return () => clearTimeout(timer)
  }, [mapContainerRef])

  return (
    <div
      ref={exportRef}
      style={{ width, height }}
      className="relative overflow-hidden bg-white"
    >
      {mapDataUrl ? (
        <img
          src={mapDataUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-sm text-gray-500">
          地图加载中...
        </div>
      )}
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
