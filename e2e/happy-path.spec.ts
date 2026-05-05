import { test, expect } from '@playwright/test'

/**
 * 主流程 E2E 测试：粘贴攻略 → AI 提取 → 确认地点 → 生成路线 → 保存历史
 *
 * 环境要求：
 * - E2E_LLM_API_KEY=sk-...     (Claude 或 OpenAI API Key)
 * - E2E_LLM_PROVIDER=anthropic | openai
 * - E2E_AMAP_KEY=...           (高德地图 Key)
 * - E2E_AMAP_SECURITY_CODE=... (可选)
 */

const TEST_TEXT = '北京一日游攻略：\n上午参观天安门广场，然后步行去故宫博物院，\n下午逛王府井步行街，晚上去前门大街吃烤鸭。'

function buildStorageState() {
  return {
    state: {
      sourceText: '',
      extractedLocations: null,
      selectedProvider: (process.env.E2E_LLM_PROVIDER || 'anthropic').toLowerCase() as any,
      amapKey: process.env.E2E_AMAP_KEY || '',
      amapSecurityCode: process.env.E2E_AMAP_SECURITY_CODE || '',
      apiKey: process.env.E2E_LLM_API_KEY || '',
      confirmationStatus: 'idle',
      confirmedLocations: null,
      activeHistoryId: null,
      focusedLocationId: null,
      selectedDay: null,
    },
    version: 0,
  }
}

test.describe.configure({ mode: 'serial' })

test.describe('主流程 Happy Path', () => {
  test('完整流程：粘贴 → 提取 → 确认 → 生成路线 → 保存', async ({ page }) => {
    // 捕获浏览器错误日志
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.log(`[PAGE ERROR] ${msg.text()}`)
    })
    page.on('pageerror', (err) => console.log(`[PAGE EXCEPTION] ${err.message}`))

    // 前置检查：环境变量
    const apiKey = process.env.E2E_LLM_API_KEY
    const amapKey = process.env.E2E_AMAP_KEY
    test.skip(!apiKey, '跳过：未配置 E2E_LLM_API_KEY')
    test.skip(!amapKey, '跳过：未配置 E2E_AMAP_KEY')

    // 1. 打开应用并注入 API Key
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await page.evaluate((state) => {
      localStorage.setItem('itinerary-storage', JSON.stringify(state))
    }, buildStorageState())

    // 刷新以加载注入的 state
    await page.reload()
    await page.waitForTimeout(1_500)

    // 2. 点击 + 号打开输入面板
    await page.getByRole('button', { name: '新建攻略' }).click()
    await expect(page.getByPlaceholder(/在此粘贴你的旅游攻略/).first()).toBeVisible()

    // 3. 粘贴攻略文本
    await page.getByPlaceholder(/在此粘贴你的旅游攻略/).first().fill(TEST_TEXT)
    await expect(page.getByRole('button', { name: '提取地点' })).toBeEnabled()

    // 4. 点击提取（AI 调用，可能耗时较长）
    await page.getByRole('button', { name: '提取地点' }).click()

    // 等待提取完成：卡片出现（最长 60 秒）
    await expect(page.locator('[id^="location-card-"]').filter({ visible: true }).first()).toBeVisible({ timeout: 60_000 })

    // 截图：提取完成后的卡片列表
    await page.screenshot({ path: 'e2e/screenshots/01-extracted.png' })

    // 验证地点名称包含预期内容（AI 可能返回略有差异的名称，用模糊匹配）
    const cardTexts = await page.locator('[id^="location-card-"]').allInnerTexts()
    const combined = cardTexts.join(' ')
    expect(combined).toMatch(/天安门|故宫|王府井|前门/)

    // 5. 点击「生成」按钮
    await page.getByRole('button', { name: '生成' }).click()

    // 等待地图渲染（高德 API 调用 + 路线规划）
    await page.waitForTimeout(5_000)

    // 截图：地图渲染后
    await page.screenshot({ path: 'e2e/screenshots/02-route-generated.png' })

    // 验证地图容器存在
    await expect(page.locator('.amap-maps')).toBeVisible()

    // 验证地图标记已渲染（自定义 content marker，检查特定 DOM 结构）
    await page.waitForTimeout(5_000)
    const markerCount = await page.locator('.amap-marker, [class*="amap-marker"]').count()
    if (markerCount === 0) {
      // 备选：检查地图容器内是否有圆点序号元素（自定义 marker 内容）
      const customMarkerCount = await page.locator('div[style*="border-radius:9999px"]').count()
      expect(customMarkerCount).toBeGreaterThanOrEqual(1)
    }

    // 6. 点击「保存」
    await page.getByRole('button', { name: '保存' }).click()

    // 验证保存成功提示
    await expect(page.getByText(/保存成功|已保存/)).toBeVisible({ timeout: 3_000 })

    // 7. 验证历史记录里有数据
    await page.getByRole('button', { name: '历史' }).click()
    await expect(page.getByText('北京一日游攻略：')).toBeVisible({ timeout: 3_000 })

    // 截图：历史记录面板
    await page.screenshot({ path: 'e2e/screenshots/03-history-saved.png' })
  })
})
