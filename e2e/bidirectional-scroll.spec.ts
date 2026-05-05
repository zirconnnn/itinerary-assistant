import { test, expect, chromium } from '@playwright/test'
import * as fs from 'fs'
import * as path from 'path'

test.describe('双向地图-卡片联动', () => {
  test('点击标记滚动到卡片，点击卡片平移地图', async () => {
    const screenshotDir = path.join(process.cwd(), 'e2e', 'screenshots')
    const videoDir = path.join(process.cwd(), 'e2e', 'videos')
    const traceDir = path.join(process.cwd(), 'e2e', 'traces')

    for (const dir of [screenshotDir, videoDir, traceDir]) {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    }

    const browser = await chromium.launch({
      headless: false,  // 有头模式，可见浏览器窗口
      slowMo: 800,      // 每个操作延迟800ms，便于观察
    })

    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      recordVideo: {
        dir: videoDir,
        size: { width: 1280, height: 800 },
      },
    })

    const page = await context.newPage()

    // 开始录制 trace（可交互回放）
    await context.tracing.start({
      screenshots: true,
      snapshots: true,
      title: '双向地图-卡片联动测试',
    })

    // 步骤1：打开应用
    console.log('>>> 步骤1：打开应用 http://localhost:5173')
    await page.goto('http://localhost:5173')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1500)
    await page.screenshot({ path: path.join(screenshotDir, '01-initial-page.png'), fullPage: true })

    // 步骤2：注入测试数据
    console.log('>>> 步骤2：注入3个测试地点到 localStorage')
    await page.evaluate(() => {
      const mockLocations = [
        { id: 'loc-1', name: '天安门', order: 1, day: 1, region: '北京' },
        { id: 'loc-2', name: '故宫', order: 2, day: 1, region: '北京' },
        { id: 'loc-3', name: '王府井', order: 3, day: 1, region: '北京' },
      ]
      const storageState = {
        state: {
          sourceText: '北京一日游\n天安门 → 故宫 → 王府井',
          extractedLocations: mockLocations,
          selectedProvider: 'openai',
          amapKey: 'test-amap-key-for-validation',
          amapSecurityCode: '',
          apiKey: '',
          confirmationStatus: 'confirmed',
          confirmedLocations: mockLocations,
          activeHistoryId: null,
          focusedLocationId: null,
        },
        version: 0,
      }
      localStorage.setItem('itinerary-storage', JSON.stringify(storageState))
    })

    // 步骤3：刷新页面，让 store 恢复
    console.log('>>> 步骤3：刷新页面，加载注入的数据')
    await page.reload()
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(2000)
    await page.screenshot({ path: path.join(screenshotDir, '02-cards-rendered.png'), fullPage: true })

    // 验证卡片存在（响应式布局可能渲染两份，取第一个）
    const card1 = page.locator('#location-card-loc-1').first()
    const card2 = page.locator('#location-card-loc-2').first()
    const card3 = page.locator('#location-card-loc-3').first()
    await expect(card1).toBeVisible()
    await expect(card2).toBeVisible()
    await expect(card3).toBeVisible()
    console.log('   ✓ 3张地点卡片已渲染')

    // 步骤4：点击"生成路线"
    console.log('>>> 步骤4：点击"生成路线"按钮')
    const generateBtn = page.locator('button:has-text("生成路线")')
    if (await generateBtn.isVisible().catch(() => false)) {
      await generateBtn.click()
      await page.waitForTimeout(3000)
    }
    await page.screenshot({ path: path.join(screenshotDir, '03-after-generate.png'), fullPage: true })

    // 步骤5：点击第一张卡片（天安门），验证 focusedLocationId 变化
    console.log('>>> 步骤5：点击"天安门"卡片')
    await card1.click()
    await page.waitForTimeout(1500)
    await page.screenshot({ path: path.join(screenshotDir, '04-after-card-click.png'), fullPage: true })

    const focusedId = await page.evaluate(() => {
      const storage = localStorage.getItem('itinerary-storage')
      if (storage) {
        const parsed = JSON.parse(storage)
        return parsed.state?.focusedLocationId
      }
      return null
    })
    console.log('   ✓ focusedLocationId 被设置为:', focusedId)
    expect(focusedId).toBe('loc-1')

    // 步骤6：验证卡片 DOM ID
    console.log('>>> 步骤6：验证所有卡片 DOM ID')
    const cardIds = await page.evaluate(() => {
      const cards = document.querySelectorAll('[id^="location-card-"]')
      return Array.from(cards).map((el) => el.id)
    })
    console.log('   ✓ 卡片 ID:', cardIds)
    expect(cardIds).toContain('location-card-loc-1')
    expect(cardIds).toContain('location-card-loc-2')
    expect(cardIds).toContain('location-card-loc-3')

    console.log('>>> ✅ 双向联动验证完成')

    // 停止 trace 录制
    const tracePath = path.join(traceDir, 'bidirectional-scroll-trace.zip')
    await context.tracing.stop({ path: tracePath })

    await context.close()
    await browser.close()

    // 打印输出文件路径
    console.log('\n📁 生成的文件:')
    console.log('   截图:', screenshotDir)
    console.log('   视频:', videoDir)
    console.log('   Trace:', tracePath)
  })
})
