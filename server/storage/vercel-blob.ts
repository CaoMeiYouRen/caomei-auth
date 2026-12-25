import { put } from '@vercel/blob'
import type { Storage } from './type'
import { STORAGE_TIMEOUT_MS } from '@/utils/shared/env'
import { createExternalTimeoutError, isExternalTimeoutError } from '@/server/utils/external-timeout'

export interface VercelEnv {
    // Vercel Blob 令牌
    VERCEL_BLOB_TOKEN: string
    // Vercel Blob 读写令牌
    BLOB_READ_WRITE_TOKEN: string
}

/**
 * Vercel Blob 存储
 * 需要设置 VERCEL_BLOB_TOKEN 或 BLOB_READ_WRITE_TOKEN
 */
export class VercelBlobStorage implements Storage {
    private env: VercelEnv

    constructor(env: VercelEnv) {
        this.env = env
    }

    async upload(buffer: Buffer, filename: string, contentType?: string): Promise<{ url: string }> {
        // Vercel Blob 上传逻辑：以 AbortError 中止，库会直接 bail 而不进入默认 10 次退避重试
        const controller = new AbortController()
        const timer = setTimeout(() => {
            controller.abort(new DOMException(`Vercel Blob upload timed out after ${STORAGE_TIMEOUT_MS}ms`, 'AbortError'))
        }, STORAGE_TIMEOUT_MS)
        try {
            const { url } = await put(filename, buffer, {
                token: this.env.VERCEL_BLOB_TOKEN || this.env.BLOB_READ_WRITE_TOKEN,
                access: 'public',
                contentType,
                addRandomSuffix: false,
                abortSignal: controller.signal,
            })
            return { url }
        } catch (error) {
            if (controller.signal.aborted || isExternalTimeoutError(error)) {
                throw createExternalTimeoutError('Vercel Blob upload', STORAGE_TIMEOUT_MS, error)
            }
            throw error
        } finally {
            clearTimeout(timer)
        }
    }
}
