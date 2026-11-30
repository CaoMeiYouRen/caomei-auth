import { beforeEach, describe, expect, it, vi } from 'vitest'
import handler from '@/server/middleware/0-headers'

function createEvent(headers: Record<string, string> = {}) {
    const setHeader = vi.fn()
    return {
        setHeader,
        event: {
            node: {
                req: { headers },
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
        expect(setHeader).toHaveBeenCalledWith('Content-Security-Policy', 'frame-ancestors \'none\'; base-uri \'self\'')
        expect(setHeader).toHaveBeenCalledWith('Referrer-Policy', 'strict-origin-when-cross-origin')
    })

    it('only emits HSTS for https requests', () => {
        const http = createEvent()
        handler(http.event)
        expect(http.setHeader).not.toHaveBeenCalledWith('Strict-Transport-Security', expect.anything())

        const https = createEvent({ 'x-forwarded-proto': 'https' })
        handler(https.event)
        expect(https.setHeader).toHaveBeenCalledWith(
            'Strict-Transport-Security',
            'max-age=31536000; includeSubDomains',
        )
    })
})
