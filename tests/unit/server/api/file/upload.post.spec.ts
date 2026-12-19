import { describe, it, expect, vi, beforeEach } from 'vitest'
import { readMultipartFormData } from 'h3'
import handler from '@/server/api/file/upload.post'
import { getFileStorage } from '@/server/storage/factory'
import { getFileExtension, getFileType } from '@/server/utils/file'
import { auth } from '@/lib/auth'
import { limiterStorage } from '@/server/database/storage'

// Mock dependencies
vi.mock('h3', async () => {
    const actual = await vi.importActual('h3')
    return {
        ...actual,
        readMultipartFormData: vi.fn(),
    }
})

vi.mock('@/server/storage/factory', () => ({
    getFileStorage: vi.fn(),
}))

vi.mock('@/server/utils/file', () => ({
    getFileExtension: vi.fn(),
    getFileType: vi.fn(),
}))

vi.mock('@/lib/auth', () => ({
    auth: {
        api: {
            getSession: vi.fn(),
            updateUser: vi.fn(),
        },
    },
}))

vi.mock('@/server/database/storage', () => ({
    limiterStorage: {
        increment: vi.fn(),
    },
}))

vi.mock('@/server/utils/logger', () => ({
    default: {
        error: vi.fn(),
    },
}))

// Mock env constants if needed, but they are imported values.
// If they are constants, we might need to mock the module if we want to change them,
// but for now we can assume default values or mock the module.
vi.mock('@/utils/shared/env', async () => {
    const actual = await vi.importActual('@/utils/shared/env')
    return {
        ...actual,
        MAX_UPLOAD_SIZE: 1024 * 1024 * 5, // 5MB
        MAX_UPLOAD_SIZE_TEXT: '5MB',
        UPLOAD_DAILY_LIMIT: 100,
        UPLOAD_SINGLE_USER_DAILY_LIMIT: 10,
        STORAGE_TYPE: 'local',
        BUCKET_PREFIX: 'uploads/',
    }
})

/**
 * 构造带 Content-Length 的最小事件。
 *
 * 上传端点在读取 multipart 之前会拒绝缺失 / 超限的 Content-Length，
 * 避免整包缓冲造成内存耗尽。
 */
function createEvent(contentLength: number | null = 1024) {
    const nodeHeaders: Record<string, string> = contentLength === null ? {} : { 'content-length': String(contentLength) }
    return {
        headers: {
            get: vi.fn((key: string) => {
                const name = key.toLowerCase()
                if (name === 'content-type') {
                    return 'multipart/form-data'
                }
                if (name === 'content-length') {
                    return contentLength === null ? undefined : String(contentLength)
                }
                return undefined
            }),
        },
        node: { req: { headers: nodeHeaders } },
    } as any
}

describe('server/api/file/upload.post', () => {
    const mockStorage = {
        upload: vi.fn(),
    }

    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(getFileStorage).mockReturnValue(mockStorage as any)
        vi.mocked(limiterStorage.increment).mockResolvedValue(1)
        vi.mocked(auth.api.getSession).mockResolvedValue({
            user: { id: 'user-123' },
        } as any)
    })

    it('should upload file successfully', async () => {
        const fileData = Buffer.from('test content')
        vi.mocked(readMultipartFormData).mockResolvedValue([
            { name: 'file', filename: 'test.png', data: fileData, type: 'image/png' },
        ])
        vi.mocked(getFileType).mockResolvedValue('image/png')
        vi.mocked(getFileExtension).mockReturnValue('.png')
        mockStorage.upload.mockResolvedValue({ url: 'https://example.com/uploads/test.png' })

        const event = createEvent()

        const result = await handler(event as any)

        expect(auth.api.getSession).toHaveBeenCalled()
        expect(limiterStorage.increment).toHaveBeenCalledTimes(2)
        expect(getFileStorage).toHaveBeenCalledWith('local', expect.any(Object))
        expect(mockStorage.upload).toHaveBeenCalledWith(
            expect.anything(),
            expect.stringMatching(/^uploads\/\d{17}-[0-9a-f]{12}\.png$/),
            'image/png', // Content-Type from filePart.type
        )
        expect(result).toEqual({
            status: 200,
            success: true,
            url: 'https://example.com/uploads/test.png',
        })
    })

    it('uses a cryptographic random segment for each upload key (SF-09)', async () => {
        const fileData = Buffer.from('test content')
        vi.mocked(readMultipartFormData).mockResolvedValue([
            { name: 'file', filename: 'test.png', data: fileData, type: 'image/png' },
        ])
        vi.mocked(getFileType).mockResolvedValue('image/png')
        vi.mocked(getFileExtension).mockReturnValue('.png')
        mockStorage.upload.mockResolvedValue({ url: 'https://example.com/uploads/test.png' })
        const randomSpy = vi.spyOn(Math, 'random')
        try {
            await handler(createEvent() as any)
            await handler(createEvent() as any)

            const keys = mockStorage.upload.mock.calls.map((call) => call[1] as string)
            expect(keys).toHaveLength(2)
            expect(keys[0]).not.toBe(keys[1])
            expect(keys[0]).toMatch(/^uploads\/\d{17}-[0-9a-f]{12}\.png$/u)
            expect(keys[1]).toMatch(/^uploads\/\d{17}-[0-9a-f]{12}\.png$/u)
            const segments = keys.map((key) => key.match(/^uploads\/\d{17}-([0-9a-f]{12})\.png$/u)?.[1])
            expect(segments[0]).toBeTruthy()
            expect(segments[1]).toBeTruthy()
            /* 两次调用跨毫秒时仅时间戳不同也能让 key 不同，这里单独锁随机段不同 */
            expect(segments[0]).not.toBe(segments[1])
            expect(randomSpy).not.toHaveBeenCalled()
        } finally {
            randomSpy.mockRestore()
        }
    })

    it('should return 401 if not logged in', async () => {
        vi.mocked(auth.api.getSession).mockResolvedValue(null)

        const event = { headers: new Map() }
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 401,
            success: false,
            message: '未登录',
        })
    })

    it('should throw error if global limit exceeded', async () => {
        vi.mocked(readMultipartFormData).mockResolvedValue([
            { name: 'file', filename: 'a.png', data: Buffer.from('x'), type: 'image/png' },
        ])
        vi.mocked(getFileType).mockResolvedValue('image/png')
        vi.mocked(getFileExtension).mockReturnValue('.png')
        vi.mocked(limiterStorage.increment).mockResolvedValueOnce(101) // Global limit is 100

        await expect(handler(createEvent() as any)).rejects.toThrow('今日上传次数超出限制')
    })

    it('should throw error if user limit exceeded', async () => {
        vi.mocked(readMultipartFormData).mockResolvedValue([
            { name: 'file', filename: 'a.png', data: Buffer.from('x'), type: 'image/png' },
        ])
        vi.mocked(getFileType).mockResolvedValue('image/png')
        vi.mocked(getFileExtension).mockReturnValue('.png')
        vi.mocked(limiterStorage.increment).mockResolvedValueOnce(1) // Global ok
        vi.mocked(limiterStorage.increment).mockResolvedValueOnce(11) // User limit is 10

        await expect(handler(createEvent() as any)).rejects.toThrow('您今日上传次数超出限制')
    })

    it('should return 400 if no file uploaded', async () => {
        vi.mocked(readMultipartFormData).mockResolvedValue(undefined)

        const event = createEvent()
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 400,
            success: false,
            message: '未找到上传文件',
        })
    })

    it('should return 400 if file part is invalid', async () => {
        vi.mocked(readMultipartFormData).mockResolvedValue([])

        const event = createEvent()
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 400,
            success: false,
            message: '无效的文件上传',
        })
    })

    it('should return 400 if file size exceeds limit', async () => {
        const largeData = Buffer.alloc(1024 * 1024 * 6) // 6MB
        vi.mocked(readMultipartFormData).mockResolvedValue([
            { name: 'file', filename: 'large.png', data: largeData, type: 'image/png' },
        ])

        const event = createEvent()
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 400,
            success: false,
            message: '文件大小超出 5MB 限制',
        })
    })

    it('should handle upload errors', async () => {
        const fileData = Buffer.from('test content')
        vi.mocked(readMultipartFormData).mockResolvedValue([
            { name: 'file', filename: 'test.png', data: fileData, type: 'image/png' },
        ])
        vi.mocked(getFileType).mockResolvedValue('image/png')
        vi.mocked(getFileExtension).mockReturnValue('.png')
        
        const error = new Error('Upload failed')
        mockStorage.upload.mockRejectedValue(error)

        const event = createEvent()
        
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 400,
            success: false,
            message: '文件上传失败',
        })
    })

    it('should fall back to guarded read when Content-Length is missing', async () => {
        vi.mocked(readMultipartFormData).mockResolvedValue(undefined)

        const result = await handler(createEvent(null) as any)

        expect(result).toMatchObject({ status: 400, success: false, message: '未找到上传文件' })
        expect(readMultipartFormData).toHaveBeenCalled()
    })

    it('should reject an empty body before reading', async () => {
        const result = await handler(createEvent(0) as any)

        expect(result).toMatchObject({ status: 400, success: false, message: '无效的文件上传' })
        expect(readMultipartFormData).not.toHaveBeenCalled()
    })

    it('should reject oversized Content-Length before reading the body', async () => {
        const result = await handler(createEvent(7 * 1024 * 1024) as any)

        expect(result).toMatchObject({ status: 413, success: false })
        expect(readMultipartFormData).not.toHaveBeenCalled()
    })

    it.each([
        ['text/html', '.html'],
        ['image/svg+xml', '.svg'],
    ])('should reject non-bitmap content type %s', async (detectedType) => {
        vi.mocked(readMultipartFormData).mockResolvedValue([
            { name: 'file', filename: 'payload.bin', data: Buffer.from('payload'), type: detectedType },
        ])
        vi.mocked(getFileType).mockResolvedValue(detectedType)
        vi.mocked(getFileExtension).mockReturnValue('.html')

        const result = await handler(createEvent() as any)

        expect(result).toMatchObject({ status: 400, success: false, message: '无效的文件上传' })
        expect(mockStorage.upload).not.toHaveBeenCalled()
    })
})
