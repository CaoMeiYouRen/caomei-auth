import { expect, test } from '@playwright/test'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { applyTheme, waitForVisualStable } from '../helpers/visual'
import { ensureVisualUserSession, VISUAL_USER_ACCOUNT } from '../helpers/session'

/**
 * 2FA 二维码 DPR=2 可扫性与尺寸（阶段 26 M3.3）。
 *
 * 视觉基线是 1x 像素，无法覆盖高分屏清晰度；这里在 deviceScaleFactor=2 下解码实时截图，
 * 并断言二维码位图按 DPR 放大、卡片 padding 不挤压二维码内容。
 */
const FIXED_TOTP_URI = 'otpauth://totp/CaoMeiAuth:visual-baseline@example.com?secret=JBSWY3DPEHPK3PXP&issuer=CaoMeiAuth&algorithm=SHA1&digits=6&period=30'
const FIXED_BACKUP_CODES = ['ABCD-EFGH', 'IJKL-MNOP', 'QRST-UVWX', 'YZ12-3456']

test.use({ deviceScaleFactor: 2 })

test('2FA 二维码在 DPR=2 下可解码且不被卡片 padding 挤压', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await applyTheme(page, 'light')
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

    /* 卡片宽度应容纳 200px 二维码 + 两侧 padding + 边框，不能被 padding 挤压内容区 */
    const stage = setup.locator('.caomei-qrcode__stage')
    await expect(stage).toBeVisible()
    const stageBox = await stage.boundingBox()
    expect(stageBox?.width).toBe(200)

    const cardBox = await setup.locator('.qr-code__card').boundingBox()
    expect(cardBox?.width).toBeGreaterThanOrEqual(232)

    const image = setup.locator('.caomei-qrcode__image')
    const buffer = await image.screenshot()
    const png = PNG.sync.read(buffer)
    const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)

    expect(decoded, 'DPR=2 截图未识别到二维码').toBeTruthy()
    expect(decoded?.data).toBe(FIXED_TOTP_URI)
    /* 200 CSS px × DPR 2 => 至少 400 物理像素 */
    expect(png.width).toBeGreaterThanOrEqual(400)
})
