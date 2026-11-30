import { describe, expect, it } from 'vitest'
import { findRuntimeConfigViolations } from '@/server/utils/runtime-config-guard'

const VALID_SECRET = 'a'.repeat(32)

describe('server/utils/runtime-config-guard', () => {
    it('does not enforce production rules outside production', () => {
        expect(findRuntimeConfigViolations({ nodeEnv: 'development' })).toEqual([])
        expect(findRuntimeConfigViolations({ nodeEnv: 'test', authSecret: '', authBaseUrl: '' })).toEqual([])
    })

    it('rejects missing, short and example secrets in production', () => {
        expect(findRuntimeConfigViolations({ nodeEnv: 'production', authSecret: '', authBaseUrl: 'https://auth.example.com' }))
            .toContain('AUTH_SECRET is not set')
        expect(findRuntimeConfigViolations({ nodeEnv: 'production', authSecret: 'short', authBaseUrl: 'https://auth.example.com' }))
            .toContain('AUTH_SECRET is shorter than 32 characters')
        expect(findRuntimeConfigViolations({
            nodeEnv: 'production',
            authSecret: 'better-auth-secret-123456789',
            authBaseUrl: 'https://auth.example.com',
        })).toContain('AUTH_SECRET uses an example value')
    })

    it('requires an absolute http(s) base url', () => {
        expect(findRuntimeConfigViolations({ nodeEnv: 'production', authSecret: VALID_SECRET, authBaseUrl: '' }))
            .toContain('NUXT_PUBLIC_AUTH_BASE_URL is not set')
        expect(findRuntimeConfigViolations({ nodeEnv: 'production', authSecret: VALID_SECRET, authBaseUrl: 'javascript:alert(1)' }))
            .toContain('NUXT_PUBLIC_AUTH_BASE_URL must be an absolute http(s) URL')
        expect(findRuntimeConfigViolations({ nodeEnv: 'production', authSecret: VALID_SECRET, authBaseUrl: 'not-a-url' }))
            .toContain('NUXT_PUBLIC_AUTH_BASE_URL is not a valid absolute URL')
    })

    it('accepts a valid production configuration', () => {
        expect(findRuntimeConfigViolations({
            nodeEnv: 'production',
            authSecret: VALID_SECRET,
            authBaseUrl: 'https://auth.example.com',
        })).toEqual([])
    })
})
