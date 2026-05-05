import { test, expect } from '@playwright/test'

/**
 * 历史记录重载测试（验证 SAVE-03 修复）
 * 保存的路线重新加载后，地图应该直接渲染，不需要再次点击「生成」
 */

test.describe('历史记录重载', () => {
  test('保存后刷新页面 → 从历史加载 → 地图直接显示', async ({ page }) => {
    const amapKey = process.env.E2E_AMAP_KEY
    test.skip(!amapKey, '跳过：未配置 E2E_AMAP_KEY')

    // 直接注入已确认的完整状态（模拟用户之前已完成提取和确认）
    const mockLocations = [
      { id: 'loc-1', name: '天安门', order: 1, day: 1, region: '北京' },
      { id: 'loc-2', name: '故宫', order: 2, day: 1, region: '北京' },
      { id: 'loc-3', name: '王府井', order: 3, day: 1, region: '北京' },
    ]

    const storageState = {
      state: {
        sourceText: '北京一日游',
        extractedLocations: mockLocations,
        selectedProvider: 'openai',
        amapKey,
        amapSecurityCode: process.env.E2E_AMAP_SECURITY_CODE || '',
        apiKey: process.env.E2E_LLM_API_KEY || '',
        confirmationStatus: 'confirmed',
        confirmedLocations: mockLocations,
        activeHistoryId: 'hist-test-1',
        focusedLocationId: null,
        selectedDay: 1,
      },
      version: 0,
    }

    // 同时注入 history store
    const historyState = {
      state: {
        history: [
          {
            id: 'hist-test-1',
            title: '北京一日游',
            createdAt: Date.now(),
            sourceText: '北京一日游',
            extractedLocations: mockLocations,
            selectedDay: 1,
          },
        ],
      },
      version: 0,
    }

    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await page.evaluate((data) => {
      localStorage.setItem('itinerary-storage', JSON.stringify(data.storage))
      localStorage.setItem('itinerary-history', JSON.stringify(data.history))
    }, { storage: storageState, history: historyState })

    await page.reload()
    await page.waitForTimeout(3_000)

    // 截图：加载后的状态
    await page.screenshot({ path: 'e2e/screenshots/04-history-reload.png' })

    // 验证：地点卡片直接可见（响应式布局双份渲染，共6张，取可见的3张）
    await expect(page.locator('[id^="location-card-"]').filter({ visible: true })).toHaveCount(3)

    // 验证：地图已渲染
    await expect(page.locator('.amap-maps')).toBeVisible()

    // 验证：地图上有标记点
    const markerCount = await page.locator('.amap-marker').count()
    expect(markerCount).toBeGreaterThanOrEqual(3)

    // 验证：底部「生成」按钮存在且可点击（confirmed 后仍然 enabled）
    const generateBtn = page.getByRole('button', { name: '生成' }).first()
    await expect(generateBtn).toBeEnabled()
  })
})
