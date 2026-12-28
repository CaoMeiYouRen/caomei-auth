import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ENV_KEYS = [
    'SSO_ADMIN_ATTRIBUTE_GRANT',
    'SSO_ADMIN_DEPARTMENT_ALLOWLIST',
    'SSO_ADMIN_JOB_TITLE_ALLOWLIST',
] as const

let originalEnv: Record<string, string | undefined> = {}

function setEnv(values: Partial<Record<(typeof ENV_KEYS)[number], string>>) {
    for (const key of ENV_KEYS) {
        if (values[key] === undefined) {
            delete process.env[key]
        } else {
            process.env[key] = values[key]
        }
    }
}

async function loadEnv() {
    vi.resetModules()
    return await import('@/utils/shared/env')
}

describe('SSO admin attribute grant env parsing and ssoOptions wiring', () => {
    beforeEach(() => {
        originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))
    })

    afterEach(() => {
        for (const key of ENV_KEYS) {
            if (originalEnv[key] === undefined) {
                delete process.env[key]
            } else {
                process.env[key] = originalEnv[key]
            }
        }
        vi.resetModules()
    })

    it('defaults to disabled with empty allowlists when unset', async () => {
        setEnv({})
        const env = await loadEnv()
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT).toBe('disabled')
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT_INVALID).toBe(false)
        expect(env.SSO_ADMIN_DEPARTMENT_ALLOWLIST).toEqual([])
        expect(env.SSO_ADMIN_JOB_TITLE_ALLOWLIST).toEqual([])
    })

    it('treats an empty string as unset', async () => {
        setEnv({ SSO_ADMIN_ATTRIBUTE_GRANT: '' })
        const env = await loadEnv()
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT).toBe('disabled')
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT_INVALID).toBe(false)
    })

    it('parses custom allowlists and passes them to ssoOptions getRole', async () => {
        setEnv({
            SSO_ADMIN_ATTRIBUTE_GRANT: 'allowlist',
            SSO_ADMIN_DEPARTMENT_ALLOWLIST: ' IT , 信息技术部 ',
            SSO_ADMIN_JOB_TITLE_ALLOWLIST: 'CTO, Security Lead',
        })
        const env = await loadEnv()
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT).toBe('allowlist')
        expect(env.SSO_ADMIN_DEPARTMENT_ALLOWLIST).toEqual(['it', '信息技术部'])
        expect(env.SSO_ADMIN_JOB_TITLE_ALLOWLIST).toEqual(['cto', 'security lead'])

        const { ssoOptions } = await import('@/lib/auth/sso')
        const getRole = (ssoOptions as { organizationProvisioning?: { getRole?: (ctx: { userInfo: { attributes?: Record<string, unknown> } }) => Promise<string> | string } } | undefined)?.organizationProvisioning?.getRole
        expect(await getRole?.({ userInfo: { attributes: { department: 'IT' } } })).toBe('admin')
        expect(await getRole?.({ userInfo: { attributes: { department: 'HR' } } })).toBe('member')
    })

    it('keeps legacy behavior when explicitly configured', async () => {
        setEnv({ SSO_ADMIN_ATTRIBUTE_GRANT: 'legacy' })
        const env = await loadEnv()
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT).toBe('legacy')
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT_INVALID).toBe(false)

        const { ssoOptions } = await import('@/lib/auth/sso')
        const getRole = (ssoOptions as { organizationProvisioning?: { getRole?: (ctx: { userInfo: { attributes?: Record<string, unknown> } }) => Promise<string> | string } } | undefined)?.organizationProvisioning?.getRole
        expect(await getRole?.({ userInfo: { attributes: { jobTitle: 'Assistant Manager' } } })).toBe('admin')
    })

    it('flags invalid values and falls back to disabled in ssoOptions', async () => {
        setEnv({ SSO_ADMIN_ATTRIBUTE_GRANT: 'Legacy' })
        const env = await loadEnv()
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT).toBe('disabled')
        expect(env.SSO_ADMIN_ATTRIBUTE_GRANT_INVALID).toBe(true)

        const { ssoOptions } = await import('@/lib/auth/sso')
        const getRole = (ssoOptions as { organizationProvisioning?: { getRole?: (ctx: { userInfo: { attributes?: Record<string, unknown> } }) => Promise<string> | string } } | undefined)?.organizationProvisioning?.getRole
        expect(await getRole?.({ userInfo: { attributes: { department: 'IT', jobTitle: 'Manager' } } })).toBe('member')
    })
})
