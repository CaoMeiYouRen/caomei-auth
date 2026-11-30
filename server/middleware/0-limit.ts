import { rateLimit } from '@/server/utils/rate-limit'
import { normalizeAuthPath } from '@/utils/shared/auth-paths'
import { AUTH_SEND_IP_DAILY_LIMIT } from '@/utils/shared/env'

/**
 * 会触发邮件 / 短信投递的 better-auth 端点。
 *
 * better-auth 自带规则是「分钟级」，攻击者仍可用少量 IP 在一天内耗尽全局邮件 / 短信配额，
 * 导致所有用户的验证码与密码重置不可用。这里追加一层「单 IP 每日发送上限」，
 * 所有发送端点共用同一计数桶（`scope`）。
 */
const AUTH_SEND_PATHS = [
    '/api/auth/sign-up',
    '/api/auth/email-otp/send-verification-otp',
    '/api/auth/send-verification-email',
    '/api/auth/magic-link',
    '/api/auth/forget-password',
    '/api/auth/sign-in/email-otp',
    '/api/auth/email-otp/request-password-reset',
    '/api/auth/forget-password/email-otp',
    '/api/auth/email-otp/request-email-change',
    '/api/auth/phone-number/send-otp',
    '/api/auth/phone-number/forget-password',
    '/api/auth/phone-number/request-password-reset',
    '/api/auth/two-factor/send-otp',
    '/api/auth/change-email',
    '/api/auth/request-password-reset',
] as const

export function isAuthSendPath(path: string): boolean {
    return AUTH_SEND_PATHS.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
}

export default defineEventHandler(async (event) => {
    /* 视觉夹具库一次跑 300+ 请求（多语言 × 多视口），会撞 60/分钟限流并让页面缺数据；
     * 固定渲染环境（容器内、仅 CI / 本地视觉任务）跳过限流，生产不受影响。 */
    if (process.env.VISUAL_HARNESS === '1' && process.env.DATABASE_PATH?.includes('.visual')) {
        return
    }
    // 限制 API 请求频率（使用归一化路径，避免点段路径绕过分支判断）
    const path = normalizeAuthPath(event.path)
    if (path.startsWith('/api')) {
        if (path.startsWith('/api/auth')) {
            // auth 路由的分钟级限流由 better-auth 提供；发送类端点额外加单 IP 每日上限
            if (AUTH_SEND_IP_DAILY_LIMIT > 0 && isAuthSendPath(path)) {
                await rateLimit(event, {
                    window: 24 * 60 * 60,
                    max: AUTH_SEND_IP_DAILY_LIMIT,
                    scope: 'auth-send-daily',
                })
            }
            return
        }
        if (path.startsWith('/api/file')) {
            // 限制 文件上传频率
            await rateLimit(event, {
                window: 60,
                max: 5,
            })
            return
        }
        // 如果是 POST/PATCH/PUT/DELETE 请求，限制为 20 次/分钟
        if (event.method === 'POST' || event.method === 'PATCH' || event.method === 'PUT' || event.method === 'DELETE') {
            await rateLimit(event, {
                window: 60,
                max: 20,
            })
            return
        }
        // 否则限制为 60 次/分钟
        await rateLimit(event, {
            window: 60,
            max: 60,
        })

    }
})
