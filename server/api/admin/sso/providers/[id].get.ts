import { defineEventHandler } from 'h3'
import { SSOProvider } from '@/server/entities/sso-provider'
import { dataSource } from '@/server/database'
import { checkAdmin } from '@/server/utils/check-admin'
import logger from '@/server/utils/logger'
import { sanitizeSsoProvider } from '@/server/utils/sso-provider-view'
import { validateParams } from '@/server/utils/validation'
import { idParamSchema } from '@/utils/shared/api-schemas'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'

export default defineEventHandler(async (event) => {
    await checkAdmin(event)
    const { t } = await getServerI18n(event)

    try {
        const { id: providerId } = await validateParams(event, idParamSchema, { errorMap: createZodErrorMap(t), translate: t })

        const ssoProviderRepository = dataSource.getRepository(SSOProvider)
        const provider = await ssoProviderRepository.findOne({
            where: { id: providerId },
            relations: ['user'],
        })

        if (!provider) {
            throw await createLocalizedError(event, {
                statusCode: 404,
                key: 'errors.admin.ssoProviderNotFound',
            })
        }

        // 隐藏敏感信息
        const sanitizedProvider = sanitizeSsoProvider(provider)

        return {
            success: true,
            data: sanitizedProvider,
        }
    } catch (error: any) {
        logger.error('Failed to get SSO provider details', {
            error: error.message,
            providerId: error.providerId || 'unknown',
        })

        if (error.statusCode) {
            throw error
        }

        throw await createLocalizedError(event, {
            statusCode: 500,
            key: 'errors.server.internal',
        })
    }
})
