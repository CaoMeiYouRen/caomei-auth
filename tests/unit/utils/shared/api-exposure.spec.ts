import { describe, expect, it } from 'vitest'
import { resolveApiVersionData, resolveSocialIncludeDisabled } from '@/utils/shared/api-exposure'

describe('utils/shared/api-exposure (fingerprint minimization)', () => {
    it('hides /api version data by default and exposes only when enabled', () => {
        expect(resolveApiVersionData({ exposeVersion: false, version: '1.2.3' })).toEqual({})
        expect(resolveApiVersionData({ exposeVersion: true, version: '1.2.3' })).toEqual({ version: '1.2.3' })
        expect(resolveApiVersionData({ exposeVersion: true, version: undefined })).toEqual({ version: 'unknown' })
        expect(resolveApiVersionData({ exposeVersion: true, version: '' })).toEqual({ version: 'unknown' })
    })

    it('allows includeDisabled only for authenticated sessions unless legacy anonymous switch is on', () => {
        expect(resolveSocialIncludeDisabled({ requested: false, authenticated: true, allowAnonymousDisabled: false })).toBe(false)
        expect(resolveSocialIncludeDisabled({ requested: false, authenticated: false, allowAnonymousDisabled: true })).toBe(false)

        expect(resolveSocialIncludeDisabled({ requested: true, authenticated: false, allowAnonymousDisabled: false })).toBe(false)
        expect(resolveSocialIncludeDisabled({ requested: true, authenticated: true, allowAnonymousDisabled: false })).toBe(true)

        expect(resolveSocialIncludeDisabled({ requested: true, authenticated: false, allowAnonymousDisabled: true })).toBe(true)
        expect(resolveSocialIncludeDisabled({ requested: true, authenticated: true, allowAnonymousDisabled: true })).toBe(true)
    })
})
