import { expect, test, type Page } from '@playwright/test'
import { useVisualFixtureSession } from '../helpers/session'
import { applyTheme, dynamicMask, expectNoHorizontalOverflow, waitForVisualStable, type VisualTheme } from '../helpers/visual'

/**
 * 改绑确认页 `/channel-change/[id]` 基线（阶段 24 M5.3）。
 *
 * 该页此前没有像素保护：它是唯一「一次性验证码 + 请求状态机」的页面，三种状态里只有
 * 「等待确认」能被夹具稳定构造，另外两种由单测覆盖，这里只采默认态。
 *
 * 两个前置条件：
 * - 夹具 `visual-channel-change-pending` 的 `createdAt` 贴着视觉固定锚点（验证码窗口 10 分钟），
 *   归属 `visual-user-11`，不干扰任何会话类页面；
 * - 路由中间件白名单不含 `/channel-change`，页面必须先有登录态；这里用夹具会话签名，
 *   不新建 session / 登录事件行（真实登录会让 Admin 日志基线随用例顺序漂移）。
 */

const PATH = '/channel-change/visual-channel-change-pending'

async function gotoPage(page: Page, theme: VisualTheme, viewport: { width: number, height: number }): Promise<void> {
    await page.setViewportSize(viewport)
    await applyTheme(page, theme)
    await useVisualFixtureSession(page)
    await page.goto(PATH, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.recovery-card')).toBeVisible()
    await waitForVisualStable(page)
}

test.describe('改绑确认页基线', () => {
    test('桌面浅色默认态', async ({ page }) => {
        await gotoPage(page, 'light', { width: 1280, height: 800 })

        await expect(page.getByText('确认联系方式变更').first()).toBeVisible()
        await expect(page.getByText('等待确认')).toBeVisible()
        await expect(page.locator('#recoveryCode')).toBeVisible()

        await expectNoHorizontalOverflow(page, '改绑确认页（桌面浅色）出现横向溢出')
        await expect(page).toHaveScreenshot('channel-change-desktop-light.png', { mask: dynamicMask(page) })
    })

    test('移动端浅色默认态', async ({ page }) => {
        await gotoPage(page, 'light', { width: 390, height: 844 })

        await expect(page.locator('#recoveryCode')).toBeVisible()

        await expectNoHorizontalOverflow(page, '改绑确认页（390）出现横向溢出')
        await expect(page).toHaveScreenshot('channel-change-mobile-light.png', { mask: dynamicMask(page) })
    })

    test('桌面暗色默认态', async ({ page }) => {
        await gotoPage(page, 'dark', { width: 1280, height: 800 })

        await expect(page.getByText('等待确认')).toBeVisible()

        await expectNoHorizontalOverflow(page, '改绑确认页（桌面暗色）出现横向溢出')
        await expect(page).toHaveScreenshot('channel-change-desktop-dark.png', { mask: dynamicMask(page) })
    })
})
