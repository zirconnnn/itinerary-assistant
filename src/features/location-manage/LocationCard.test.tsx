import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LocationCard } from './LocationCard'

describe('LocationCard', () => {
  const baseLocation = {
    id: 'loc-1',
    name: '大理古城',
    order: 1,
    day: 1,
    region: '云南大理',
  }

  it('renders sequence badge with default blue color when dayColor is not provided', () => {
    render(
      <LocationCard
        location={baseLocation}
        onSave={vi.fn()}
        onDelete={vi.fn()}
      />
    )
    const badge = screen.getByText('1')
    expect(badge.style.backgroundColor).toBe('rgb(37, 99, 235)')
  })

  it('renders sequence badge with provided dayColor', () => {
    render(
      <LocationCard
        location={{ ...baseLocation, day: 2, order: 2 }}
        dayColor="#10B981"
        onSave={vi.fn()}
        onDelete={vi.fn()}
      />
    )
    const badge = screen.getByText('2')
    expect(badge.style.backgroundColor).toBe('rgb(16, 185, 129)')
  })

  it('applies overlay ring with dayColor when isOverlay is true', () => {
    const { container } = render(
      <LocationCard
        location={baseLocation}
        dayColor="#F59E0B"
        isOverlay={true}
        onSave={vi.fn()}
        onDelete={vi.fn()}
      />
    )
    const li = container.querySelector('li')
    expect(li?.style.boxShadow).toBe('0 0 0 2px #F59E0B')
  })

  it('triggers onSave when editing and pressing Enter', () => {
    const onSave = vi.fn()
    render(
      <LocationCard
        location={baseLocation}
        onSave={onSave}
        onDelete={vi.fn()}
      />
    )
    const nameButton = screen.getByText('大理古城')
    fireEvent.click(nameButton)
    const input = screen.getByDisplayValue('大理古城')
    fireEvent.change(input, { target: { value: '洱海' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSave).toHaveBeenCalledWith('洱海')
  })

  it('triggers onDelete when delete button is clicked', () => {
    const onDelete = vi.fn()
    render(
      <LocationCard
        location={baseLocation}
        onSave={vi.fn()}
        onDelete={onDelete}
      />
    )
    const deleteButton = screen.getByLabelText('删除')
    fireEvent.click(deleteButton)
    expect(onDelete).toHaveBeenCalled()
  })
})
