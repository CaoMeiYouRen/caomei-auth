import { describe, expect, it } from 'vitest'
import { shouldAllowPlaceholderEmail } from '@/server/utils/registration-guard'

/**
 * 阶段 23 安全加固：占位邮箱域名的放行只取决于注册来源，
 * 用户自填邮箱（邮箱注册 / 改绑）不得借 `@example.com` 绕过域名白名单。
 */
describe('server/utils/registration-guard', () => {
    it('仅系统生成占位邮箱的注册来源允许跳过域名规则', () => {
        expect(shouldAllowPlaceholderEmail({ path: '/phone-number/verify' })).toBe(true)
        expect(shouldAllowPlaceholderEmail({ path: '/sign-in/anonymous' })).toBe(true)
        expect(shouldAllowPlaceholderEmail({ path: '/callback/github' })).toBe(true)
        expect(shouldAllowPlaceholderEmail({ path: '/sso/callback/acme' })).toBe(true)
    })

    it('邮箱注册、改绑邮箱与未知来源一律走域名规则', () => {
        expect(shouldAllowPlaceholderEmail({ path: '/sign-up/email' })).toBe(false)
        expect(shouldAllowPlaceholderEmail({ path: '/change-email' })).toBe(false)
        expect(shouldAllowPlaceholderEmail({ path: '/update-user' })).toBe(false)
        expect(shouldAllowPlaceholderEmail(undefined)).toBe(false)
        expect(shouldAllowPlaceholderEmail({})).toBe(false)
    })

    it('上游声明邮箱已验证时不接受占位域名', () => {
        expect(shouldAllowPlaceholderEmail({ path: '/callback/github' }, true)).toBe(false)
        expect(shouldAllowPlaceholderEmail({ path: '/phone-number/verify' }, true)).toBe(false)
    })
})
