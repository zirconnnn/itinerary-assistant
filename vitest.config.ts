import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
  resolve: {
    alias: {
      '@amap/amap-jsapi-loader': path.resolve(__dirname, './src/__mocks__/amap-jsapi-loader.ts'),
    },
  },
})
