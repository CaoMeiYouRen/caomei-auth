import { describe, expect, it } from 'vitest'
import { shouldAllowPlaceholderEmail } from '@/server/utils/registration-guard'

/**
 * 阶段 23 安全加固：占位邮箱域名的放行只取决于注册来源，
 * 用户自填邮箱（邮箱注册 / 改绑）不得借 `@example.com` 绕过域名白名单。
 */
describe('server/utils/registration-guard', () => {
    it('仅系统生成占位邮箱的注册来源允许跳过域名规则', () => {
        expect(shouldAllowPlaceholderEmail({ path: '/phone-number/verify' }, false, 'random@example.com')).toBe(true)
        expect(shouldAllowPlaceholderEmail({ path: '/sign-in/anonymous' }, false, 'temp-abc@anonymous.com')).toBe(true)
        expect(shouldAllowPlaceholderEmail({ path: '/callback/github' }, false, 'abcd1234@example.com')).toBe(true)
        expect(shouldAllowPlaceholderEmail({ path: '/sso/callback/acme' }, false, 'abcd1234@example.com')).toBe(true)
    })

    it('非系统生成格式的占位邮箱仍走域名规则', () => {
        expect(shouldAllowPlaceholderEmail({ path: '/sign-in/anonymous' }, false, 'victim@anonymous.com')).toBe(false)
        expect(shouldAllowPlaceholderEmail({ path: '/callback/github' }, false, 'victim@example.com')).toBe(false)
    })

    it('邮箱注册、改绑邮箱与未知来源一律走域名规则', () => {
        expect(shouldAllowPlaceholderEmail({ path: '/sign-up/email' }, false, 'abcd1234@example.com')).toBe(false)
        expect(shouldAllowPlaceholderEmail({ path: '/change-email' }, false, 'abcd1234@example.com')).toBe(false)
        expect(shouldAllowPlaceholderEmail({ path: '/update-user' }, false, 'abcd1234@example.com')).toBe(false)
        expect(shouldAllowPlaceholderEmail(undefined, false, 'victim@example.com')).toBe(false)
        expect(shouldAllowPlaceholderEmail({}, false, 'victim@example.com')).toBe(false)
    })

    it('内部无 path 上下文只放行系统生成格式', () => {
        expect(shouldAllowPlaceholderEmail(undefined, false, 'abcd1234@example.com')).toBe(true)
        expect(shouldAllowPlaceholderEmail({}, false, 'temp-abc@anonymous.com')).toBe(true)
        expect(shouldAllowPlaceholderEmail({}, false, 'victim@example.com')).toBe(false)
    })

    it('上游声明邮箱已验证时不接受占位域名', () => {
        expect(shouldAllowPlaceholderEmail({ path: '/callback/github' }, true, 'abcd1234@example.com')).toBe(false)
        expect(shouldAllowPlaceholderEmail({ path: '/phone-number/verify' }, true, 'random@example.com')).toBe(false)
    })
})
