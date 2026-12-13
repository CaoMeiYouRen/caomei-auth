import { type Locator, type Page, expect } from '@playwright/test'

/**
 * 视觉基线（参考态）公共辅助。
 *
 * 依据 docs/design/governance/2026-11-08-visual-baseline-harness.md：
 * - 主题以 `localStorage` 显式注入，不依赖系统 `prefers-color-scheme`，避免 CI 与本地默认色偏好差异；
 * - 截图前等待网络空闲与字体就绪，动画由配置层 `animations: 'disabled'` 关闭；
 * - 动态区域统一以 `[data-visual-mask]` 显式遮蔽，不依赖像素容差兜底。
 */

export type VisualTheme = 'light' | 'dark'

/** 应用主题由 `useAppTheme` 的 `useColorMode` 驱动，storageKey 为 VueUse 默认值。 */
export const THEME_STORAGE_KEY = 'vueuse-color-scheme'

/** 以确定性方式设置主题；必须在 `page.goto` 之前调用。 */
export async function applyTheme(page: Page, theme: VisualTheme): Promise<void> {
    await page.addInitScript(([key, value]) => {
        window.localStorage.setItem(key, value)
    }, [THEME_STORAGE_KEY, theme] as const)
}

/**
 * 模拟系统配色偏好（阶段 30 S04）。
 *
 * 与 `applyTheme` 组合使用，覆盖「显式主题 + 相反系统偏好」交叉：
 * 应用应始终以显式选择为准，系统 `prefers-color-scheme` 只在 `auto` 下生效。
 */
export async function emulateSystemColorScheme(page: Page, scheme: VisualTheme): Promise<void> {
    await page.emulateMedia({ colorScheme: scheme })
}

/** 等待页面渲染稳定：网络空闲 + 字体就绪。 */
export async function waitForVisualStable(page: Page): Promise<void> {
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {
        // 认证页可能加载第三方脚本（统计 / 错误监控），networkidle 不保证达成；
        // 字体与显式可见性断言仍能保证渲染稳定，故此处不硬失败。
    })
    await page.evaluate(async () => {
        await document.fonts?.ready
    })
}

/** 动态区域掩码：所有标记了 `data-visual-mask` 的元素。 */
export function dynamicMask(page: Page): Locator[] {
    return [page.locator('[data-visual-mask]')]
}

/** 断言页面没有横向溢出：各视口基线的通用验收项。 */
export async function expectNoHorizontalOverflow(page: Page, message = '页面出现横向溢出'): Promise<void> {
    const result = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
        if (overflow <= 1) {
            return { overflow, offenders: [] as string[] }
        }
        const limit = document.documentElement.clientWidth
        const offenders = [...document.querySelectorAll('body *')]
            .map((element) => {
                const rect = element.getBoundingClientRect()
                const className = typeof element.className === 'string' ? element.className : ''
                return {
                    tag: element.tagName.toLowerCase(),
                    className,
                    text: (element.textContent ?? '').trim().replace(/\s+/gu, ' ').slice(0, 40),
                    right: Math.round(rect.right),
                    width: Math.round(rect.width),
                }
            })
            .filter((item) => item.width > 0 && item.right > limit + 1)
            .slice(0, 8)
            .map((item) => `${item.tag}.${item.className} right=${item.right} width=${item.width} text="${item.text}"`)
        return { overflow, offenders }
    })
    expect(result.overflow, `${message}${result.offenders.length ? `；越界元素：${result.offenders.join(' | ')}` : ''}`).toBeLessThanOrEqual(1)
}

/** 对整页（viewport）截图并比对，自动应用动态区域掩码。 */
export async function expectPageScreenshot(page: Page, name: string, extraMasks: Locator[] = []): Promise<void> {
    const snapshot = name.endsWith('.png') || name.endsWith('.webp') ? name : `${name}.png`
    await expect(page).toHaveScreenshot(snapshot, { mask: [...dynamicMask(page), ...extraMasks] })
}
