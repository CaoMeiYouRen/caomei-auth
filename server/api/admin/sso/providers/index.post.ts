import { defineEventHandler, readBody, createError } from 'h3'
import { SSOProvider } from '@/server/entities/sso-provider'
import { dataSource } from '@/server/database'
import { checkAdmin } from '@/server/utils/check-admin'
import logger from '@/server/utils/logger'
import { sanitizeSsoProvider } from '@/server/utils/sso-provider-view'
import { isUnchangedSsoSecret } from '@/utils/shared/sso'
import { ssoProviderSchema } from '@/utils/shared/schemas'
import { snowflake } from '@/server/utils/snowflake'
import { resolveValidationMessage } from '@/utils/shared/zod-messages'
import { createLocalizedError, getServerI18n } from '@/server/utils/i18n'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'

export default defineEventHandler(async (event) => {
    const auth = await checkAdmin(event)
    const { t } = await getServerI18n(event)

    let body: any = null
    try {
        // 创建 SSO 提供商
        body = await readBody(event)

        const validationResult = ssoProviderSchema.safeParse(body, { error: createZodErrorMap(t) })
        if (!validationResult.success) {
            throw createError({
                statusCode: 400,
                statusMessage: resolveValidationMessage(validationResult.error?.issues[0]?.message, t) || t('errors.admin.paramsInvalid'),
            })
        }

        const validatedData = validationResult.data

        const {
            type,
            providerId,
            name,
            description,
            issuer,
            domain,
            organizationId,
            enabled,
            metadataUrl,
            clientId,
            clientSecret,
            redirectUri,
            scopes,
            oidcConfig,
            samlConfig,
            additionalConfig,
        } = validatedData

        const ssoProviderRepository = dataSource.getRepository(SSOProvider)

        // 检查 providerId 是否已存在
        const existingProvider = await ssoProviderRepository.findOne({
            where: { providerId },
        })

        if (existingProvider) {
            throw await createLocalizedError(event, {
                statusCode: 409,
                key: 'errors.admin.ssoProviderExists',
            })
        }

        // 创建新的 SSO 提供商
        const newProvider = new SSOProvider()
        newProvider.id = snowflake.generateId()
        newProvider.type = type
        newProvider.providerId = providerId
        newProvider.name = name || providerId
        newProvider.description = description || ''
        newProvider.issuer = issuer
        newProvider.domain = domain
        newProvider.organizationId = organizationId || ''
        newProvider.enabled = enabled !== false // 默认为 true
        newProvider.userId = auth.data?.userId || ''
        newProvider.metadataUrl = metadataUrl || ''
        newProvider.clientId = clientId || oidcConfig?.clientId || ''
        newProvider.clientSecret = (!isUnchangedSsoSecret(clientSecret) ? clientSecret : undefined) || oidcConfig?.clientSecret || ''
        newProvider.redirectUri = redirectUri || ''
        newProvider.scopes = scopes ? scopes.join(',') : ''
        if (type === 'oidc' && oidcConfig) {
            const storedConfig: Record<string, unknown> = { ...oidcConfig }
            /* `private_key_jwt` 私钥与 clientSecret 同等敏感：打码占位不落库 */
            if (isUnchangedSsoSecret(storedConfig.privateKey)) {
                delete storedConfig.privateKey
            }
            newProvider.oidcConfig = JSON.stringify(storedConfig)
        }
        if (type === 'saml' && samlConfig) {
            const storedConfig: Record<string, unknown> = { ...samlConfig }
            /* 打码占位不是真实私钥，创建时直接不落库（密钥应留空，由后续显式设置） */
            for (const key of ['signingKey', 'privateKey'] as const) {
                if (isUnchangedSsoSecret(storedConfig[key])) {
                    delete storedConfig[key]
                }
            }
            /* 前端使用 `certificate`，上游 SAML 读取 `cert`：落库时补齐兼容键 */
            if (typeof storedConfig.certificate === 'string' && !storedConfig.cert) {
                storedConfig.cert = storedConfig.certificate
            }
            newProvider.samlConfig = JSON.stringify(storedConfig)
        }
        if (additionalConfig) {
            newProvider.additionalConfig = JSON.stringify(additionalConfig)
        }

        const savedProvider = await ssoProviderRepository.save(newProvider)

        return {
            success: true,
            data: sanitizeSsoProvider(savedProvider),
            message: t('errors.admin.ssoCreated'),
        }
    } catch (error: any) {
        logger.error('Failed to create SSO provider', {
            error: error.message,
            provider: body?.providerId,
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
