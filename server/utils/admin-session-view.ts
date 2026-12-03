import dayjs from 'dayjs'
import { parseUserAgent } from '@/utils/shared/useragent'

/**
 * 管理端会话视图的唯一序列化入口（阶段 27 M2.3 / D127）。
 *
 * 日志页与会话弹窗此前各自拼装字段，已经出现漂移风险；这里统一产出
 * 展示所需的会话字段（不含 `token`），两处列表都从这里取值。
 */
export const ADMIN_SESSION_LIST_LIMIT = 50

export interface AdminSessionViewSource {
    id: string
    userId?: string | null
    user?: {
        id: string
        name?: string | null
        email: string
        image?: string | null
    } | null
    ipAddress?: string | null
    userAgent?: string | null
    createdAt?: Date | string
    loginTime?: Date | string
    expiresAt: Date | string
    isActive?: boolean
    location?: string
    device?: {
        browser: string
        os: string
        device?: string
        isMobile?: boolean
    } | null
    provider?: string
}

export interface AdminSessionView {
    id: string
    userId?: string
    user?: AdminSessionViewSource['user']
    ipAddress: string | null
    userAgent: string | null
    createdAt: Date | string
    loginTime: Date | string
    expiresAt: Date | string
    isActive: boolean
    location: string
    device: ReturnType<typeof parseUserAgent> | NonNullable<AdminSessionViewSource['device']>
    provider: string
}

/**
 * 把会话实体 / Demo 数据归一化为管理端展示视图。
 *
 * 不读取 `token`；日志页的 `loginTime` 与弹窗的 `createdAt` 都来自同一会话创建时间。
 */
export function toAdminSessionView(session: AdminSessionViewSource): AdminSessionView {
    const createdAt = session.createdAt ?? session.loginTime ?? new Date(0)
    const expiresAt = session.expiresAt
    return {
        id: session.id,
        ...(session.userId ? { userId: session.userId } : {}),
        /* 只下发列表展示所需的用户字段，避免把 User 实体的手机号 / 角色 / 封禁信息带出 */
        ...(session.user
            ? {
                user: {
                    id: session.user.id,
                    name: session.user.name ?? null,
                    email: session.user.email,
                    image: session.user.image ?? null,
                },
            }
            : {}),
        ipAddress: session.ipAddress ?? null,
        userAgent: session.userAgent ?? null,
        createdAt,
        loginTime: session.loginTime ?? createdAt,
        expiresAt,
        isActive: session.isActive ?? dayjs(expiresAt).isAfter(dayjs()),
        location: session.location ?? '',
        device: session.device ?? parseUserAgent(session.userAgent || ''),
        provider: session.provider ?? 'email',
    }
}
