import { expect, test } from '@playwright/test'
import { applyTheme, waitForVisualStable } from '../helpers/visual'

/**
 * caomei-ui 1.5.0 起，`CaomeiButton` 在未启用内建提示时根节点恢复为 `<button>`。
 *
 * 1.4.0 期间为「父组件 scoped id 落不到根节点」写的 `:deep()` / `!important` 已删除，
 * 这里用计算样式锁定覆盖确实命中根类，避免再次退化成「库 token 恰好等值」的假绿。
 */

interface ButtonStyle {
    tagName: string
    display: string
    borderColor: string
    backgroundColor: string
    width: number
    parentWidth: number
}

async function readButtonStyle(locator: import('@playwright/test').Locator): Promise<ButtonStyle> {
    return locator.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
            tagName: element.tagName,
            display: style.display,
            borderColor: style.borderTopColor,
            backgroundColor: style.backgroundColor,
            width: element.getBoundingClientRect().width,
            parentWidth: element.parentElement?.getBoundingClientRect().width ?? 0,
        }
    })
}

for (const theme of ['light', 'dark'] as const) {
    test(`登录社交按钮覆盖生效（${theme}）`, async ({ page }) => {
        await applyTheme(page, theme)
        await page.goto('/login', { waitUntil: 'domcontentloaded' })
        await waitForVisualStable(page)
        if (theme === 'dark') {
            await expect(page.locator('html')).toHaveClass(/dark/u)
        } else {
            await expect(page.locator('html')).not.toHaveClass(/dark/u)
        }

        const socialButton = page.locator('.social-login .social-btn').first()
        await expect(socialButton).toBeVisible()

        const style = await readButtonStyle(socialButton)
        /* 根节点即原生按钮：scoped 根类规则可直接命中，不再依赖 :deep() */
        expect(style.tagName).toBe('BUTTON')
        /* 项目规则把库默认的 inline-flex 改为块级 flex，末项 margin 正常塌陷 */
        expect(style.display).toBe('flex')
        expect(Math.abs(style.width - style.parentWidth)).toBeLessThanOrEqual(1)

        if (theme === 'light') {
            expect(style.backgroundColor).toBe('rgb(255, 255, 255)')
            expect(style.borderColor).toBe('rgb(226, 232, 240)')

            /* 浅色 hover 仍需保持既有浅灰边框，不能被库内 0,4,0 的 hover 混色规则接管 */
            await page.addStyleTag({ content: '.social-btn { transition: none !important; }' })
            await socialButton.hover()
            await expect.poll(() => socialButton.evaluate((element) => getComputedStyle(element).borderTopColor)).toBe('rgb(226, 232, 240)')
        } else {
            expect(style.backgroundColor).toBe('rgb(30, 30, 30)')
            expect(style.borderColor).toBe('rgb(55, 65, 81)')
        }
    })

    test(`主题切换按钮根节点与配色（${theme}）`, async ({ page }) => {
        await applyTheme(page, theme)
        await page.goto('/login', { waitUntil: 'domcontentloaded' })
        await waitForVisualStable(page)
        if (theme === 'dark') {
            await expect(page.locator('html')).toHaveClass(/dark/u)
        } else {
            await expect(page.locator('html')).not.toHaveClass(/dark/u)
        }

        const button = page.locator('.theme-toggle button')
        await expect(button).toBeVisible()

        const style = await readButtonStyle(button)
        expect(style.tagName).toBe('BUTTON')
        expect(style.width).toBeCloseTo(44, 0)
        expect(await button.evaluate((element) => getComputedStyle(element).borderRadius)).toBe('50%')
        expect(style.backgroundColor).toBe(theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(31, 41, 55)')
        expect(await button.evaluate((element) => getComputedStyle(element).color)).toBe(theme === 'light' ? 'rgb(230, 57, 70)' : 'rgb(251, 191, 36)')
    })
}

test('登录方式 Tab 使用 wrap 换行且不横向溢出', async ({ page }) => {
    await applyTheme(page, 'light')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/login', { waitUntil: 'domcontentloaded' })
    await waitForVisualStable(page)

    const methodButtons = page.locator('.login-btn .login-methods .caomei-button')
    await expect(methodButtons.first()).toBeVisible()
    const count = await methodButtons.count()
    for (let index = 0; index < count; index += 1) {
        const button = methodButtons.nth(index)
        await expect(button).toHaveClass(/caomei-button--wrap/u)
        const content = button.locator('.caomei-button__content')
        expect(await content.evaluate((element) => getComputedStyle(element).whiteSpace)).toBe('normal')
        expect(await content.evaluate((element) => getComputedStyle(element).overflowWrap)).toBe('anywhere')
    }

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, '登录页在 390 宽度出现横向溢出').toBeLessThanOrEqual(1)
})
