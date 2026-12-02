import { expect, test } from '@playwright/test'
import { applyTheme, waitForVisualStable, type VisualTheme } from '../helpers/visual'
import { ensureVisualUserSession, VISUAL_USER_ACCOUNT } from '../helpers/session'

/**
 * 2FA 绑定二维码视觉基线（阶段 26 M1.2 采集，M3.1 迁移后重采）。
 *
 * 不真的启用 2FA：拦截 `/api/security/two-factor/enable` 返回固定 otpauth URI，
 * 让二维码内容可复算，同时避免在视觉库留下已启用 2FA 的账号。
 * 二维码由客户端从固定 URI 生成，截图不受 DB 与时间影响。
 */
const FIXED_TOTP_URI = 'otpauth://totp/CaoMeiAuth:visual-baseline@example.com?secret=JBSWY3DPEHPK3PXP&issuer=CaoMeiAuth&algorithm=SHA1&digits=6&period=30'
const FIXED_BACKUP_CODES = ['ABCD-EFGH', 'IJKL-MNOP', 'QRST-UVWX', 'YZ12-3456']

const VIEWPORTS = [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'tablet', width: 1024, height: 900 },
] as const

const THEMES: readonly VisualTheme[] = ['light', 'dark']

for (const theme of THEMES) {
    for (const viewport of VIEWPORTS) {
        test(`2FA 绑定二维码基线（${theme} / ${viewport.name}）`, async ({ page }) => {
            await page.setViewportSize({ width: viewport.width, height: viewport.height })
            await applyTheme(page, theme)
            await ensureVisualUserSession(page)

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
            await setup.scrollIntoViewIfNeeded()
            await waitForVisualStable(page)

            await expect(setup).toHaveScreenshot(`two-factor-qr-${theme}-${viewport.name}.png`)
        })
    }
}
