import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ExportModal } from './ExportModal'
import { useItineraryStore } from '../../stores/itinerary-store'

vi.mock('html-to-image', () => ({
  toPng: vi.fn(() => Promise.resolve('data:image/png;base64,MOCK')),
}))

describe('ExportModal', () => {
  beforeEach(() => {
    useItineraryStore.setState({
      sourceText: '北京三日游\nDay1 故宫',
      extractedLocations: [
        { id: '1', name: '故宫', order: 1, day: 1, region: '北京' },
        { id: '2', name: '长城', order: 2, day: 2, region: '北京' },
      ],
    })
  })

  it('renders modal when open', () => {
    render(<ExportModal isOpen={true} onClose={vi.fn()} mapContainerRef={{ current: null }} />)
    expect(screen.getByText('导出分享图片')).toBeInTheDocument()
    expect(screen.getByText('9:16 竖版')).toBeInTheDocument()
    expect(screen.getByText('1:1 方图')).toBeInTheDocument()
  })

  it('switches ratio when buttons clicked', () => {
    render(<ExportModal isOpen={true} onClose={vi.fn()} mapContainerRef={{ current: null }} />)
    const squareBtn = screen.getByText('1:1 方图')
    fireEvent.click(squareBtn)
    expect(squareBtn).toHaveClass('ring-1')
  })

  it('calls onClose when close button clicked', () => {
    const onClose = vi.fn()
    render(<ExportModal isOpen={true} onClose={onClose} mapContainerRef={{ current: null }} />)
    fireEvent.click(screen.getByLabelText('关闭'))
    expect(onClose).toHaveBeenCalled()
  })

  it('triggers download on clicking download button', async () => {
    const onClose = vi.fn()
    const { toPng } = await import('html-to-image')
    render(<ExportModal isOpen={true} onClose={onClose} mapContainerRef={{ current: null }} />)
    fireEvent.click(screen.getByText('下载图片'))
    await waitFor(() => {
      expect(toPng).toHaveBeenCalled()
    })
  })
})
