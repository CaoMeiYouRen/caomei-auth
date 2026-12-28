import { describe, it, expect, vi, beforeEach } from 'vitest'
import { defineEventHandler, getRequestURL } from 'h3'

;(globalThis as any).defineEventHandler = defineEventHandler
;(globalThis as any).getRequestURL = getRequestURL

vi.mock('@/utils/web/social-colors', () => ({
    getSocialColor: vi.fn(() => '#000000'),
}))

vi.mock('@/utils/shared/env', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/utils/shared/env')>()
    return {
        ...actual,
        ANONYMOUS_LOGIN_ENABLED: true,
        GITHUB_CLIENT_ID: 'github-id',
        GOOGLE_CLIENT_ID: '',
        MICROSOFT_CLIENT_ID: '',
        DISCORD_CLIENT_ID: '',
        APPLE_CLIENT_ID: '',
        TWITTER_CLIENT_ID: '',
        WEIBO_CLIENT_ID: '',
        QQ_CLIENT_ID: '',
        WECHAT_CLIENT_ID: '',
        DOUYIN_CLIENT_ID: '',
        FACEBOOK_CLIENT_ID: '',
        SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED: true,
    }
})

vi.mock('@/server/utils/get-user-session', () => ({
    getOptionalUserSession: vi.fn(),
}))

import handler from '@/server/api/social/providers.get'
import { getOptionalUserSession } from '@/server/utils/get-user-session'

describe('server/api/social/providers.get (legacy anonymous includeDisabled switch)', () => {
    beforeEach(() => {
        vi.mocked(getOptionalUserSession).mockReset()
    })

    it('returns all providers for anonymous includeDisabled=true when SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED=true', async () => {
        const event = {
            path: '/api/social/providers?includeDisabled=true',
            node: {
                req: {
                    originalUrl: '/api/social/providers?includeDisabled=true',
                    headers: {
                        host: 'localhost',
                    },
                },
            },
        }

        const result = await handler(event as any)

        expect(getOptionalUserSession).not.toHaveBeenCalled()
        expect(result.providers.find((p: any) => p.provider === 'google')).toBeDefined()
        expect(result.providers.find((p: any) => p.provider === 'google')?.enabled).toBe(false)
    })
})
