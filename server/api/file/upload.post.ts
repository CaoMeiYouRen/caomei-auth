import { randomUUID } from 'node:crypto'
import { defineEventHandler, isError, readMultipartFormData, type H3Event } from 'h3'
import dayjs from 'dayjs'
import { type FileStorageEnv, getFileStorage } from '@/server/storage/factory'
import { getFileExtension, getFileType } from '@/server/utils/file'
import { auth } from '@/lib/auth'
import { limiterStorage } from '@/server/database/storage'
import logger from '@/server/utils/logger'

import {
    MAX_UPLOAD_SIZE,
    MAX_UPLOAD_SIZE_TEXT,
    UPLOAD_LIMIT_WINDOW,
    UPLOAD_DAILY_LIMIT,
    UPLOAD_SINGLE_USER_DAILY_LIMIT,
    STORAGE_TYPE,
    BUCKET_PREFIX,
} from '@/utils/shared/env'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'

/** multipart 边界与字段头的合理开销上限；超出部分不属于文件内容 */
const MAX_MULTIPART_OVERHEAD = 1024 * 1024

/** 头像上传只允许常见位图格式；SVG 可以携带脚本，明确排除 */
const ALLOWED_IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
])

function readContentLength(event: H3Event): number | null {
    const nodeHeaders = event.node?.req?.headers
    const raw = nodeHeaders?.['content-length'] ?? event.headers?.get?.('content-length')
    const value = Array.isArray(raw) ? raw[0] : raw
    if (value === undefined || value === null || value === '') {
        return null
    }
    const parsed = Number(value)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

/**
 * 没有 Content-Length（chunked 传输）时的兜底限流：
 * 在请求流上累计字节数，超过上限立即断开，避免 readMultipartFormData 无限缓冲。
 */
function attachBodyLimitGuard(event: H3Event, maxBytes: number): { exceeded: () => boolean, dispose: () => void } {
    const req = event.node?.req
    if (!req || typeof req.on !== 'function' || typeof req.off !== 'function') {
        return { exceeded: () => false, dispose: () => {} }
    }
    let received = 0
    let exceeded = false
    const onData = (chunk: Buffer | string) => {
        received += Buffer.byteLength(chunk)
        if (received > maxBytes && !exceeded) {
            exceeded = true
            req.destroy()
        }
    }
    req.on('data', onData)
    return {
        exceeded: () => exceeded,
        dispose: () => req.off('data', onData),
    }
}

export default defineEventHandler(async (event): Promise<{
    status: number
    success: boolean
    message?: string
    url?: string
}> => {
    const { t } = await getServerI18n(event)

    const session = await auth.api.getSession({
        headers: event.headers,
    })

    if (!session?.user) {
        return {
            status: 401,
            success: false,
            message: t('errors.upload.notLoggedIn'),
        }
    }

    /* 读取前先按 Content-Length 拒绝明显超限的请求：
     * readMultipartFormData 会把整个 body 缓冲进内存，事后校验文件大小已经来不及。
     * 缺失 Content-Length（chunked）时不能直接拒绝，改为读取期字节数守卫。 */
    const contentLength = readContentLength(event)
    if (contentLength === 0) {
        return {
            status: 400,
            success: false,
            message: t('errors.upload.invalid'),
        }
    }
    if (contentLength !== null && contentLength > MAX_UPLOAD_SIZE + MAX_MULTIPART_OVERHEAD) {
        return {
            status: 413,
            success: false,
            message: t('errors.upload.tooLarge', { limit: MAX_UPLOAD_SIZE_TEXT }),
        }
    }

    try {

        // 获取存储实例
        const storage = getFileStorage(STORAGE_TYPE, process.env as unknown as FileStorageEnv)

        // 读取表单数据；chunked 请求按字节数守卫，超限直接断开
        const bodyGuard = contentLength === null
            ? attachBodyLimitGuard(event, MAX_UPLOAD_SIZE + MAX_MULTIPART_OVERHEAD)
            : null
        let parts: Awaited<ReturnType<typeof readMultipartFormData>>
        try {
            parts = await readMultipartFormData(event)
        } catch (error) {
            if (bodyGuard?.exceeded()) {
                return {
                    status: 413,
                    success: false,
                    message: t('errors.upload.tooLarge', { limit: MAX_UPLOAD_SIZE_TEXT }),
                }
            }
            throw error
        } finally {
            bodyGuard?.dispose()
        }
        if (!parts) {
            return {
                status: 400,
                success: false,
                message: t('errors.upload.notFound'),
            }
        }

        const filePart = parts.find((part) => part.name === 'file')
        if (!filePart?.filename || !filePart.data) {
            return {
                status: 400,
                success: false,
                message: t('errors.upload.invalid'),
            }
        }
        // 检查文件大小
        if (filePart.data.length > MAX_UPLOAD_SIZE) {
            return {
                status: 400,
                success: false,
                message: t('errors.upload.tooLarge', { limit: MAX_UPLOAD_SIZE_TEXT }),
            }
        }
        // 上传文件

        const fileBuffer = Buffer.from(filePart.data)
        // 只信任魔数检测结果：客户端提供的 Content-Type / filename 都可伪造
        const contentType = await getFileType(fileBuffer)
        if (!contentType || !ALLOWED_IMAGE_TYPES.has(contentType)) {
            return {
                status: 400,
                success: false,
                message: t('errors.upload.invalid'),
            }
        }
        // 后缀只由检测出的 MIME 决定，避免 .html / .svg 等可执行后缀落盘
        const extension = getFileExtension(contentType)
        if (!extension) {
            return {
                status: 400,
                success: false,
                message: t('errors.upload.invalid'),
            }
        }

        /* 配额只在请求体校验通过后累加，避免畸形 / 超限请求消耗每日上传额度 */
        const globalCount = await limiterStorage.increment(
            'upload_global_limit',
            UPLOAD_LIMIT_WINDOW,
        )

        if (globalCount > UPLOAD_DAILY_LIMIT) {
            throw await createLocalizedError(event, {
                statusCode: 429,
                key: 'errors.upload.dailyLimit',
            })
        }

        const userCount = await limiterStorage.increment(
            `user_upload_limit:${session.user.id}`,
            UPLOAD_LIMIT_WINDOW,
        )

        if (userCount > UPLOAD_SINGLE_USER_DAILY_LIMIT) {
            throw await createLocalizedError(event, {
                statusCode: 429,
                key: 'errors.upload.userDailyLimit',
            })
        }

        const timestamp = dayjs().format('YYYYMMDDHHmmssSSS') // 时间戳
        /* 密码学随机段（SF-09 / 阶段 41 M1.4）：12 hex = 48 bit，避免 Math.random 可预测 */
        const random = randomUUID().replaceAll('-', '').slice(0, 12) // 随机字符串，避免文件名冲突
        const key = `${BUCKET_PREFIX}${timestamp}-${random}${extension}` // 文件名

        const { url } = await storage.upload(fileBuffer, key, contentType)

        // 更新用户头像
        await auth.api.updateUser({
            headers: event.headers,
            body: {
                image: url,
            },
        })

        return {
            status: 200,
            success: true,
            url,
        }
    } catch (error) {
        /* 配额 429 等已构造好的 H3 错误必须原样抛出，不能被上传失败分支吞掉 */
        if (isError(error)) {
            throw error
        }
        logger.error('File upload failed', {
            error: error instanceof Error ? error.message : String(error),
            userId: session?.user?.id,
        })
        return {
            status: 400,
            success: false,
            message: t('errors.upload.failed'),
        }
    }
})
