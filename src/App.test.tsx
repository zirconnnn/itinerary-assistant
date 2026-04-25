import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import App from './App'

vi.mock('html-to-image', () => ({
  toPng: vi.fn(() => Promise.resolve('data:image/png;base64,MOCK')),
}))

vi.mock('./services/map/amap-service', () => ({
  initMap: vi.fn(() => Promise.resolve({ AMap: {}, map: {} })),
  cleanupMap: vi.fn(),
  batchGeocode: vi.fn(() => Promise.resolve([])),
  planDrivingRouteForDay: vi.fn(() => Promise.resolve([])),
  OUTLINE_FLAG: '__ia_outline__',
  DIRECT_FLAG: '__ia_direct__',
}))

vi.mock('./features/map-view/MapView', () => ({
  MapView: vi.fn(() => <div data-testid="mock-map" className="w-full h-full" />),
}))

vi.mock('./stores/itinerary-store', () => {
  const mockItineraryState = {
    sourceText: '北京三日游\nDay1 故宫',
    extractedLocations: [
      { id: '1', name: '故宫', order: 1, day: 1, region: '北京' },
      { id: '2', name: '长城', order: 2, day: 2, region: '北京' },
    ],
    confirmationStatus: 'confirmed',
    selectedDay: null,
    activeHistoryId: null,
    amapKey: 'test-key',
    amapSecurityCode: '',
    apiKey: 'test-api-key',
    extractionStatus: 'idle',
    extractionError: '',
    confirmLocations: vi.fn(),
    resetExtraction: vi.fn(),
    setFocusedLocationId: vi.fn(),
    setExtractionError: vi.fn(),
    setSourceText: vi.fn(),
    extractLocations: vi.fn(),
  }
  const mockUseItineraryStore = vi.fn((selector: any) => {
    if (typeof selector === 'function') {
      return selector(mockItineraryState)
    }
    return mockItineraryState
  })
  ;(mockUseItineraryStore as any).persist = { rehydrate: vi.fn(() => Promise.resolve()) }
  return { useItineraryStore: mockUseItineraryStore }
})

vi.mock('./stores/history-store', () => {
  const mockHistoryState = {
    history: [],
    addHistoryEntry: vi.fn(),
  }
  return {
    useHistoryStore: vi.fn((selector: any) => {
      if (typeof selector === 'function') {
        return selector(mockHistoryState)
      }
      return mockHistoryState
    }),
  }
})

function getClassName(el: Element): string {
  const cn = (el as HTMLElement).className
  return typeof cn === 'string' ? cn : ''
}

function findElementByClasses(container: HTMLElement, classes: string[]): HTMLElement | null {
  const all = container.querySelectorAll('*')
  for (const el of Array.from(all)) {
    const className = getClassName(el)
    if (classes.every((c) => className.includes(c))) {
      return el as HTMLElement
    }
  }
  return null
}

async function renderAndHydrate() {
  const result = render(<App />)
  await waitFor(() => {
    expect(result.container.querySelector('.animate-spin')).not.toBeInTheDocument()
  })
  return result
}

describe('App responsive layout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders desktop sidebar with hidden md:flex and w-[360px]', async () => {
    const { container } = await renderAndHydrate()
    const sidebar = findElementByClasses(container, ['hidden', 'md:flex', 'w-[360px]'])
    expect(sidebar).toBeTruthy()
  })

  it('renders mobile bottom sheet with block md:hidden and bottom-14', async () => {
    const { container } = await renderAndHydrate()
    const sheet = findElementByClasses(container, ['block', 'md:hidden', 'bottom-14'])
    expect(sheet).toBeTruthy()
  })

  it('renders bottom sheet drag handle with aria-label', async () => {
    await renderAndHydrate()
    const handle = screen.getByLabelText('展开或收起地点列表')
    expect(handle).toBeTruthy()
  })

  it('cycles sheet state collapsed -> peek -> expanded -> collapsed on handle click', async () => {
    const { container } = await renderAndHydrate()
    const handle = screen.getByLabelText('展开或收起地点列表')

    // Initial state should be peek (h-60)
    let sheet = findElementByClasses(container, ['block', 'md:hidden', 'bottom-14'])
    expect(sheet).toBeTruthy()
    const initialHeight = sheet?.className
    expect(initialHeight).toContain('h-60')

    // Click 1: peek -> expanded (h-[90vh])
    fireEvent.click(handle)
    sheet = findElementByClasses(container, ['block', 'md:hidden', 'bottom-14'])
    expect(sheet?.className).toContain('h-[90vh]')

    // Click 2: expanded -> collapsed (h-12)
    fireEvent.click(handle)
    sheet = findElementByClasses(container, ['block', 'md:hidden', 'bottom-14'])
    expect(sheet?.className).toContain('h-12')

    // Click 3: collapsed -> peek (h-60)
    fireEvent.click(handle)
    sheet = findElementByClasses(container, ['block', 'md:hidden', 'bottom-14'])
    expect(sheet?.className).toContain('h-60')
  })

  it('renders mobile bottom action bar with fixed bottom-0 and md:hidden', async () => {
    const { container } = await renderAndHydrate()
    const bar = findElementByClasses(container, ['fixed', 'bottom-0', 'md:hidden'])
    expect(bar).toBeTruthy()
  })

  it('renders bottom action bar buttons with min-h-[44px] and min-w-[44px]', async () => {
    const { container } = await renderAndHydrate()
    const bar = findElementByClasses(container, ['fixed', 'bottom-0', 'md:hidden'])
    expect(bar).toBeTruthy()
    const buttons = bar!.querySelectorAll('button')
    let hasTouchTarget = false
    buttons.forEach((btn) => {
      const cls = (btn as HTMLElement).className || ''
      if (cls.includes('min-h-[44px]') || cls.includes('min-w-[44px]') || cls.includes('h-11') || cls.includes('w-11')) {
        hasTouchTarget = true
      }
    })
    expect(hasTouchTarget).toBe(true)
  })

  it('renders narrow-screen text toggle with min-[360px]:inline', async () => {
    const { container } = await renderAndHydrate()
    const bar = findElementByClasses(container, ['fixed', 'bottom-0', 'md:hidden'])
    expect(bar).toBeTruthy()
    const spans = bar!.querySelectorAll('span')
    let hasToggle = false
    spans.forEach((span) => {
      const cls = (span as HTMLElement).className || ''
      if (cls.includes('min-[360px]:inline')) {
        hasToggle = true
      }
    })
    expect(hasToggle).toBe(true)
  })

  it('renders export button inside mobile bottom action bar (not floating on map)', async () => {
    const { container } = await renderAndHydrate()
    const bar = findElementByClasses(container, ['fixed', 'bottom-0', 'md:hidden'])
    expect(bar).toBeTruthy()
    expect(bar!.textContent).toContain('导出')
    const main = findElementByClasses(container, ['md:static', 'md:flex-1'])
    expect(main).toBeTruthy()
    const floatingBtn = main!.querySelector('button')
    if (floatingBtn) {
      const cls = (floatingBtn as HTMLElement).className || ''
      expect(cls).toContain('md:flex')
    }
  })

  it('renders text input modal wrapper with mobile full-screen classes', async () => {
    const { container } = await renderAndHydrate()
    const bar = findElementByClasses(container, ['fixed', 'bottom-0', 'md:hidden'])
    expect(bar).toBeTruthy()
    const plusBtn = bar!.querySelector('button[class*="rounded-full"]')
    expect(plusBtn).toBeTruthy()
    fireEvent.click(plusBtn!)

    const modal = findElementByClasses(container, ['w-full', 'h-full', 'rounded-none'])
    expect(modal).toBeTruthy()
    expect(modal!.className).toContain('md:rounded-xl')
    expect(modal!.className).toContain('md:max-w-2xl')
  })

  it('renders save success toast at root level with fixed positioning', async () => {
    const { container } = await renderAndHydrate()
    // Trigger save to show toast
    const bar = findElementByClasses(container, ['fixed', 'bottom-0', 'md:hidden'])
    expect(bar).toBeTruthy()
    const saveBtn = Array.from(bar!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('保存')
    )
    expect(saveBtn).toBeTruthy()
    fireEvent.click(saveBtn!)

    await waitFor(() => {
      const allDivs = container.querySelectorAll('div')
      let hasToast = false
      allDivs.forEach((div) => {
        const cls = getClassName(div)
        if (cls.includes('fixed') && cls.includes('bottom-20') && cls.includes('z-50')) {
          hasToast = true
        }
      })
      expect(hasToast).toBe(true)
    })
  })
})
