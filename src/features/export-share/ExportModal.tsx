import { useRef, useState, useMemo } from 'react'
import { X, Image, Loader2 } from 'lucide-react'
import { toPng } from 'html-to-image'
import { useItineraryStore } from '../../stores/itinerary-store'
import { ExportPreview } from './ExportPreview'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  mapContainerRef: React.RefObject<HTMLDivElement | null>
}

export function ExportModal({ isOpen, onClose, mapContainerRef }: ExportModalProps) {
  const [ratio, setRatio] = useState<'9:16' | '1:1'>('9:16')
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const exportRef = useRef<HTMLDivElement>(null)

  const sourceText = useItineraryStore((state) => state.sourceText)
  const extractedLocations = useItineraryStore((state) => state.extractedLocations)

  const title = useMemo(() => {
    const firstLine = sourceText.split('\n')[0].trim()
    if (!firstLine) return '旅游路线'
    return firstLine.slice(0, 15) + (firstLine.length > 15 ? '…' : '')
  }, [sourceText])

  const dayCount = useMemo(() => {
    if (!extractedLocations || extractedLocations.length === 0) return 1
    const maxDay = Math.max(...extractedLocations.map((loc) => loc.day))
    return maxDay > 0 ? maxDay : 1
  }, [extractedLocations])

  const exportWidth = ratio === '9:16' ? 720 : 1080
  const exportHeight = ratio === '9:16' ? 1280 : 1080
  const containerWidth = 180
  const containerHeight = 240 // h-60
  const scale = Math.min(containerWidth / exportWidth, containerHeight / exportHeight)
  const previewWidth = exportWidth * scale
  const previewHeight = exportHeight * scale

  const handleDownload = async () => {
    if (!exportRef.current) {
      setError('图片生成失败：地图截图为空。请确保地图已加载后重试。')
      return
    }
    setIsDownloading(true)
    setError(null)
    try {
      const dataUrl = await toPng(exportRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#ffffff',
        imagePlaceholder:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      })
      if (!dataUrl) {
        setError('图片生成失败：地图截图为空。请确保地图已加载后重试。')
        setIsDownloading(false)
        return
      }
      const now = new Date()
      const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`
      const link = document.createElement('a')
      link.download = `路线_${ts}.png`
      link.href = dataUrl
      link.click()
    } catch {
      setError('图片生成失败：地图截图为空。请确保地图已加载后重试。')
    } finally {
      setIsDownloading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex max-h-[90vh] flex-col overflow-hidden bg-white shadow-xl w-full h-full rounded-none md:h-auto md:rounded-xl md:w-full md:max-w-md">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-2">
            <Image className="h-5 w-5 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-900">导出分享图片</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors md:hidden"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setRatio('9:16')}
              className={[
                'flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition-all',
                ratio === '9:16'
                  ? 'border-[#2563EB] bg-blue-50 text-blue-700 ring-1 ring-[#2563EB]'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50',
              ].join(' ')}
            >
              9:16 竖版
            </button>
            <button
              type="button"
              onClick={() => setRatio('1:1')}
              className={[
                'flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition-all',
                ratio === '1:1'
                  ? 'border-[#2563EB] bg-blue-50 text-blue-700 ring-1 ring-[#2563EB]'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50',
              ].join(' ')}
            >
              1:1 方图
            </button>
          </div>

          <div className="mt-4 flex h-60 w-full items-center justify-center rounded-lg bg-gray-100">
            <div
              style={{
                width: previewWidth,
                height: previewHeight,
              }}
              className="relative overflow-hidden rounded-md bg-white shadow-sm"
            >
              <div
                style={{
                  width: exportWidth,
                  height: exportHeight,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }}
                className="absolute left-0 top-0"
              >
                <ExportPreview
                  ratio={ratio}
                  title={title}
                  dayCount={dayCount}
                  mapContainerRef={mapContainerRef}
                  exportRef={exportRef}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-3 rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end gap-3 px-6 pb-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            type="button"
            disabled={isDownloading}
            onClick={handleDownload}
            className="flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
          >
            {isDownloading && <Loader2 className="h-4 w-4 animate-spin" />}
            下载图片
          </button>
        </div>
      </div>
    </div>
  )
}
