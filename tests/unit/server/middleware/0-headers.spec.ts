import { beforeEach, describe, expect, it, vi } from 'vitest'
import handler from '@/server/middleware/0-headers'

function createEvent(headers: Record<string, string> = {}, socketAddress?: string) {
    const setHeader = vi.fn()
    return {
        setHeader,
        event: {
            node: {
                req: { headers, socket: socketAddress ? { remoteAddress: socketAddress } : undefined },
                res: { setHeader },
            },
        } as any,
    }
}

describe('server/middleware/0-headers', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('sets baseline security headers on every response', () => {
        const { event, setHeader } = createEvent()
        handler(event)

        expect(setHeader).toHaveBeenCalledWith('X-Content-Type-Options', 'nosniff')
        expect(setHeader).toHaveBeenCalledWith('X-Frame-Options', 'DENY')
        expect(setHeader).toHaveBeenCalledWith(
            'Content-Security-Policy',
            'frame-ancestors \'none\'; base-uri \'self\'; object-src \'none\'; form-action \'self\'',
        )
        expect(setHeader).toHaveBeenCalledWith('Referrer-Policy', 'strict-origin-when-cross-origin')
    })

    it('adds only low-risk CSP directives without script / style / default-src', () => {
        const { event, setHeader } = createEvent()
        handler(event)

        const csp = setHeader.mock.calls.find(([name]) => name === 'Content-Security-Policy')?.[1] as string
        expect(csp).toContain('object-src \'none\'')
        expect(csp).toContain('form-action \'self\'')
        /* 全站 script-src / style-src / default-src 需构建期 nonce / hash，本阶段不设置 */
        expect(csp).not.toMatch(/script-src|style-src|default-src/u)
    })

    it('only emits HSTS for https requests', () => {
        const http = createEvent()
        handler(http.event)
        expect(http.setHeader).not.toHaveBeenCalledWith('Strict-Transport-Security', expect.anything())

        const https = createEvent({ 'x-forwarded-proto': 'https' })
        handler(https.event)
        expect(https.setHeader).toHaveBeenCalledWith('Strict-Transport-Security', 'max-age=31536000')
    })

    it('ignores X-Forwarded-Proto from untrusted direct clients', () => {
        const spoofed = createEvent({ 'x-forwarded-proto': 'https' }, '203.0.113.9')
        handler(spoofed.event)
        expect(spoofed.setHeader).not.toHaveBeenCalledWith('Strict-Transport-Security', expect.anything())
    })
})
