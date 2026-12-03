import { expect, test, type Page } from '@playwright/test'
import { visualFixedNow } from '../helpers/config'
import { applyTheme, waitForVisualStable, type VisualTheme } from '../helpers/visual'
import { ensureVisualUserSession, VISUAL_USER_ACCOUNT } from '../helpers/session'

/**
 * 2FA 绑定流程的备份码与验证码错误态视觉基线（阶段 27 M3.3）。
 *
 * 不真的启用 2FA：`/api/security/two-factor/enable` 返回固定 otpauth URI 与备份码，
 * `/api/auth/two-factor/verify-totp` 按用例返回成功或固定错误，避免在视觉库留下
 * 已启用 2FA 的账号，也不依赖真实验证码。
 */
const FIXED_TOTP_URI = 'otpauth://totp/CaoMeiAuth:visual-baseline@example.com?secret=JBSWY3DPEHPK3PXP&issuer=CaoMeiAuth&algorithm=SHA1&digits=6&period=30'
const FIXED_BACKUP_CODES = [
    'ABCD-EFGH',
    'IJKL-MNOP',
    'QRST-UVWX',
    'YZ12-3456',
    '7890-ABCD',
    'EFGH-IJKL',
    'MNOP-QRST',
    'UVWX-YZ12',
    '3456-7890',
    'WXYZ-1234',
]

const VIEWPORTS = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'tablet', width: 1024, height: 900 },
] as const

const THEMES: readonly VisualTheme[] = ['light', 'dark']

async function openTotpSetup(page: Page) {
    await page.route('**/api/security/two-factor/enable', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
                method: 'totp',
                totpURI: FIXED_TOTP_URI,
                backupCodes: FIXED_BACKUP_CODES,
            }),
        })
    })

    await page.goto('/security')
    await expect(page.getByRole('heading', { name: '双因素认证' })).toBeVisible()
    await waitForVisualStable(page)

    /* 视觉层冻结时钟时，鼠标 click 可能被 Vue invoker 跳过；用键盘激活规避（见 helpers/dialog.ts） */
    const enableButton = page.getByRole('button', { name: '启用双因素认证' })
    await enableButton.focus()
    await enableButton.press('Enter')

    const passwordDialog = page.getByRole('dialog').filter({ hasText: '启用双因素认证' })
    await expect(passwordDialog).toBeVisible()
    await passwordDialog.locator('#security-password').fill(VISUAL_USER_ACCOUNT.password)
    const confirmButton = passwordDialog.getByRole('button', { name: '确认' })
    await confirmButton.focus()
    await confirmButton.press('Enter')

    const setup = page.locator('.totp-setup')
    await expect(setup.getByRole('heading', { name: '设置身份验证器' })).toBeVisible()
    await expect(setup.locator('.qr-code img')).toBeVisible()
    return setup
}

for (const theme of THEMES) {
    for (const viewport of VIEWPORTS) {
        test(`2FA 备份码基线（${theme} / ${viewport.name}）`, async ({ page }) => {
            await page.setViewportSize({ width: viewport.width, height: viewport.height })
            await applyTheme(page, theme)
            await page.clock.install({ time: new Date(visualFixedNow) })
            await ensureVisualUserSession(page)
            await page.route('**/api/auth/two-factor/verify-totp', async (route) => {
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({ status: true }),
                })
            })

            const setup = await openTotpSetup(page)
            await setup.locator('#verification-code').fill('123456')
            const verifyButton = setup.getByRole('button', { name: '验证' })
            await verifyButton.focus()
            await verifyButton.press('Enter')

            const backupCodes = page.locator('.backup-codes')
            await expect(backupCodes.getByRole('heading', { name: '备份恢复码' })).toBeVisible()
            for (const code of FIXED_BACKUP_CODES) {
                await expect(backupCodes.getByText(code, { exact: true })).toBeVisible()
            }
            await backupCodes.scrollIntoViewIfNeeded()
            await waitForVisualStable(page)

            await expect(backupCodes).toHaveScreenshot(`two-factor-backup-codes-${theme}-${viewport.name}.png`)
        })

        test(`2FA 验证码错误基线（${theme} / ${viewport.name}）`, async ({ page }) => {
            await page.setViewportSize({ width: viewport.width, height: viewport.height })
            await applyTheme(page, theme)
            /* install 冻结 Toast 的自动关闭，避免截图慢于 TTL 时误判为已退出 */
            await page.clock.install({ time: new Date(visualFixedNow) })
            await ensureVisualUserSession(page)
            await page.route('**/api/auth/two-factor/verify-totp', async (route) => {
                await route.fulfill({
                    status: 400,
                    contentType: 'application/json',
                    body: JSON.stringify({ message: '验证码无效' }),
                })
            })

            const setup = await openTotpSetup(page)
            await setup.locator('#verification-code').fill('000000')
            const verifyButton = setup.getByRole('button', { name: '验证' })
            await verifyButton.focus()
            await verifyButton.press('Enter')

            const toast = page.locator('.caomei-toast').filter({ hasText: '验证码无效' })
            await expect(toast).toBeVisible()
            await waitForVisualStable(page)

            /* 整页截图会带入会话列表等随套件顺序变化的区域；分别锁定 2FA 表单与错误 Toast */
            await expect(setup).toHaveScreenshot(`two-factor-verify-error-${theme}-${viewport.name}.png`)
            await expect(toast).toHaveScreenshot(`two-factor-verify-error-toast-${theme}-${viewport.name}.png`)
        })
    }
}
