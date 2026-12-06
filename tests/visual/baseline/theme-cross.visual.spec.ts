import { expect, test } from '@playwright/test'
import { applyTheme, emulateSystemColorScheme, expectPageScreenshot, waitForVisualStable } from '../helpers/visual'

/**
 * 主题交叉基线（阶段 30 S04）。
 *
 * 覆盖「显式主题 ↔ 系统偏好相反」两组交叉，用于捕获 B01 类回归
 * （显式 light 被系统 dark 覆盖 / 反之）。基线在 M4.1 统一重采生成。
 */
const CROSS_CASES = [
    { explicit: 'light', system: 'dark', slug: 'explicit-light-system-dark' },
    { explicit: 'dark', system: 'light', slug: 'explicit-dark-system-light' },
] as const

for (const { explicit, system, slug } of CROSS_CASES) {
    test(`主题交叉：显式 ${explicit} + 系统 ${system}`, async ({ page }) => {
        await emulateSystemColorScheme(page, system)
        await applyTheme(page, explicit)
        await page.goto('/login')
        await waitForVisualStable(page)

        const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
        expect(isDark, `显式 ${explicit} 应优先于系统 ${system}`).toBe(explicit === 'dark')

        await expectPageScreenshot(page, `theme-cross-login-${slug}.png`)
    })
}
