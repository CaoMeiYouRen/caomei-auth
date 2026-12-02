import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { describe, expect, it } from 'vitest'

/**
 * 2FA 绑定二维码扫码可用性（阶段 26 M3.3）。
 *
 * 直接解码迁移后的视觉基线，证明 `CaomeiQRCode` 生成的内容可被扫码识别，
 * 而不是只断言图片存在。固定 otpauth URI 与视觉用例共用同一份数据。
 */
const EXPECTED_TOTP_URI = 'otpauth://totp/CaoMeiAuth:visual-baseline@example.com?secret=JBSWY3DPEHPK3PXP&issuer=CaoMeiAuth&algorithm=SHA1&digits=6&period=30'

function decodeSnapshot(name: string) {
    const file = join(process.cwd(), 'tests/visual/__screenshots__/two-factor-qr.visual.spec.ts', name)
    const png = PNG.sync.read(readFileSync(file))
    return jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
}

describe('2FA 绑定二维码可扫性', () => {
    it.each([
        'two-factor-qr-light-desktop.png',
        'two-factor-qr-light-tablet.png',
        'two-factor-qr-dark-desktop.png',
        'two-factor-qr-dark-tablet.png',
    ])('%s 可解码为固定 otpauth URI', (name) => {
        const result = decodeSnapshot(name)

        expect(result, `${name} 未识别到二维码`).toBeTruthy()
        expect(result?.data).toBe(EXPECTED_TOTP_URI)
    })
})
