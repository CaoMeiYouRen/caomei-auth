import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    buildDatabaseSslOptions,
    buildDatabaseSslOptionsFromEnv,
    findDatabaseTlsNotices,
    resolveDatabaseSslRejectUnauthorized,
} from '@/utils/shared/database-tls'

const ENV_KEYS = ['DATABASE_SSL', 'DATABASE_SSL_CA', 'DATABASE_SSL_REJECT_UNAUTHORIZED'] as const
let originalEnv: Record<string, string | undefined> = {}

describe('database TLS defaults (SF-06)', () => {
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

    it('defaults to verification only when a CA is provided (2026-12-29 rollback) and honors explicit values', () => {
        expect(resolveDatabaseSslRejectUnauthorized(undefined)).toBe(false)
        expect(resolveDatabaseSslRejectUnauthorized(undefined, 'ca-pem')).toBe(true)
        expect(resolveDatabaseSslRejectUnauthorized('false')).toBe(false)
        expect(resolveDatabaseSslRejectUnauthorized('false', 'ca-pem')).toBe(false)
        expect(resolveDatabaseSslRejectUnauthorized('true')).toBe(true)
        expect(resolveDatabaseSslRejectUnauthorized('False')).toBe(true)
        expect(resolveDatabaseSslRejectUnauthorized('0')).toBe(true)
        expect(resolveDatabaseSslRejectUnauthorized('')).toBe(true)
        expect(resolveDatabaseSslRejectUnauthorized(' false ')).toBe(true)
    })

    it('reports startup notices without blocking and without leaking CA / credentials', () => {
        const secretCa = '-----BEGIN CERTIFICATE-----SECRET-CA-CONTENT-----END CERTIFICATE-----'
        expect(findDatabaseTlsNotices({ databaseSsl: false, rejectUnauthorized: false })).toEqual({ errors: [], warnings: [] })
        expect(findDatabaseTlsNotices({ databaseSsl: true, databaseSslCa: 'ca-pem', rejectUnauthorized: true })).toEqual({ errors: [], warnings: [] })

        const noCa = findDatabaseTlsNotices({ databaseSsl: true, rejectUnauthorized: true })
        expect(noCa.errors).toHaveLength(1)
        expect(noCa.errors[0]).toContain('DATABASE_SSL_CA')
        expect(noCa.errors[0]).toContain('DATABASE_SSL_REJECT_UNAUTHORIZED=false')
        expect(noCa.warnings).toEqual([])
        expect(noCa.errors.join(' ')).not.toContain('SECRET-CA-CONTENT')

        const disabledNoCa = findDatabaseTlsNotices({ databaseSsl: true, rejectUnauthorized: false })
        expect(disabledNoCa.errors).toEqual([])
        expect(disabledNoCa.warnings).toHaveLength(1)
        expect(disabledNoCa.warnings[0]).toContain('DATABASE_SSL_CA')
        expect(disabledNoCa.warnings[0]).toContain('DATABASE_SSL_REJECT_UNAUTHORIZED=true')

        const disabledWithCa = findDatabaseTlsNotices({
            databaseSsl: true,
            databaseSslCa: secretCa,
            rejectUnauthorized: false,
        })
        expect(disabledWithCa.errors).toEqual([])
        expect(disabledWithCa.warnings).toHaveLength(1)
        expect(disabledWithCa.warnings[0]).toContain('DATABASE_SSL_REJECT_UNAUTHORIZED=false')
        expect(disabledWithCa.warnings[0]).not.toContain('SECRET-CA-CONTENT')
    })

    it('builds driver TLS options with CA newline normalization (default verify) and explicit opt-out', () => {
        expect(buildDatabaseSslOptions({ databaseSsl: false, rejectUnauthorized: true })).toBe(false)
        expect(buildDatabaseSslOptions({ databaseSsl: true, rejectUnauthorized: true }))
            .toEqual({ rejectUnauthorized: true })
        expect(buildDatabaseSslOptions({
            databaseSsl: true,
            databaseSslCa: '-----BEGIN-----\nLINE2\n-----END-----',
            rejectUnauthorized: true,
        })).toEqual({
            rejectUnauthorized: true,
            ca: '-----BEGIN-----\nLINE2\n-----END-----'.replace(/\\n/gu, '\n'),
        })
        expect(buildDatabaseSslOptions({
            databaseSsl: true,
            databaseSslCa: 'ca',
            rejectUnauthorized: false,
        })).toEqual({ rejectUnauthorized: false, ca: 'ca' })
    })

    it('derives script TLS options from env with compatible default, CA verification and explicit opt-out', () => {
        expect(buildDatabaseSslOptionsFromEnv({ DATABASE_SSL: 'true' })).toEqual({ rejectUnauthorized: false })
        expect(buildDatabaseSslOptionsFromEnv({ DATABASE_SSL: 'true', DATABASE_SSL_REJECT_UNAUTHORIZED: 'true' }))
            .toEqual({ rejectUnauthorized: true })
        expect(buildDatabaseSslOptionsFromEnv({ DATABASE_SSL: 'true', DATABASE_SSL_REJECT_UNAUTHORIZED: 'false' }))
            .toEqual({ rejectUnauthorized: false })
        expect(buildDatabaseSslOptionsFromEnv({
            DATABASE_SSL: 'true',
            DATABASE_SSL_CA: 'line1\\nline2',
        })).toEqual({ rejectUnauthorized: true, ca: 'line1\nline2' })
        expect(buildDatabaseSslOptionsFromEnv({
            DATABASE_SSL: 'true',
            DATABASE_SSL_CA: 'line1\\nline2',
            DATABASE_SSL_REJECT_UNAUTHORIZED: 'true',
        })).toEqual({ rejectUnauthorized: true, ca: 'line1\nline2' })
        expect(buildDatabaseSslOptionsFromEnv({ DATABASE_SSL: 'false', DATABASE_SSL_REJECT_UNAUTHORIZED: 'false' })).toBe(false)
    })

    it('marks default verification when CA is provided', () => {
        expect(findDatabaseTlsNotices({
            databaseSsl: true,
            databaseSslCa: 'ca-pem',
            rejectUnauthorized: true,
        })).toEqual({ errors: [], warnings: [] })
    })

    it('env layer restores compatible default when unset and verifies when CA is provided', async () => {
        process.env.DATABASE_SSL = 'true'
        delete process.env.DATABASE_SSL_CA
        delete process.env.DATABASE_SSL_REJECT_UNAUTHORIZED
        vi.resetModules()
        const env = await import('@/utils/shared/env')
        expect(env.DATABASE_SSL).toBe(true)
        expect(env.DATABASE_SSL_REJECT_UNAUTHORIZED).toBe(false)

        process.env.DATABASE_SSL_REJECT_UNAUTHORIZED = 'true'
        vi.resetModules()
        const explicitEnv = await import('@/utils/shared/env')
        expect(explicitEnv.DATABASE_SSL_REJECT_UNAUTHORIZED).toBe(true)

        delete process.env.DATABASE_SSL_REJECT_UNAUTHORIZED
        process.env.DATABASE_SSL_CA = 'ca-pem'
        vi.resetModules()
        const caEnv = await import('@/utils/shared/env')
        expect(caEnv.DATABASE_SSL_REJECT_UNAUTHORIZED).toBe(true)

        process.env.DATABASE_SSL_REJECT_UNAUTHORIZED = 'false'
        vi.resetModules()
        const disabledEnv = await import('@/utils/shared/env')
        expect(disabledEnv.DATABASE_SSL_REJECT_UNAUTHORIZED).toBe(false)
    })
})

describe('database TLS wiring across server and scripts', () => {
    it('server/database/index.ts consumes the shared TLS helper with parsed env', () => {
        const source = readFileSync(join(process.cwd(), 'server/database/index.ts'), 'utf8')
        expect(source).toMatch(/buildDatabaseSslOptions\(/)
        expect(source).toMatch(/databaseSsl:\s*DATABASE_SSL/)
        expect(source).toMatch(/rejectUnauthorized:\s*DATABASE_SSL_REJECT_UNAUTHORIZED/)
        expect(source).not.toMatch(/rejectUnauthorized:\s*false/)
    })

    it('maintenance and security scripts do not hardcode rejectUnauthorized: false', () => {
        const files = [
            'scripts/maintenance/prune-login-events.mjs',
            'scripts/maintenance/audit-oauth-fragment-redirects.mjs',
            'scripts/security/revoke-two-factor-sessions.mjs',
        ]
        for (const file of files) {
            const source = readFileSync(join(process.cwd(), file), 'utf8')
            expect(source, file).toContain('buildDatabaseSslOptionsFromEnv')
            expect(source, file).not.toMatch(/rejectUnauthorized:\s*false/)
        }
    })
})
