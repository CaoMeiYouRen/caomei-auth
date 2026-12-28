import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
    const logger = { error: vi.fn(), warn: vi.fn() }
    const env = {
        AUTH_SECRET: 'a'.repeat(32),
        AUTH_BASE_URL: 'https://auth.example.com',
        DATABASE_SSL: false,
        DATABASE_SSL_CA: undefined as string | undefined,
        DATABASE_SSL_REJECT_UNAUTHORIZED: true,
        SSO_ADMIN_ATTRIBUTE_GRANT: 'disabled' as 'disabled' | 'allowlist' | 'legacy',
        SSO_ADMIN_ATTRIBUTE_GRANT_INVALID: false,
    }
    return { logger, env }
})

vi.mock('@/server/utils/logger', () => ({ default: mocks.logger }))
vi.mock('@/utils/shared/env', () => mocks.env)

describe('server/plugins/00-config-guard wiring (database TLS / SSO admin warnings)', () => {
    beforeEach(() => {
        vi.resetModules()
        vi.clearAllMocks()
        vi.stubGlobal('defineNitroPlugin', (plugin: () => void) => plugin)
        process.env.NODE_ENV = 'test'
        delete process.env.STRICT_RUNTIME_CONFIG
        Object.assign(mocks.env, {
            AUTH_SECRET: 'a'.repeat(32),
            AUTH_BASE_URL: 'https://auth.example.com',
            DATABASE_SSL: false,
            DATABASE_SSL_CA: undefined,
            DATABASE_SSL_REJECT_UNAUTHORIZED: true,
            SSO_ADMIN_ATTRIBUTE_GRANT: 'disabled',
            SSO_ADMIN_ATTRIBUTE_GRANT_INVALID: false,
        })
    })

    afterEach(() => {
        vi.unstubAllGlobals()
        delete process.env.STRICT_RUNTIME_CONFIG
    })

    async function loadPlugin() {
        const mod = await import('@/server/plugins/00-config-guard')
        return mod.default as unknown as () => void
    }

    it('logs a non-blocking error when DATABASE_SSL=true without CA even under strict runtime config', async () => {
        mocks.env.DATABASE_SSL = true
        mocks.env.DATABASE_SSL_CA = undefined
        mocks.env.DATABASE_SSL_REJECT_UNAUTHORIZED = true
        process.env.STRICT_RUNTIME_CONFIG = 'true'
        const plugin = await loadPlugin()
        expect(() => plugin()).not.toThrow()
        expect(mocks.logger.error).toHaveBeenCalledWith(expect.stringContaining('DATABASE_SSL_CA'))
    })

    it('logs a non-blocking compatibility warning when SSL is enabled without CA and verification is off', async () => {
        mocks.env.DATABASE_SSL = true
        mocks.env.DATABASE_SSL_CA = undefined
        mocks.env.DATABASE_SSL_REJECT_UNAUTHORIZED = false
        const plugin = await loadPlugin()
        plugin()
        expect(mocks.logger.warn).toHaveBeenCalledWith(expect.stringContaining('DATABASE_SSL_CA'))
        expect(mocks.logger.error).not.toHaveBeenCalled()
    })

    it('logs a warning when certificate verification is explicitly disabled even with CA', async () => {
        mocks.env.DATABASE_SSL = true
        mocks.env.DATABASE_SSL_CA = 'ca-pem'
        mocks.env.DATABASE_SSL_REJECT_UNAUTHORIZED = false
        const plugin = await loadPlugin()
        plugin()
        expect(mocks.logger.warn).toHaveBeenCalledWith(expect.stringContaining('DATABASE_SSL_REJECT_UNAUTHORIZED=false'))
        expect(mocks.logger.error).not.toHaveBeenCalled()
    })

    it('does not log CA contents when verification is explicitly disabled', async () => {
        mocks.env.DATABASE_SSL = true
        mocks.env.DATABASE_SSL_CA = 'SECRET-CA-PEM-CONTENT'
        mocks.env.DATABASE_SSL_REJECT_UNAUTHORIZED = false
        const plugin = await loadPlugin()
        plugin()
        expect(mocks.logger.warn).toHaveBeenCalledWith(expect.stringContaining('DATABASE_SSL_REJECT_UNAUTHORIZED=false'))
        const allLogs = [
            ...mocks.logger.warn.mock.calls.flat(),
            ...mocks.logger.error.mock.calls.flat(),
        ].join(' ')
        expect(allLogs).not.toContain('SECRET-CA-PEM-CONTENT')
    })

    it('warns for legacy SSO admin grant and throws for invalid grant under strict mode', async () => {
        mocks.env.SSO_ADMIN_ATTRIBUTE_GRANT = 'legacy'
        const legacyPlugin = await loadPlugin()
        legacyPlugin()
        expect(mocks.logger.warn).toHaveBeenCalledWith(expect.stringContaining('legacy'))
        expect(mocks.logger.error).not.toHaveBeenCalled()

        vi.resetModules()
        vi.clearAllMocks()
        mocks.env.SSO_ADMIN_ATTRIBUTE_GRANT = 'disabled'
        mocks.env.SSO_ADMIN_ATTRIBUTE_GRANT_INVALID = true
        process.env.STRICT_RUNTIME_CONFIG = 'true'
        const invalidPlugin = await loadPlugin()
        expect(() => invalidPlugin()).toThrow(/SSO_ADMIN_ATTRIBUTE_GRANT/)
        expect(mocks.logger.error).toHaveBeenCalledWith(expect.stringContaining('SSO_ADMIN_ATTRIBUTE_GRANT'))
    })
})
