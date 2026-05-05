import { test, expect } from '@playwright/test'

/**
 * 移动端响应式基础验证
 */

test.describe('移动端响应式', () => {
  test.use({ viewport: { width: 375, height: 812 } }) // iPhone SE / 13 mini 尺寸

  test('移动端底部操作栏和地图正常显示', async ({ page }) => {
    const amapKey = process.env.E2E_AMAP_KEY
    test.skip(!amapKey, '跳过：未配置 E2E_AMAP_KEY')

    // 注入已确认的状态
    const mockLocations = [
      { id: 'loc-1', name: '天安门', order: 1, day: 1, region: '北京' },
      { id: 'loc-2', name: '故宫', order: 2, day: 1, region: '北京' },
    ]

    const storageState = {
      state: {
        sourceText: '北京游',
        extractedLocations: mockLocations,
        selectedProvider: 'openai',
        amapKey,
        amapSecurityCode: '',
        apiKey: '',
        confirmationStatus: 'confirmed',
        confirmedLocations: mockLocations,
        activeHistoryId: null,
        focusedLocationId: null,
        selectedDay: 1,
      },
      version: 0,
    }

    await page.goto('/')
    await page.evaluate((state) => {
      localStorage.setItem('itinerary-storage', JSON.stringify(state))
    }, storageState)

    await page.reload()
    await page.waitForTimeout(2_000)

    // 截图：移动端整体布局
    await page.screenshot({ path: 'e2e/screenshots/05-mobile-375.png', fullPage: false })

    // 验证地图可见
    await expect(page.locator('.amap-maps')).toBeVisible()

    // 验证底部操作栏存在（移动端应该有 5 个按钮：新建、历史、设置、保存、生成）
    const actionBar = page.locator('div').filter({ hasText: /保存|生成|历史/ }).first()
    await expect(actionBar).toBeVisible()

    // 验证「生成」按钮可见且可点击
    const generateBtn = page.getByRole('button', { name: '生成' })
    await expect(generateBtn).toBeVisible()

    // 验证地点卡片存在（响应式布局渲染两份，取可见的那份）
    await expect(page.locator('[id^="location-card-"]').filter({ visible: true }).first()).toBeVisible()
  })
})
