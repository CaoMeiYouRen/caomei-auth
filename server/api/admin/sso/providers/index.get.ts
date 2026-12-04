import { defineEventHandler } from 'h3'
import { Like } from 'typeorm'
import { SSOProvider } from '@/server/entities/sso-provider'
import { dataSource } from '@/server/database'
import { checkAdmin } from '@/server/utils/check-admin'
import logger from '@/server/utils/logger'
import { sanitizeSsoProvider } from '@/server/utils/sso-provider-view'
import { validateQuery } from '@/server/utils/validation'
import { ssoProvidersQuerySchema, type SSOProvidersQuery } from '@/utils/shared/api-schemas'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'

export default defineEventHandler(async (event) => {
    await checkAdmin(event)
    const { t } = await getServerI18n(event)

    // 使用 Zod 校验查询参数
    const query: SSOProvidersQuery = await validateQuery(event, ssoProvidersQuerySchema, { errorMap: createZodErrorMap(t) })
    const { page, limit, search, sortField, sortOrder, type, enabled } = query

    try {
        // 获取 SSO 提供商列表
        const ssoProviderRepository = dataSource.getRepository(SSOProvider)

        let where: any[] = []
        if (search) {
            where = [
                { name: Like(`%${search}%`) },
                { providerId: Like(`%${search}%`) },
                { domain: Like(`%${search}%`) },
                { issuer: Like(`%${search}%`) },
            ]
        } else {
            where = [{}]
        }

        where = where.map((cond) => {
            if (type) {
                cond.type = type
            }
            if (enabled !== undefined) {
                cond.enabled = enabled
            }
            return cond
        })

        const [providers, total] = await ssoProviderRepository.findAndCount({
            where,
            skip: page * limit,
            take: limit,
            order: {
                [sortField]: sortOrder,
            },
            relations: ['user'],
        })

        // 隐藏敏感信息
        const sanitizedProviders = providers.map((provider) => sanitizeSsoProvider(provider))

        return {
            success: true,
            data: sanitizedProviders,
            total,
        }
    } catch (error: any) {
        logger.error('Failed to get SSO providers list', {
            error: error.message,
        })

        throw await createLocalizedError(event, {
            statusCode: 500,
            key: 'errors.server.internal',
        })
    }
})
