import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineEventHandler, getRequestURL } from 'h3'

// Polyfill auto-imports
;(globalThis as any).defineEventHandler = defineEventHandler
;(globalThis as any).getRequestURL = getRequestURL

// Mock dependencies
vi.mock('@/utils/web/social-colors', () => ({
    getSocialColor: vi.fn(() => '#000000'),
}))

// Mock env vars
vi.mock('@/utils/shared/env', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/utils/shared/env')>()
    return {
        ...actual,
        ANONYMOUS_LOGIN_ENABLED: true,
        GITHUB_CLIENT_ID: 'github-id',
        GOOGLE_CLIENT_ID: '', // Disabled
        MICROSOFT_CLIENT_ID: '',
        DISCORD_CLIENT_ID: '',
        APPLE_CLIENT_ID: '',
        TWITTER_CLIENT_ID: '',
        WEIBO_CLIENT_ID: '',
        QQ_CLIENT_ID: '',
        WECHAT_CLIENT_ID: '',
        DOUYIN_CLIENT_ID: '',
        FACEBOOK_CLIENT_ID: '',
        SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED: false,
    }
})

vi.mock('@/server/utils/get-user-session', () => ({
    getOptionalUserSession: vi.fn(),
}))

// Import handler after mocks
import handler from '@/server/api/social/providers.get'
import { getOptionalUserSession } from '@/server/utils/get-user-session'

function createEvent(pathname: string) {
    return {
        path: pathname,
        node: {
            req: {
                originalUrl: pathname,
                headers: {
                    host: 'localhost',
                },
            },
        },
    }
}

describe('server/api/social/providers.get', () => {
    beforeEach(() => {
        vi.mocked(getOptionalUserSession).mockReset()
    })

    it('should return enabled providers by default', async () => {
        const result = await handler(createEvent('/api/social/providers') as any)

        expect(result.success).toBe(true)
        expect(result.providers).toBeDefined()

        const github = result.providers.find((p: any) => p.provider === 'github')
        expect(github).toBeDefined()
        expect(github!.enabled).toBe(true)

        const anonymous = result.providers.find((p: any) => p.provider === 'anonymous')
        expect(anonymous).toBeDefined()
        expect(anonymous!.enabled).toBe(true)

        const google = result.providers.find((p: any) => p.provider === 'google')
        expect(google).toBeUndefined()
        expect(getOptionalUserSession).not.toHaveBeenCalled()
    })

    it('ignores includeDisabled=true for anonymous requests by default', async () => {
        vi.mocked(getOptionalUserSession).mockResolvedValue(null)
        const result = await handler(createEvent('/api/social/providers?includeDisabled=true') as any)

        expect(getOptionalUserSession).toHaveBeenCalledTimes(1)
        expect(result.providers.find((p: any) => p.provider === 'github')).toBeDefined()
        expect(result.providers.find((p: any) => p.provider === 'google')).toBeUndefined()
    })

    it('should return all providers when includeDisabled is true and the session is authenticated', async () => {
        vi.mocked(getOptionalUserSession).mockResolvedValue({ userId: 'user-1' } as never)
        const result = await handler(createEvent('/api/social/providers?includeDisabled=true') as any)

        expect(result.success).toBe(true)
        expect(getOptionalUserSession).toHaveBeenCalledTimes(1)
        const google = result.providers.find((p: any) => p.provider === 'google')
        expect(google).toBeDefined()
        expect(google!.enabled).toBe(false)
    })
})
