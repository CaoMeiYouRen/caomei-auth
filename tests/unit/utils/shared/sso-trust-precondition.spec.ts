import { describe, expect, it } from 'vitest'
import { ssoOptions } from '@/lib/auth/sso'
import { AUTH_DISABLED_PATHS } from '@/utils/shared/auth-disabled-paths'
import {
    findSsoTrustPreconditionViolations,
    isSsoSelfServiceRegistrationDisabled,
    SSO_DISABLE_IMPLICIT_SIGN_UP,
    SSO_PROVIDERS_LIMIT,
    SSO_SELF_SERVICE_REGISTRATION_PATH,
    SSO_TRUST_EMAIL_VERIFIED,
} from '@/utils/shared/sso-trust-precondition'

describe('utils/shared/sso-trust-precondition (SF-04)', () => {
    it('accepts the current runtime SSO configuration', () => {
        const options = (ssoOptions ?? {}) as {
            trustEmailVerified?: boolean
            disableImplicitSignUp?: boolean
            providersLimit?: number
        }
        expect(findSsoTrustPreconditionViolations({
            trustEmailVerified: Boolean(options.trustEmailVerified),
            disableImplicitSignUp: options.disableImplicitSignUp,
            providersLimit: typeof options.providersLimit === 'number' ? options.providersLimit : undefined,
            disabledPaths: AUTH_DISABLED_PATHS,
        })).toEqual([])
        expect(options.trustEmailVerified).toBe(SSO_TRUST_EMAIL_VERIFIED)
        expect(options.disableImplicitSignUp).toBe(SSO_DISABLE_IMPLICIT_SIGN_UP)
        expect(options.providersLimit).toBe(SSO_PROVIDERS_LIMIT)
        expect(SSO_TRUST_EMAIL_VERIFIED).toBe(true)
        expect(SSO_PROVIDERS_LIMIT).toBe(0)
        expect(SSO_DISABLE_IMPLICIT_SIGN_UP).toBe(false)
        expect(AUTH_DISABLED_PATHS).toContain(SSO_SELF_SERVICE_REGISTRATION_PATH)
    })

    it('returns no violations when trustEmailVerified is off', () => {
        expect(findSsoTrustPreconditionViolations({
            trustEmailVerified: false,
            providersLimit: 5,
            disabledPaths: [],
        })).toEqual([])
    })

    it('still enforces the precondition when implicit sign-up is disabled', () => {
        /* 既有已验证邮箱账号仍可能被 SSO 回调链接，关闭隐式注册不能豁免前提 */
        expect(findSsoTrustPreconditionViolations({
            trustEmailVerified: true,
            disableImplicitSignUp: true,
            providersLimit: 5,
            disabledPaths: [],
        })).toHaveLength(2)
    })

    it('rejects a non-zero providersLimit when trustEmailVerified is enabled', () => {
        const violations = findSsoTrustPreconditionViolations({
            trustEmailVerified: true,
            disableImplicitSignUp: false,
            providersLimit: 1,
            disabledPaths: ['/sso/register'],
        })
        expect(violations).toHaveLength(1)
        expect(violations[0]).toContain('providersLimit=0')
        expect(violations[0]).toContain('got 1')

        expect(findSsoTrustPreconditionViolations({
            trustEmailVerified: true,
            disabledPaths: ['/sso/register'],
        })[0]).toContain('got undefined')
    })

    it('rejects an open /sso/register endpoint when trustEmailVerified is enabled', () => {
        const violations = findSsoTrustPreconditionViolations({
            trustEmailVerified: true,
            disableImplicitSignUp: false,
            providersLimit: 0,
            disabledPaths: ['/sso/update-provider', '/oauth2/create-client'],
        })
        expect(violations).toHaveLength(1)
        expect(violations[0]).toContain('/api/auth/sso/register')
        expect(violations[0]).toContain('disabledPaths')
    })

    it('reports both violations when neither precondition holds', () => {
        expect(findSsoTrustPreconditionViolations({
            trustEmailVerified: true,
            disableImplicitSignUp: false,
            providersLimit: 2,
            disabledPaths: [],
        })).toHaveLength(2)
    })

    it('normalizes trailing slashes, whitespace and the AUTH_BASE_PATH prefix', () => {
        expect(isSsoSelfServiceRegistrationDisabled(['/sso/register/'])).toBe(true)
        expect(isSsoSelfServiceRegistrationDisabled(['  /sso/register  '])).toBe(true)
        expect(isSsoSelfServiceRegistrationDisabled(['/api/auth/sso/register'])).toBe(true)
        expect(isSsoSelfServiceRegistrationDisabled(['/api/auth/sso/register/'])).toBe(true)
        expect(isSsoSelfServiceRegistrationDisabled(['/sso/register/other'])).toBe(false)
        expect(isSsoSelfServiceRegistrationDisabled([''])).toBe(false)
    })
})
