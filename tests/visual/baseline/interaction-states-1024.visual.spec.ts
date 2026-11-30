import { expect, test } from '@playwright/test'
import { useAdminSession } from '../helpers/admin-session'
import { visualFixedNow } from '../helpers/config'
import { applyTheme, dynamicMask, expectNoHorizontalOverflow, waitForVisualStable } from '../helpers/visual'

/**
 * 阶段 22 M4.2：无环境依赖的交互态基线。
 *
 * - 表单校验错误：登录页空提交后的首条错误，锁住错误文案位置与红色对比度。
 * - Toast：Admin 应用页「API 文档 → 复制」是纯客户端动作（无网络写操作），
 *   用固定时钟 + 复制提示锁住 Toast 的层级与配色。
 * 2FA / captcha 依赖已启用 2FA 的账号与真实验证码 provider，按 D95 留在 backlog。
 */
const VIEWPORT = { width: 1024, height: 768 } as const

test.describe('1024 横向平板交互态', () => {
    test.use({ viewport: VIEWPORT, colorScheme: 'light' })

    test('login 校验错误态', async ({ page }) => {
        await applyTheme(page, 'light')
        await page.goto('/login', { waitUntil: 'domcontentloaded' })
        await expect(page.locator('.auth-card .btn.btn-primary')).toBeVisible()
        await waitForVisualStable(page)

        await page.locator('.auth-card .btn.btn-primary').click()
        await expect(page.getByText('请输入用户名', { exact: true })).toBeVisible()

        await expectNoHorizontalOverflow(page, '1024 登录页错误态出现横向溢出')
        await expect(page).toHaveScreenshot('tablet-1024-login-error.png', { mask: dynamicMask(page) })
    })

    test('Admin 应用页复制提示 Toast', async ({ page, context }) => {
        await useAdminSession(page)
        await context.grantPermissions(['clipboard-read', 'clipboard-write'])
        await applyTheme(page, 'light')
        await page.clock.setFixedTime(new Date(visualFixedNow))

        await page.goto('/admin/oauth/applications', { waitUntil: 'domcontentloaded' })
        await expect(page.locator('.admin-clients')).toBeVisible()
        await waitForVisualStable(page)

        await page.getByRole('button', { name: 'API 文档' }).click()
        const copyButton = page.getByRole('button', { name: '复制 Discovery 端点' })
        await expect(copyButton).toBeVisible()
        await copyButton.click()

        const toast = page.locator('.caomei-toast').filter({ hasText: '已复制' })
        await expect(toast).toBeVisible()

        await expect(page).toHaveScreenshot('tablet-1024-admin-toast.png', { mask: dynamicMask(page) })
    })
})
