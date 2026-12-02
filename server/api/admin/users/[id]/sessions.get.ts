import { defineEventHandler } from 'h3'
import { MoreThan } from 'typeorm'
import { dataSource } from '@/server/database'
import { Session } from '@/server/entities/session'
import { User } from '@/server/entities/user'
import { checkAdmin } from '@/server/utils/check-admin'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'
import { validateParamsSafe } from '@/server/utils/validation'
import { idParamSchema } from '@/utils/shared/api-schemas'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'

/**
 * 管理员查看指定用户的会话列表（阶段 25 M1.2）。
 *
 * 只返回 `session.id` 与展示字段，不下发 `session.token`；撤销由
 * `POST /api/admin/sessions/{id}/revoke` 按 ID 完成。
 */
export default defineEventHandler(async (event) => {
    await checkAdmin(event)
    const { t } = await getServerI18n(event)
    const params = await validateParamsSafe(event, idParamSchema, { errorMap: createZodErrorMap(t), translate: t })
    if (!params.success) {
        throw await createLocalizedError(event, { statusCode: 400, key: 'errors.admin.paramsInvalid' })
    }

    const user = await dataSource.getRepository(User).findOne({ where: { id: params.data.id }, select: ['id'] })
    if (!user) {
        throw await createLocalizedError(event, { statusCode: 404, key: 'errors.admin.userNotFound' })
    }

    const sessions = await dataSource.getRepository(Session).find({
        /* 弹窗标题为「活跃会话」：只返回未过期会话，过期记录在日志页排查 */
        where: { userId: params.data.id, expiresAt: MoreThan(new Date()) },
        order: { createdAt: 'DESC' },
        take: 50,
        select: ['id', 'ipAddress', 'userAgent', 'createdAt', 'expiresAt'],
    })

    return {
        status: true,
        data: {
            sessions: sessions.map((session) => ({
                id: session.id,
                ipAddress: session.ipAddress,
                userAgent: session.userAgent,
                createdAt: session.createdAt,
                expiresAt: session.expiresAt,
            })),
        },
    }
})
