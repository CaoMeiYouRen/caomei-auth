import { describe, it, expect, vi, beforeEach } from 'vitest'
import { defineEventHandler } from 'h3'
import fs from 'fs-extra'
import handler from '@/server/api/index'

// Polyfill auto-imports
;(globalThis as any).defineEventHandler = defineEventHandler

// Mock dependencies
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

describe('server/api/index', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('hides the version by default and does not read package.json', async () => {
        const result = await handler({} as any)

        expect(result).toEqual({
            statusCode: 200,
            statusMessage: 'OK',
            message: 'Hello, Caomei Auth!',
            data: {},
        })
        expect(fs.readJSON).not.toHaveBeenCalled()
    })
})
