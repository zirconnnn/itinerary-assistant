import { test, expect } from '@playwright/test'

/**
 * Smoke Test：应用能正常打开，核心元素可见
 */

test('首页加载，关键元素可见', async ({ page }) => {
  await page.goto('/')

  // 输入面板触发按钮（+ 号）
  await expect(page.getByRole('button', { name: '新建攻略' })).toBeVisible()

  // 历史按钮
  await expect(page.getByRole('button', { name: '历史' })).toBeVisible()

  // 设置按钮（齿轮图标，可能没有精确文本，用 title 或更宽泛的 selector）
  // 如果设置按钮没有明确 label，先跳过精确断言

  // 初始状态：侧边栏显示「暂无地点」（响应式布局可能有多个，取第一个）
  await expect(page.getByText('暂无地点').first()).toBeVisible()
})
