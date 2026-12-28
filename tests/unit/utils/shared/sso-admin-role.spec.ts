import { describe, expect, it } from 'vitest'
import { ssoOptions } from '@/lib/auth/sso'
import {
    findSsoAdminRoleWarnings,
    parseSsoAdminAllowlist,
    parseSsoAdminAttributeGrant,
    resolveSsoAdminRole,
    type SsoAdminRoleConfig,
} from '@/utils/shared/sso-admin-role'

const baseConfig = (overrides: Partial<SsoAdminRoleConfig> = {}): SsoAdminRoleConfig => ({
    mode: 'disabled',
    departmentAllowlist: [],
    jobTitleAllowlist: [],
    ...overrides,
})

describe('utils/shared/sso-admin-role', () => {
    it('parses SSO_ADMIN_ATTRIBUTE_GRANT with disabled default and fail-closed invalid values', () => {
        expect(parseSsoAdminAttributeGrant(undefined)).toEqual({ mode: 'disabled', invalid: false })
        expect(parseSsoAdminAttributeGrant('')).toEqual({ mode: 'disabled', invalid: false })
        expect(parseSsoAdminAttributeGrant('disabled')).toEqual({ mode: 'disabled', invalid: false })
        expect(parseSsoAdminAttributeGrant('allowlist')).toEqual({ mode: 'allowlist', invalid: false })
        expect(parseSsoAdminAttributeGrant('legacy')).toEqual({ mode: 'legacy', invalid: false })
        for (const invalid of ['Legacy', 'ALLOWLIST', ' enabled ', 'disabled,allowlist', 'admin']) {
            expect(parseSsoAdminAttributeGrant(invalid), invalid).toEqual({ mode: 'disabled', invalid: true })
        }
    })

    it('parses allowlists with trimming, case folding, empty-item removal and dedupe', () => {
        expect(parseSsoAdminAllowlist(undefined)).toEqual([])
        expect(parseSsoAdminAllowlist('')).toEqual([])
        expect(parseSsoAdminAllowlist(' , , ')).toEqual([])
        expect(parseSsoAdminAllowlist(' IT , 信息技术部,it, Manager ')).toEqual(['it', '信息技术部', 'manager'])
    })

    it('does not grant admin by default (disabled) even for matching attributes', () => {
        expect(resolveSsoAdminRole({ department: 'IT', jobTitle: 'IT Manager' }, baseConfig())).toBe('member')
    })

    it('grants admin only for exact allowlist matches (case-insensitive, trimmed)', () => {
        const config = baseConfig({
            mode: 'allowlist',
            departmentAllowlist: ['it', '信息技术部'],
            jobTitleAllowlist: ['cto', 'security lead'],
        })
        expect(resolveSsoAdminRole({ department: 'IT' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ department: ' 信息技术部 ' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ jobTitle: 'CTO' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ jobTitle: ' Security Lead ' }, config)).toBe('admin')
        /* 不再使用子串匹配：manager / director / admin 子串不会命中 */
        expect(resolveSsoAdminRole({ jobTitle: 'Assistant Manager' }, config)).toBe('member')
        expect(resolveSsoAdminRole({ department: 'IT Support' }, config)).toBe('member')
        expect(resolveSsoAdminRole({}, config)).toBe('member')
    })

    it('treats non-string attribute values as no match (fail-closed)', () => {
        const config = baseConfig({ mode: 'allowlist', departmentAllowlist: ['it'], jobTitleAllowlist: ['cto'] })
        expect(resolveSsoAdminRole({ department: ['it'], jobTitle: ['cto'] }, config)).toBe('member')
        expect(resolveSsoAdminRole({ department: 1, jobTitle: { value: 'cto' } }, config)).toBe('member')
        expect(resolveSsoAdminRole({ department: true }, config)).toBe('member')
        expect(resolveSsoAdminRole(undefined, config)).toBe('member')
    })

    it('keeps legacy behavior only in legacy mode', () => {
        const config = baseConfig({ mode: 'legacy' })
        expect(resolveSsoAdminRole({ jobTitle: 'Assistant Manager' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ jobTitle: 'Director' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ jobTitle: 'System Administrator' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ department: 'it' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ department: '信息技术部' }, config)).toBe('admin')
        expect(resolveSsoAdminRole({ department: 'HR', jobTitle: 'Engineer' }, config)).toBe('member')
        expect(resolveSsoAdminRole({ department: 1, jobTitle: ['manager'] }, config)).toBe('member')
    })

    it('warns for legacy mode and invalid grant values', () => {
        expect(findSsoAdminRoleWarnings({ mode: 'disabled' })).toEqual([])
        expect(findSsoAdminRoleWarnings({ mode: 'legacy' })).toHaveLength(1)
        expect(findSsoAdminRoleWarnings({ mode: 'disabled', invalidGrantMode: true })).toHaveLength(1)
        expect(findSsoAdminRoleWarnings({ mode: 'legacy', invalidGrantMode: true })).toHaveLength(2)
    })

    it('wires lib/auth/sso getRole to the default disabled policy', async () => {
        const options = (ssoOptions ?? {}) as {
            organizationProvisioning?: {
                getRole?: (ctx: { userInfo: { attributes?: Record<string, unknown> } }) => Promise<string> | string
            }
        }
        const getRole = options.organizationProvisioning?.getRole
        expect(getRole).toBeTypeOf('function')
        const role = await getRole!({ userInfo: { attributes: { department: 'IT', jobTitle: 'IT Manager' } } })
        expect(role).toBe('member')
    })
})
