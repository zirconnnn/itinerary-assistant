import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

/**
 * Playwright E2E 配置
 *
 * 环境变量：
 * - E2E_LLM_API_KEY       LLM API Key
 * - E2E_LLM_PROVIDER      anthropic | openai
 * - E2E_AMAP_KEY          高德地图 Key
 * - E2E_AMAP_SECURITY_CODE 高德安全密钥（可选）
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false, // 串行执行，避免多个测试同时调 API
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1, // 单 worker，避免 API 限流和 localStorage 冲突
  reporter: 'list',
  timeout: 120_000, // 2 分钟：AI 提取可能较慢
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    actionTimeout: 10_000,
    navigationTimeout: 10_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 13'] },
    },
  ],
})
