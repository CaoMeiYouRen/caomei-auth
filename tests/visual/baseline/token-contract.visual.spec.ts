import { expect, test, type Page } from '@playwright/test'
import { useAdminSession } from '../helpers/admin-session'
import { applyTheme, waitForVisualStable, type VisualTheme } from '../helpers/visual'

/**
 * 阶段 22 M2.1：关键 token / 组件计算样式断言（D91）。
 *
 * 为什么需要这一层：像素门禁的 `threshold: 0.2` + `maxDiffPixels: 200` 会放过
 * 「大面积但低幅度」的纯色漂移（backlog 记录过 `#18181b → #1e1e1e` 不被捕获）。
 * 这里只锁语义值——token 解出的最终颜色 / 关键几何——不断言整段 CSS 字符串，
 * 样式重构只要语义不变就不会红；token 被改成别的颜色则必然失败。
 */

const ADMIN_SURFACE: Record<VisualTheme, string> = {
    light: 'rgb(255, 255, 255)',
    dark: 'rgb(30, 30, 30)',
}

const ADMIN_BORDER: Record<VisualTheme, string> = {
    light: 'rgb(226, 232, 240)',
    dark: 'rgb(55, 65, 81)',
}

/* 文字承载主色：保证白字 / 浅底 ≥ 4.5:1 */
const PRIMARY = 'rgb(209, 47, 58)'

/** 把任意合法颜色写法（hex / rgb / 命名色）经浏览器解析为 rgb 三元组 */
async function resolveCssColor(page: Page, value: string): Promise<[number, number, number]> {
    const resolved = await page.evaluate((color) => {
        const probe = document.createElement('span')
        probe.style.color = color
        document.body.append(probe)
        const computed = getComputedStyle(probe).color
        probe.remove()
        return computed
    }, value)
    return parseRgb(resolved)
}

/** 读取 `:root` 上的 CSS 变量原始值（用于确认 token 存在且随主题切换） */
async function readToken(page: Page, name: string): Promise<string> {
    return page.evaluate((token) => getComputedStyle(document.documentElement).getPropertyValue(token).trim(), name)
}

function parseRgb(value: string): [number, number, number] {
    const match = value.match(/rgba?\(([^)]+)\)/u)
    expect(match, `无法解析颜色：${value}`).toBeTruthy()
    const [r, g, b] = match![1]!.split(',').map((part) => Number.parseFloat(part.trim()))
    return [r!, g!, b!]
}

/**
 * 逐通道精确比较。
 *
 * 不做 ±1 容差：hex → rgb 是整数映射，容差会让「差 1 的色值漂移」（正是本套件要拦的目标，
 * 例如 `#1e1e1e → #1e1e1d`）静默通过。透明度单独忽略（计算值可能带 alpha）。
 */
function expectSameColor(actual: string, expected: string, message: string): void {
    expect(parseRgb(actual), `${message}（${actual} vs ${expected}）`).toEqual(parseRgb(expected))
}

for (const theme of ['light', 'dark'] as const) {
    test.describe(`token 契约（${theme}）`, () => {
        test.use({ colorScheme: theme, viewport: { width: 1440, height: 900 } })

        test('Admin 表面 / 边框 token 与语言切换器解析一致', async ({ page }) => {
            await applyTheme(page, theme)
            await page.goto('/login', { waitUntil: 'domcontentloaded' })
            await waitForVisualStable(page)

            /* token 本身钉到设计值：只断言「非空」时，token 改了但组件没消费仍然会绿。
             * 比较的是解析后的颜色而不是书写形态：`#fff` / `#ffffff` / `rgb(255,255,255)` 等价。 */
            const surfaceToken = await readToken(page, '--admin-surface')
            const borderToken = await readToken(page, '--admin-border')
            expect(await resolveCssColor(page, surfaceToken)).toEqual(parseRgb(ADMIN_SURFACE[theme]))
            expect(await resolveCssColor(page, borderToken)).toEqual(parseRgb(ADMIN_BORDER[theme]))

            const trigger = page.locator('.language-switcher__trigger')
            await expect(trigger).toBeVisible()

            const style = await trigger.evaluate((element) => {
                const computed = getComputedStyle(element)
                return {
                    backgroundColor: computed.backgroundColor,
                    borderColor: computed.borderTopColor,
                    borderRadius: computed.borderTopLeftRadius,
                    height: element.getBoundingClientRect().height,
                }
            })

            expectSameColor(style.backgroundColor, ADMIN_SURFACE[theme], '语言切换器背景没有跟随 --admin-surface')
            expectSameColor(style.borderColor, ADMIN_BORDER[theme], '语言切换器边框没有跟随 --admin-border')
            /* 胶囊半径与固定高度是设计语义，不随主题变化 */
            expect(Number.parseFloat(style.borderRadius)).toBeGreaterThanOrEqual(999)
            expect(Math.round(style.height)).toBe(36)
        })

        test('认证页主按钮根节点配色与几何', async ({ page }) => {
            await applyTheme(page, theme)
            await page.goto('/login', { waitUntil: 'domcontentloaded' })
            await waitForVisualStable(page)

            const submit = page.locator('.btn.btn-primary')
            /* 与 DOM 顺序解耦：主按钮在当前页面唯一，且必须是登录提交按钮 */
            await expect(submit).toHaveCount(1)
            await expect(submit).toHaveText('登录')
            await expect(submit).toBeVisible()

            const style = await submit.evaluate((element) => {
                const computed = getComputedStyle(element)
                return {
                    tagName: element.tagName,
                    backgroundColor: computed.backgroundColor,
                    color: computed.color,
                    minHeight: computed.minHeight,
                    borderTopWidth: computed.borderTopWidth,
                    width: element.getBoundingClientRect().width,
                    /* 块级按钮铺满父级的**内容**宽度（父级 padding 以内） */
                    parentContentWidth: element.parentElement
                        ? element.parentElement.clientWidth
                        - Number.parseFloat(getComputedStyle(element.parentElement).paddingLeft)
                        - Number.parseFloat(getComputedStyle(element.parentElement).paddingRight)
                        : 0,
                }
            })

            /* 根节点就是按钮本体（与 scoped 规则落点一致，避免退化为「库 token 恰好等值」的假绿） */
            expect(style.tagName).toBe('BUTTON')
            expectSameColor(style.backgroundColor, PRIMARY, '主按钮背景不再是文字承载主色')
            expectSameColor(style.color, 'rgb(255, 255, 255)', '主按钮文字颜色应为白色')
            expect(parseFloatConversion(style.minHeight)).toBeGreaterThanOrEqual(44)
            expect(parseFloatConversion(style.borderTopWidth)).toBe(0)
            /* 块级铺满父级内容宽度 */
            expect(Math.abs(style.width - style.parentContentWidth)).toBeLessThanOrEqual(1)
        })
    })
}

/** `44px` / `0px` → 数值；关键几何断言不接受空串 */
function parseFloatConversion(value: string): number {
    expect(value).not.toBe('')
    return Number.parseFloat(value)
}

test.describe('暗色正文与链接 token', () => {
    for (const theme of ['light', 'dark'] as const) {
        test(`--text-secondary / --color-primary-text（${theme}）`, async ({ page }) => {
            await applyTheme(page, theme)
            await page.goto('/login', { waitUntil: 'domcontentloaded' })
            await waitForVisualStable(page)

            expect(await readToken(page, '--text-secondary')).toBe(theme === 'dark' ? '#a1a1aa' : '#64748b')
            expect(await readToken(page, '--color-primary-text')).toBe(theme === 'dark' ? '#ff6b6b' : '#d12f3a')
        })
    }
})

test.describe('显式主题优先于系统偏好', () => {
    test('显式浅色 + 系统深色仍使用浅色', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'dark' })
        await applyTheme(page, 'light')
        await page.goto('/login', { waitUntil: 'domcontentloaded' })
        await waitForVisualStable(page)

        await expect(page.locator('html')).not.toHaveClass(/dark/)
        await expect(page.locator('.auth-card')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('light')
    })

    test('显式深色 + 系统浅色仍使用深色', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'light' })
        await applyTheme(page, 'dark')
        await page.goto('/login', { waitUntil: 'domcontentloaded' })
        await waitForVisualStable(page)

        await expect(page.locator('html')).toHaveClass(/dark/)
        await expect(page.locator('.auth-card')).toHaveCSS('background-color', 'rgb(30, 30, 30)')
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('dark')
    })
})

test.describe('Admin 页面 token 消费（浅色 / 暗色）', () => {
    for (const theme of ['light', 'dark'] as const) {
        test(`users / applications 卡片背景跟随 --admin-surface（${theme}）`, async ({ page }) => {
            await useAdminSession(page)
            await applyTheme(page, theme)
            await page.clock.setFixedTime(new Date('2026-06-15T12:00:00+08:00'))

            await page.goto('/admin/users?userId=visual-user-03', { waitUntil: 'domcontentloaded' })
            const usersCard = page.locator('.users-container')
            await expect(usersCard).toBeVisible()
            await waitForVisualStable(page)
            expectSameColor(
                await usersCard.evaluate((element) => getComputedStyle(element).backgroundColor),
                ADMIN_SURFACE[theme],
                'Admin 用户页卡片背景没有跟随 --admin-surface',
            )

            await page.goto('/admin/oauth/applications', { waitUntil: 'domcontentloaded' })
            const clientsCard = page.locator('.clients-container')
            await expect(clientsCard).toBeVisible()
            await waitForVisualStable(page)
            expectSameColor(
                await clientsCard.evaluate((element) => getComputedStyle(element).backgroundColor),
                ADMIN_SURFACE[theme],
                'Admin 应用页卡片背景没有跟随 --admin-surface',
            )
        })
    }
})
