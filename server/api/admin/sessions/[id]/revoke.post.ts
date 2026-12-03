import { defineEventHandler } from 'h3'
import { auth } from '@/lib/auth'
import { dataSource } from '@/server/database'
import { Session } from '@/server/entities/session'
import { checkAdmin } from '@/server/utils/check-admin'
import { auditFromEvent } from '@/server/utils/audit-log'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'
import { validateParamsSafe } from '@/server/utils/validation'
import { idParamSchema } from '@/utils/shared/api-schemas'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'

/**
 * 管理员按会话 ID 撤销单个会话（阶段 25 M1.1 / D113）。
 *
 * 前端只传 `session.id`，服务端解析出 token 后复用 admin 插件的
 * `revokeUserSession`，保留 better-auth 的 cookie cache 与 secondaryStorage
 * 失效语义；不使用 `revokeSession`，避免误删调用者自身会话。
 */
export default defineEventHandler(async (event) => {
    const admin = await checkAdmin(event)
    const { t } = await getServerI18n(event)

    const params = await validateParamsSafe(event, idParamSchema, { errorMap: createZodErrorMap(t), translate: t })
    if (!params.success) {
        throw await createLocalizedError(event, { statusCode: 400, key: 'errors.admin.paramsInvalid' })
    }

    const sessionId = params.data.id
    if (sessionId === admin.data.session.session.id) {
        throw await createLocalizedError(event, { statusCode: 409, key: 'errors.admin.cannotRevokeSelf' })
    }

    const session = await dataSource.getRepository(Session).findOne({
        where: { id: sessionId },
        select: ['id', 'token', 'userId'],
    })
    if (!session) {
        throw await createLocalizedError(event, { statusCode: 404, key: 'errors.admin.sessionNotFound' })
    }

    const result = await auth.api.revokeUserSession({
        body: { sessionToken: session.token },
        headers: event.headers,
    })
    if (!result?.success) {
        throw await createLocalizedError(event, { statusCode: 500, key: 'errors.admin.sessionRevokeFailed' })
    }

    auditFromEvent(event, {
        action: 'session.revoke',
        actorId: admin.data.userId,
        targetUserId: session.userId,
        after: { sessionId: session.id },
        source: 'admin',
    })

    return { status: true }
})
