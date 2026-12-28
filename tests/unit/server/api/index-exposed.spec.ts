import { describe, it, expect, vi, beforeEach } from 'vitest'
import { defineEventHandler } from 'h3'
import fs from 'fs-extra'

// Polyfill auto-imports
;(globalThis as any).defineEventHandler = defineEventHandler

vi.mock('fs-extra', () => ({
    default: {
        readJSON: vi.fn(),
    },
}))

vi.mock('@/server/utils/logger', () => ({
    default: {
        error: vi.fn(),
    },
}))

vi.mock('@/utils/shared/env', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/utils/shared/env')>()
    return {
        ...actual,
        API_EXPOSE_VERSION: true,
    }
})

import handler from '@/server/api/index'

describe('server/api/index with API_EXPOSE_VERSION=true', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('returns the package version when explicitly exposed', async () => {
        vi.mocked(fs.readJSON).mockResolvedValue({ version: '1.0.0' })

        const result = await handler({} as any)

        expect(result).toEqual({
            statusCode: 200,
            statusMessage: 'OK',
            message: 'Hello, Caomei Auth!',
            data: {
                version: '1.0.0',
            },
        })
    })

    it('falls back to unknown when package.json cannot be read', async () => {
        vi.mocked(fs.readJSON).mockRejectedValue(new Error('File not found'))

        const result = await handler({} as any)

        expect(result).toEqual({
            statusCode: 200,
            statusMessage: 'OK',
            message: 'Hello, Caomei Auth!',
            data: {
                version: 'unknown',
            },
        })
    })
})
