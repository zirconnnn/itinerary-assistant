import '@testing-library/jest-dom'
import { vi } from 'vitest'

const localStorageStore = new Map<string, string>()

const localStorageMock = {
  getItem: vi.fn((key: string) => localStorageStore.get(key) ?? null),
  setItem: vi.fn((key: string, value: string) => localStorageStore.set(key, value)),
  removeItem: vi.fn((key: string) => localStorageStore.delete(key)),
  clear: vi.fn(() => localStorageStore.clear()),
  length: 0,
  key: vi.fn(() => null),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

beforeEach(() => {
  localStorageStore.clear()
  vi.clearAllMocks()
})
