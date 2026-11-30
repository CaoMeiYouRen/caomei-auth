import { createError, defineEventHandler, readBody } from 'h3'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { getUserSession } from '@/server/utils/get-user-session'
import { auditFromEvent } from '@/server/utils/audit-log'
import { rateLimit } from '@/server/utils/rate-limit'
import { requireAccountPassword } from '@/server/utils/password-guard'

const bodySchema = z.object({
    password: z.string().min(1).max(64),
})

/** 关闭两步验证（阶段 9 M1：2FA 开关写审计） */
export default defineEventHandler(async (event) => {
    /* 与上游 /two-factor/* 一致的 3 次/分钟；包装端点不经过 better-auth 路由限流 */
    await rateLimit(event, { window: 60, max: 3 })
    const { user, userId } = await getUserSession(event)
    const body = await readBody(event)
    const parsed = bodySchema.safeParse(body)
    if (!parsed.success) {
        throw createError({
            statusCode: 400,
            message: parsed.error.issues[0]?.message ?? 'Password required',
        })
    }
    await requireAccountPassword(event, userId, parsed.data.password)

    const response = await auth.api.disableTwoFactor({
        body: { password: parsed.data.password },
        headers: event.headers,
    })

    auditFromEvent(event, {
        action: 'twoFactor.disable',
        actorId: userId,
        targetUserId: userId,
        before: { twoFactorEnabled: Boolean((user as { twoFactorEnabled?: boolean }).twoFactorEnabled) },
        after: { twoFactorEnabled: false },
        source: 'web',
    })

    return response
})
