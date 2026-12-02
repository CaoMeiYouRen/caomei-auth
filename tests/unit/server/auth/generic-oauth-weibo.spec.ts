import { afterEach, describe, expect, it, vi } from 'vitest'
import { GENERIC_OAUTH_CONFIG } from '@/lib/auth/generic-oauth'

/**
 * 微博 `users/show` 不返回邮箱验证标记（阶段 25 M3.3 / D116）：
 * 有邮箱也不能推断为已验证。
 */
describe('genericOAuth 微博 emailVerified', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
    })

    function stubWeiboResponses(userInfo: Record<string, unknown>) {
        vi.stubGlobal('fetch', vi.fn(async (url: string) => {
            if (String(url).includes('/account/get_uid.json')) {
                return { json: async () => ({ uid: '12345' }) }
            }
            return { json: async () => userInfo }
        }))
    }

    const weibo = GENERIC_OAUTH_CONFIG.find((config) => config.providerId === 'weibo')!

    it('微博返回邮箱时仍标记为未验证', async () => {
        stubWeiboResponses({
            idstr: '12345',
            screen_name: '微博用户',
            email: 'user@example.com',
            created_at: 'Fri Aug 28 00:00:00 +0800 2009',
        })

        const result = await weibo.getUserInfo!({ accessToken: 'token' } as never)

        expect(result?.email).toBe('user@example.com')
        expect(result?.emailVerified).toBe(false)
    })

    it('微博不返回邮箱时使用临时邮箱且未验证', async () => {
        stubWeiboResponses({
            idstr: '12345',
            screen_name: '微博用户',
            created_at: 'Fri Aug 28 00:00:00 +0800 2009',
        })

        const result = await weibo.getUserInfo!({ accessToken: 'token' } as never)

        expect(result?.email).toMatch(/@/u)
        expect(result?.emailVerified).toBe(false)
    })
})
