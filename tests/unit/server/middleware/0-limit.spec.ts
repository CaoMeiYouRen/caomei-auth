import { beforeEach, describe, expect, it, vi } from 'vitest'

const rateLimitMock = vi.hoisted(() => vi.fn(async () => undefined))
vi.mock('@/server/utils/rate-limit', () => ({ rateLimit: rateLimitMock }))

const { default: handler, isAuthSendPath } = await import('@/server/middleware/0-limit')

function createEvent(path: string) {
    return {
        path,
        method: 'POST',
        node: { req: { headers: {}, socket: { remoteAddress: '203.0.113.10' } } },
    } as any
}

describe('server/middleware/0-limit', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('marks every better-auth endpoint that can trigger email / SMS delivery', () => {
        for (const path of [
            '/api/auth/sign-up/email',
            '/api/auth/email-otp/send-verification-otp',
            '/api/auth/sign-in/email-otp',
            '/api/auth/email-otp/request-password-reset',
            '/api/auth/forget-password/email-otp',
            '/api/auth/email-otp/request-email-change',
            '/api/auth/phone-number/send-otp',
            '/api/auth/two-factor/send-otp',
            '/api/auth/magic-link',
        ]) {
            expect(isAuthSendPath(path), path).toBe(true)
        }
        expect(isAuthSendPath('/api/auth/sign-in/email')).toBe(false)
        expect(isAuthSendPath('/api/auth/get-session')).toBe(false)
    })

    it('applies the shared per-IP daily quota to delivery endpoints', async () => {
        await handler(createEvent('/api/auth/sign-in/email-otp'))

        expect(rateLimitMock).toHaveBeenCalledWith(expect.anything(), {
            window: 24 * 60 * 60,
            max: 10,
            scope: 'auth-send-daily',
        })
    })

    it('leaves non-delivery auth endpoints to better-auth rules', async () => {
        await handler(createEvent('/api/auth/sign-in/email'))
        expect(rateLimitMock).not.toHaveBeenCalled()
    })
})
