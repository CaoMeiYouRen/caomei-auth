import { defineEventHandler, readBody, createError, getRouterParam } from 'h3'
import { SSOProvider } from '@/server/entities/sso-provider'
import { dataSource } from '@/server/database'
import { checkAdmin } from '@/server/utils/check-admin'
import logger from '@/server/utils/logger'
import { sanitizeSsoProvider } from '@/server/utils/sso-provider-view'
import { applySsoProviderPatch, type SsoProviderPatch } from '@/server/utils/sso-provider-update'
import { ssoProviderUpdateSchema } from '@/utils/shared/schemas'
import { resolveValidationMessage } from '@/utils/shared/zod-messages'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'

export default defineEventHandler(async (event) => {
    await checkAdmin(event)
    const { t } = await getServerI18n(event)

    try {
        const providerId = getRouterParam(event, 'id')
        if (!providerId) {
            throw await createLocalizedError(event, {
                statusCode: 400,
                key: 'errors.admin.ssoProviderIdRequired',
            })
        }

        const ssoProviderRepository = dataSource.getRepository(SSOProvider)
        const provider = await ssoProviderRepository.findOne({
            where: { id: providerId },
        })

        if (!provider) {
            throw await createLocalizedError(event, {
                statusCode: 404,
                key: 'errors.admin.ssoProviderNotFound',
            })
        }

        // 更新 SSO 提供商
        const body = await readBody(event)

        const validationResult = ssoProviderUpdateSchema.safeParse(body, { error: createZodErrorMap(t) })
        if (!validationResult.success) {
            throw createError({
                statusCode: 400,
                statusMessage: resolveValidationMessage(validationResult.error?.issues[0]?.message, t) || t('errors.admin.paramsInvalid'),
            })
        }

        const validatedData = validationResult.data

        /* 只更新提交的字段；`***` / 空串 / 未提交的密钥保持原值，显式清除走 clearSecrets（阶段 31 M2.1） */
        const updatedProvider = await ssoProviderRepository.save(
            applySsoProviderPatch(provider, validatedData as SsoProviderPatch),
        )

        return {
            success: true,
            data: sanitizeSsoProvider(updatedProvider),
            message: t('errors.admin.ssoUpdated'),
        }
    } catch (error: any) {
        logger.error('Failed to update SSO provider', {
            error: error.message,
            providerId: getRouterParam(event, 'id'),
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
