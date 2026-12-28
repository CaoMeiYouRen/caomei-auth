import type { H3Event } from 'h3'
import { createLocalizedError } from './i18n'
import { auth } from '@/lib/auth'

/**
 * 获取当前请求的 session 和 userId，未认证时抛出 401
 */
export async function getUserSession(event: H3Event) {
    const session = await auth.api.getSession({
        headers: event.headers,
    })
    if (!session?.user?.id) {
        throw await createLocalizedError(event, {
            statusCode: 401,
            statusMessage: 'Unauthorized',
            key: 'errors.auth.unauthorized',
        })
    }
    return {
        session,
        user: session.user,
        userId: session.user.id,
    }
}

/**
 * 可选会话解析：匿名 / 会话无效时返回 null，不抛 401。
 * 用于公开接口按登录态决定可选行为（如 `/api/social/providers?includeDisabled=true`）。
 */
export async function getOptionalUserSession(event: H3Event) {
    try {
        const session = await auth.api.getSession({
            headers: event.headers,
        })
        if (!session?.user?.id) {
            return null
        }
        const user = session.user as typeof session.user & { isAnonymous?: boolean }
        /* 匿名插件签发的会话（isAnonymous=true）不等于已登录：按匿名处理，避免绕过匿名限制 */
        if (user.isAnonymous === true) {
            return null
        }
        return {
            session,
            user: session.user,
            userId: session.user.id,
        }
    } catch {
        /* 会话解析失败按匿名处理（fail-closed） */
        return null
    }
}
