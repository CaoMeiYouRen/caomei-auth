import { defineEventHandler } from 'h3'
import { OAuthClient } from '@/server/entities/oauth-client'
import { dataSource } from '@/server/database'
import { getServerI18n } from '@/server/utils/i18n'
import { validateParamsSafe } from '@/server/utils/validation'
import { idParamSchema } from '@/utils/shared/api-schemas'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'
import logger from '@/server/utils/logger'
import { sanitizeHttpUrl } from '@/utils/shared/validate'

export default defineEventHandler(async (event) => {
    const { t } = await getServerI18n(event)
    try {
        const paramsResult = await validateParamsSafe(event, idParamSchema, {
            errorMap: createZodErrorMap(t),
            translate: t,
        })

        if (!paramsResult.success) {
            return paramsResult.error
        }

        const { id: clientId } = paramsResult.data

        const application = await dataSource
            .getRepository(OAuthClient)
            .findOne({
                where: { clientId },
            })

        if (!application || application.disabled) {
            return {
                status: 404,
                success: false,
                message: t('errors.oauth.clientNotFound'),
                data: null,
            }
        }

        // 返回公开信息（不包含客户端密钥）
        return {
            status: 200,
            success: true,
            data: {
                id: application.id,
                clientId: application.clientId,
                name: application.name,
                description: application.description,
                /* 历史数据可能包含非 http(s) 协议，输出前统一兜底 */
                clientUri: sanitizeHttpUrl(application.uri),
                logoUri: sanitizeHttpUrl(application.icon),
                scope: (application.scopes ?? []).join(' '),
                tosUri: sanitizeHttpUrl(application.tos),
                policyUri: sanitizeHttpUrl(application.policy),
                type: application.applicationType,
                // 不返回敏感信息
                // clientSecret: application.clientSecret,
                // redirectURLs: application.redirectUris,
            },
        }
    } catch (error) {
        logger.error('Failed to load public OAuth client metadata', {
            error: error instanceof Error ? error.message : String(error),
        })
        return {
            status: 500,
            success: false,
            message: t('errors.oauth.clientFetchFailed'),
            data: null,
        }
    }
})
