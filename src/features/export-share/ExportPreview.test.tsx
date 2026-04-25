import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { useRef } from 'react'
import { ExportPreview } from './ExportPreview'

function TestWrapper(props: Omit<React.ComponentProps<typeof ExportPreview>, 'exportRef'>) {
  const exportRef = useRef<HTMLDivElement>(null)
  return <ExportPreview {...props} exportRef={exportRef} />
}

describe('ExportPreview', () => {
  it('renders 720x1280 for 9:16 ratio', () => {
    const { container } = render(
      <TestWrapper
        ratio="9:16"
        title="Test"
        dayCount={3}
        mapContainerRef={{ current: null }}
      />
    )
    const el = container.firstChild as HTMLElement
    expect(el.style.width).toBe('720px')
    expect(el.style.height).toBe('1280px')
  })

  it('renders 1080x1080 for 1:1 ratio', () => {
    const { container } = render(
      <TestWrapper
        ratio="1:1"
        title="Test"
        dayCount={3}
        mapContainerRef={{ current: null }}
      />
    )
    const el = container.firstChild as HTMLElement
    expect(el.style.width).toBe('1080px')
    expect(el.style.height).toBe('1080px')
  })

  it('shows title and dayCount overlay', () => {
    const { getByText } = render(
      <TestWrapper
        ratio="9:16"
        title="Beijing Trip"
        dayCount={5}
        mapContainerRef={{ current: null }}
      />
    )
    expect(getByText('Beijing Trip')).toBeInTheDocument()
    expect(getByText('共 5 天')).toBeInTheDocument()
  })
})
