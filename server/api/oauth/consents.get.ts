import { defineEventHandler } from 'h3'
import { OAuthConsent } from '@/server/entities/oauth-consent'
import { OAuthClient } from '@/server/entities/oauth-client'
import { dataSource } from '@/server/database'
import { getUserSession } from '@/server/utils/get-user-session'
import { getServerI18n } from '@/server/utils/i18n'
import logger from '@/server/utils/logger'
import { sanitizeHttpUrl } from '@/utils/shared/validate'

export default defineEventHandler(async (event) => {
    const { t } = await getServerI18n(event)
    try {
        const userSession = await getUserSession(event)

        if (!userSession?.user?.id) {
            throw createError({
                statusCode: 401,
                statusMessage: 'Unauthorized',
                message: t('errors.auth.loginRequired'),
            })
        }

        const userId = userSession.user.id

        // 1.7 起授权同意记录存在即代表已授权，不再有 consentGiven 字段
        const consents = await dataSource
            .getRepository(OAuthConsent)
            .find({
                where: { userId },
            })

        // 处理查询结果，合并应用信息
        const authorizedApps: {
            id: string
            clientId: string
            consentedAt: Date
            scopes: string[]
            application: {
                name: string
                description: string
                logoUri?: string
                clientUri?: string
                tosUri?: string
                policyUri?: string
            }
        }[] = []
        for (const consent of consents) {
            const application = await dataSource
                .getRepository(OAuthClient)
                .findOne({
                    where: { clientId: consent.clientId },
                })

            if (application && !application.disabled) {
                authorizedApps.push({
                    id: consent.id,
                    clientId: consent.clientId,
                    consentedAt: consent.createdAt,
                    scopes: consent.scopes ?? [],
                    application: {
                        name: application.name,
                        description: application.description,
                        logoUri: sanitizeHttpUrl(application.icon),
                        clientUri: sanitizeHttpUrl(application.uri),
                        tosUri: sanitizeHttpUrl(application.tos),
                        policyUri: sanitizeHttpUrl(application.policy),
                    },
                })
            }
        }

        return {
            status: 200,
            success: true,
            data: authorizedApps,
        }
    } catch (error) {
        if (error instanceof Error && 'statusCode' in error) {
            throw error
        }

        logger.error('Failed to list OAuth consents', {
            error: error instanceof Error ? error.message : String(error),
        })
        return {
            status: 500,
            success: false,
            message: t('errors.oauth.consentsFetchFailed'),
            data: null,
        }
    }
})
