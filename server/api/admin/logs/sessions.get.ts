import { defineEventHandler } from 'h3'
import dayjs from 'dayjs'
import { dataSource } from '@/server/database'
import { Session } from '@/server/entities/session'
import { checkAdmin } from '@/server/utils/check-admin'
import { parseUserAgent } from '@/utils/shared/useragent'
import { isDemoMode, generateDemoSessions } from '@/server/utils/demo-data-generator'
import logger from '@/server/utils/logger'
import { validateQuery } from '@/server/utils/validation'
import { sessionLogsQuerySchema, type SessionLogsQuery } from '@/utils/shared/api-schemas'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'

export default defineEventHandler(async (event) => {
    // 检查管理员权限
    const auth = await checkAdmin(event)
    const { t } = await getServerI18n(event)

    // 使用 Zod 校验查询参数
    const query: SessionLogsQuery = await validateQuery(event, sessionLogsQuerySchema, { errorMap: createZodErrorMap(t) })
    const {
        page,
        limit,
        userId,
        startDate,
        endDate,
        status,
        search,
        ip,
    } = query

    // Demo 模式处理
    if (isDemoMode()) {
        try {
            // 生成假数据
            let allDemoSessions = generateDemoSessions(200)

            // 应用筛选条件
            if (userId) {
                allDemoSessions = allDemoSessions.filter((session) => session.userId === userId)
            }

            if (search) {
                const searchLower = search.toLowerCase()
                allDemoSessions = allDemoSessions.filter((session) =>
                    session.user.name.toLowerCase().includes(searchLower)
                    || session.user.email.toLowerCase().includes(searchLower)
                    || session.ipAddress.toLowerCase().includes(searchLower),
                )
            }

            if (ip) {
                allDemoSessions = allDemoSessions.filter((session) => session.ipAddress === ip)
            }

            if (startDate) {
                const startDateTime = dayjs(startDate).toDate()
                allDemoSessions = allDemoSessions.filter((session) =>
                    session.loginTime >= startDateTime,
                )
            }

            if (endDate) {
                const endDateTime = dayjs(endDate).toDate()
                allDemoSessions = allDemoSessions.filter((session) =>
                    session.loginTime <= endDateTime,
                )
            }

            if (status === 'active') {
                allDemoSessions = allDemoSessions.filter((session) => session.isActive)
            } else if (status === 'expired') {
                allDemoSessions = allDemoSessions.filter((session) => !session.isActive)
            }

            // 分页处理
            const total = allDemoSessions.length
            const offset = (page - 1) * limit
            const paginatedSessions = allDemoSessions.slice(offset, offset + limit)

            return {
                success: true,
                data: {
                    /* Demo 数据同样不向前端下发会话令牌（阶段 25 M1.2） */
                    sessions: paginatedSessions.map((session) => ({
                        id: session.id,
                        userId: session.userId,
                        user: session.user,
                        loginTime: session.loginTime,
                        expiresAt: session.expiresAt,
                        isActive: session.isActive,
                        ipAddress: session.ipAddress,
                        location: session.location,
                        device: session.device,
                        provider: session.provider,
                    })),
                    pagination: {
                        page,
                        limit,
                        total,
                        totalPages: Math.ceil(total / limit),
                    },
                },
            }
        } catch (error) {
            logger.business.sessionLogQueryFailed({
                adminId: auth.data.userId,
                error: error instanceof Error ? error.message : String(error),
                queryParams: { page, limit, userId, startDate, endDate, status, search, ip },
            })
            throw await createLocalizedError(event, {
                statusCode: 500,
                key: 'errors.admin.logsSessionsFailed',
            })
        }
    }

    try {
        const sessionRepo = dataSource.getRepository(Session)

        // 构建查询
        let queryBuilder = sessionRepo
            .createQueryBuilder('session')
            .leftJoinAndSelect('session.user', 'user')
            .orderBy('session.createdAt', 'DESC')

        // 添加筛选条件
        if (userId) {
            queryBuilder = queryBuilder.andWhere('session.userId = :userId', { userId })
        }

        if (search) {
            queryBuilder = queryBuilder.andWhere(
                '(user.name LIKE :search OR user.email LIKE :search OR session.ipAddress LIKE :search)',
                { search: `%${search}%` },
            )
        }

        if (ip) {
            queryBuilder = queryBuilder.andWhere('session.ipAddress = :ip', { ip })
        }

        if (startDate) {
            queryBuilder = queryBuilder.andWhere('session.createdAt >= :startDate', {
                startDate: dayjs(startDate).toDate(),
            })
        }

        if (endDate) {
            queryBuilder = queryBuilder.andWhere('session.createdAt <= :endDate', {
                endDate: dayjs(endDate).toDate(),
            })
        }

        if (status === 'active') {
            queryBuilder = queryBuilder.andWhere('session.expiresAt > :now', {
                now: dayjs().toDate(),
            })
        } else if (status === 'expired') {
            queryBuilder = queryBuilder.andWhere('session.expiresAt <= :now', {
                now: dayjs().toDate(),
            })
        }

        // 获取总数
        const total = await queryBuilder.getCount()

        // 获取分页数据
        const sessions = await queryBuilder
            .skip((page - 1) * limit)
            .take(limit)
            .getMany()

        // 处理会话数据
        const sessionLogs = sessions.map((session) => {
            const userAgent = parseUserAgent(session.userAgent || '')
            const isActive = dayjs(session.expiresAt).isAfter(dayjs())

            return {
                id: session.id,
                userId: session.userId,
                user: {
                    id: session.user.id,
                    name: session.user.name,
                    email: session.user.email,
                    image: session.user.image,
                },
                loginTime: session.createdAt,
                expiresAt: session.expiresAt,
                isActive,
                ipAddress: session.ipAddress,
                location: '未知', // 可以后续集成 IP 地理位置查询
                device: userAgent,
                provider: 'email', // 简化处理，后续可优化
            }
        })

        return {
            success: true,
            data: {
                sessions: sessionLogs,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            },
        }
    } catch (error) {
        logger.business.sessionLogQueryFailed({
            adminId: auth.data.userId,
            error: error instanceof Error ? error.message : String(error),
            queryParams: { page, limit, userId, startDate, endDate, status, search, ip },
        })
        throw await createLocalizedError(event, {
            statusCode: 500,
            key: 'errors.admin.logsSessionsFailed',
        })
    }
})
