import { H3Event } from 'h3'

import { limiterStorage } from '@/server/database/storage'
import { createLocalizedError } from '@/server/utils/i18n'
import { normalizeAuthPath } from '@/utils/shared/auth-paths'
import { resolveRequestIp } from '@/server/utils/client-ip'

interface RateLimitOptions {
    // 窗口时间，秒
    window: number
    // 最大请求次数
    max: number
    /**
     * 自定义计数作用域（默认使用归一化路径）。
     *
     * 多个端点需要共享同一配额时（如所有发送类端点共用「单 IP 每日发送上限」），
     * 传入固定 scope 可避免按路径拆分出多个桶。
     */
    scope?: string
}

export async function rateLimit(event: H3Event, options: RateLimitOptions) {
    /* 只采信来自可信代理的 XFF，防止客户端伪造来源 IP 拆分限流桶 */
    const ip = resolveRequestIp(event) || 'unknown'
    // 按归一化路径计数，避免 `/api/file/./upload` 之类点段路径把同一端点拆成多个桶
    const key = `ratelimit:${ip}:${options.scope ?? normalizeAuthPath(event.path)}`
    const $store = limiterStorage
    const count = await $store.increment(key, options.window)

    if (count > options.max) {
        throw await createLocalizedError(event, {
            statusCode: 429,
            key: 'errors.auth.rateLimited',
        })
    }
}
