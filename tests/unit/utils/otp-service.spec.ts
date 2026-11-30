import { describe, expect, it, vi } from 'vitest'
import { sendEmailOtpService, sendPhoneOtpService } from '@/utils/web/otp-service'

/**
 * 把验证码发送收敛到两个服务函数后，`use-otp` 的用例把它们整体 mock 掉了，
 * 于是「captcha token 是否透传」「手机号类型是否走对端点」这两个契约长期无人执行。
 * 这里直接对服务层断言，补上被 mock 遮住的真实调用形态。
 */

const emailOtp = { sendVerificationOtp: vi.fn() }
const phoneNumber = { sendOtp: vi.fn(), requestPasswordReset: vi.fn() }

vi.mock('@/lib/auth-client', () => ({
    authClient: {
        emailOtp: { sendVerificationOtp: (...args: unknown[]) => emailOtp.sendVerificationOtp(...args) },
        phoneNumber: {
            sendOtp: (...args: unknown[]) => phoneNumber.sendOtp(...args),
            requestPasswordReset: (...args: unknown[]) => phoneNumber.requestPasswordReset(...args),
        },
    },
}))

describe('otp-service', () => {
    it('邮箱验证码：未提供 captcha token 时不带自定义头', async () => {
        emailOtp.sendVerificationOtp.mockResolvedValue({ data: { success: true } })

        const result = await sendEmailOtpService('user@example.com', 'sign-in')

        expect(emailOtp.sendVerificationOtp).toHaveBeenCalledWith({
            email: 'user@example.com',
            type: 'sign-in',
            fetchOptions: { headers: {} },
        })
        expect(result).toEqual({ data: { success: true } })
    })

    it('邮箱验证码：captcha token 通过 x-captcha-response 透传', async () => {
        emailOtp.sendVerificationOtp.mockResolvedValue({ data: { success: true } })

        await sendEmailOtpService('user@example.com', 'email-verification', 'captcha-token')

        expect(emailOtp.sendVerificationOtp).toHaveBeenCalledWith(expect.objectContaining({
            fetchOptions: { headers: { 'x-captcha-response': 'captcha-token' } },
        }))
    })

    it('手机验证码：forget-password 走密码重置端点', async () => {
        phoneNumber.requestPasswordReset.mockResolvedValue({ data: { success: true } })

        await sendPhoneOtpService('+8613800000000', 'forget-password', 'token-1')

        expect(phoneNumber.requestPasswordReset).toHaveBeenCalledWith({
            phoneNumber: '+8613800000000',
            fetchOptions: { headers: { 'x-captcha-response': 'token-1' } },
        })
        expect(phoneNumber.sendOtp).not.toHaveBeenCalled()
    })

    it('手机验证码：登录 / 验证走 sendOtp 且不误用重置端点', async () => {
        phoneNumber.sendOtp.mockResolvedValue({ data: { success: true } })

        await sendPhoneOtpService('+8613800000000', 'sign-in')
        await sendPhoneOtpService('+8613800000000', 'phone-verification')

        expect(phoneNumber.sendOtp).toHaveBeenCalledTimes(2)
        expect(phoneNumber.sendOtp).toHaveBeenCalledWith({
            phoneNumber: '+8613800000000',
            fetchOptions: { headers: {} },
        })
        expect(phoneNumber.requestPasswordReset).not.toHaveBeenCalled()
    })
})
