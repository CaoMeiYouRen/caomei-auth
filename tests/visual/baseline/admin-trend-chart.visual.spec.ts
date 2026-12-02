import { expect, test } from '@playwright/test'
import { applyTheme, waitForVisualStable, type VisualTheme } from '../helpers/visual'
import { useAdminSession } from '../helpers/admin-session'

/**
 * 趋势图迁移前基线（阶段 26 M1.1）。
 *
 * 图表数据来自 `/api/admin/logs/stats`，直接截页面会受登录事件夹具与「当天」口径影响；
 * 这里在浏览器侧把 `trend` 替换为固定序列，再截 `.trend-chart` 元素，保证可复算。
 * 动画在 reduced-motion 下关闭，避免截图时机差一帧。
 */
const FIXED_TREND = [
    { date: '2026-06-01', count: 3 },
    { date: '2026-06-02', count: 7 },
    { date: '2026-06-03', count: 2 },
    { date: '2026-06-04', count: 9 },
    { date: '2026-06-05', count: 5 },
    { date: '2026-06-06', count: 1 },
    { date: '2026-06-07', count: 4 },
]

const VIEWPORTS = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'tablet', width: 1024, height: 900 },
] as const

const THEMES: readonly VisualTheme[] = ['light', 'dark']

for (const theme of THEMES) {
    for (const viewport of VIEWPORTS) {
        test(`趋势图基线（${theme} / ${viewport.name}）`, async ({ page }) => {
            await page.setViewportSize({ width: viewport.width, height: viewport.height })
            await page.emulateMedia({ reducedMotion: 'reduce' })
            await applyTheme(page, theme)
            await useAdminSession(page)

            await page.route('**/api/admin/logs/stats*', async (route) => {
                const response = await route.fetch()
                const body = await response.json()
                body.data.trend = FIXED_TREND
                await route.fulfill({ response, json: body })
            })

            await page.goto('/admin/logs')

            const chart = page.locator('.trend-chart')
            await expect(chart.getByRole('heading', { name: '登录趋势' })).toBeVisible()
            await expect(chart.locator('canvas')).toBeVisible()
            await chart.scrollIntoViewIfNeeded()
            await waitForVisualStable(page)
            await page.waitForTimeout(200)

            /* 迁移后兜底：画布必须有实际图形（蓝色折线与文字），避免「空图通过像素比对」 */
            const painted = await chart.locator('canvas').evaluate((canvas) => {
                const context = (canvas as HTMLCanvasElement).getContext('2d')
                if (!context) {
                    return { colored: 0, blue: 0 }
                }
                const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
                let colored = 0
                let blue = 0
                for (let index = 0; index < data.length; index += 4) {
                    const [r, g, b, a] = [data[index]!, data[index + 1]!, data[index + 2]!, data[index + 3]!]
                    if (a > 0 && !(r > 250 && g > 250 && b > 250)) {
                        colored += 1
                        if (b > r + 20 && b > g + 10) {
                            blue += 1
                        }
                    }
                }
                return { colored, blue }
            })
            expect(painted.colored).toBeGreaterThan(1000)
            expect(painted.blue).toBeGreaterThan(200)

            await expect(chart).toHaveScreenshot(`admin-trend-chart-${theme}-${viewport.name}.png`)
        })
    }
}
