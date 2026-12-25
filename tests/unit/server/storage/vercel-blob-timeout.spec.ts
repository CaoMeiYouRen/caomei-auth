// @vitest-environment node
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, describe, expect, it, vi } from 'vitest'

/**
 * 真实 @vercel/blob 行为验证（不 mock 库）：
 * 超时必须以 AbortError 中止，使库直接 bail（不走默认 10 次退避重试），
 * 总耗时控制在 STORAGE_TIMEOUT_MS 量级。
 */
describe('VercelBlobStorage timeout against real @vercel/blob', () => {
    let server: Server | undefined
    const originalApiUrl = process.env.VERCEL_BLOB_API_URL
    const originalTimeout = process.env.STORAGE_TIMEOUT_MS

    afterEach(() => {
        if (originalApiUrl === undefined) {
            delete process.env.VERCEL_BLOB_API_URL
        } else {
            process.env.VERCEL_BLOB_API_URL = originalApiUrl
        }
        if (originalTimeout === undefined) {
            delete process.env.STORAGE_TIMEOUT_MS
        } else {
            process.env.STORAGE_TIMEOUT_MS = originalTimeout
        }
        server?.closeAllConnections?.()
        server?.close()
        server = undefined
        vi.resetModules()
    })

    it('aborts a hanging upload within the configured timeout without retry backoff', async () => {
        let requests = 0
        server = createServer(() => {
            /* 接受请求但永不响应，模拟上游挂起 */
            requests += 1
        })
        await new Promise<void>((resolve) => {
            server!.listen(0, '127.0.0.1', () => resolve())
        })
        const port = (server.address() as AddressInfo).port
        process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${port}`
        process.env.STORAGE_TIMEOUT_MS = '120'
        vi.resetModules()
        const { VercelBlobStorage } = await import('@/server/storage/vercel-blob')

        const storage = new VercelBlobStorage({
            VERCEL_BLOB_TOKEN: 'vercel_blob_rw_fakestore_secret',
            BLOB_READ_WRITE_TOKEN: '',
        })
        const startedAt = Date.now()
        const error = await storage.upload(Buffer.from('x'), 'a.png', 'image/png').then(
            () => null,
            (reason: unknown) => reason,
        )
        const elapsedMs = Date.now() - startedAt

        expect(error).toBeInstanceOf(Error)
        expect((error as Error).message).toBe('Vercel Blob upload timed out after 120ms')
        expect((error as Error).cause).toBeTruthy()
        expect(elapsedMs).toBeLessThan(2000)
        expect(requests).toBe(1)
    })
})
