import { expect, test, type Page } from '@playwright/test'
import { useAdminSession } from '../helpers/admin-session'
import { applyTheme, waitForVisualStable } from '../helpers/visual'

/**
 * SSO 创建对话框内部滚动区基线（阶段 24 M5.2）。
 *
 * 为什么单独覆盖滚动段：整页首屏基线与元素截图都只截「可视框」，`/admin/sso` 的创建
 * 对话框是长表单，OIDC 配置与属性映射落在 `.caomei-dialog__body` 的滚动区外，
 * 之前改动这两段没有任何像素保护。
 *
 * 口径：
 * - 先断言对话框体确实溢出（`scrollHeight > clientHeight`），否则滚动截图退化为首屏；
 * - 用 `scrollIntoViewIfNeeded` 显式滚到目标分段再截对话框，不依赖鼠标滚轮的距离；
 * - 截 `.caomei-dialog__content`：它固定尺寸、内部滚动，截图即「滚动后的可视框」。
 */

const DIALOG = '.caomei-dialog__content'
const DIALOG_BODY = '.caomei-dialog__body'

async function openCreateDialog(page: Page): Promise<void> {
    await useAdminSession(page)
    await page.goto('/admin/sso/providers', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.admin-sso')).toBeVisible()
    /* 先等网络与字体稳定（等价于 hydration 完成），再点按钮：
     * 早点击会落在 SSR 静态 DOM 上，事件尚未挂载，对话框不会打开。 */
    await waitForVisualStable(page)
    await page.getByRole('button', { name: '创建提供商' }).click()
    await expect(page.locator(DIALOG)).toBeVisible()
    await expect(page.locator(`${DIALOG} .provider-form`)).toBeVisible()
    await waitForVisualStable(page)
}

/** 等两帧，确保滚动后的布局与字体度量都已落地（比固定 sleep 更稳，也不会掩盖真实渲染问题） */
async function settleFrames(page: Page): Promise<void> {
    await page.evaluate(async () => {
        await new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        })
    })
}

/** 断言对话框体已经真的滚动过：只断言元素存在的话，滚动失效会退化成「首屏第二张」 */
async function expectBodyScrolled(page: Page): Promise<void> {
    const scrollTop = await page.locator(DIALOG_BODY).evaluate((element) => element.scrollTop)
    expect(scrollTop, '对话框体没有滚动，属性映射分段截图与首屏等价').toBeGreaterThan(0)
}

async function expectBodyScrollable(page: Page): Promise<void> {
    const metrics = await page.locator(DIALOG_BODY).evaluate((element) => ({
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
    }))
    expect(metrics.scrollHeight, '对话框没有内部溢出，滚动基线失去意义').toBeGreaterThan(metrics.clientHeight)
}

test.describe('SSO 创建对话框滚动区基线', () => {
    test('浅色：OIDC 配置分段', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 })
        await applyTheme(page, 'light')
        await openCreateDialog(page)
        await expectBodyScrollable(page)

        await page.locator('.config-section__title', { hasText: 'OIDC 配置' }).scrollIntoViewIfNeeded()
        await settleFrames(page)
        await expect(page.locator(DIALOG)).toHaveScreenshot('sso-create-dialog-oidc-light.png')
    })

    test('浅色：属性映射分段（滚动到底部）', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 })
        await applyTheme(page, 'light')
        await openCreateDialog(page)
        await expectBodyScrollable(page)

        await page.locator('.config-section__title', { hasText: '属性映射' }).scrollIntoViewIfNeeded()
        await settleFrames(page)
        await expectBodyScrolled(page)
        await expect(page.locator(DIALOG)).toHaveScreenshot('sso-create-dialog-mapping-light.png')
    })

    test('暗色：属性映射分段（滚动到底部）', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 800 })
        await applyTheme(page, 'dark')
        await openCreateDialog(page)
        await expectBodyScrollable(page)

        await page.locator('.config-section__title', { hasText: '属性映射' }).scrollIntoViewIfNeeded()
        await settleFrames(page)
        await expectBodyScrolled(page)
        await expect(page.locator(DIALOG)).toHaveScreenshot('sso-create-dialog-mapping-dark.png')
    })
})
