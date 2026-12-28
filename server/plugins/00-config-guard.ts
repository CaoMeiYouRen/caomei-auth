import {
    AUTH_BASE_URL,
    AUTH_SECRET,
    DATABASE_SSL,
    DATABASE_SSL_CA,
    DATABASE_SSL_REJECT_UNAUTHORIZED,
    SSO_ADMIN_ATTRIBUTE_GRANT,
    SSO_ADMIN_ATTRIBUTE_GRANT_INVALID,
} from '@/utils/shared/env'
import { AUTH_DISABLED_PATHS } from '@/utils/shared/auth-disabled-paths'
import { findDatabaseTlsNotices } from '@/utils/shared/database-tls'
import {
    SSO_DISABLE_IMPLICIT_SIGN_UP,
    SSO_PROVIDERS_LIMIT,
    SSO_TRUST_EMAIL_VERIFIED,
} from '@/utils/shared/sso-trust-precondition'
import { collectStartupConfigViolations, collectStartupConfigWarnings } from '@/server/utils/runtime-config-guard'
import logger from '@/server/utils/logger'

/**
 * 启动期配置守卫。
 *
 * 默认只做告警：生产环境常见的短密钥 / 缺失基础 URL 不应直接导致整站不可用。
 * 需要强制拒绝启动的部署可通过 `STRICT_RUNTIME_CONFIG=true` 显式开启。
 *
 * 放在 Nitro 插件而不是模块顶层，避免 `nuxt build` 阶段因缺少运行时环境变量而失败。
 */
export default defineNitroPlugin(() => {
    const violations = collectStartupConfigViolations({
        nodeEnv: process.env.NODE_ENV,
        authSecret: AUTH_SECRET,
        authBaseUrl: AUTH_BASE_URL,
        ssoTrust: {
            trustEmailVerified: SSO_TRUST_EMAIL_VERIFIED,
            disableImplicitSignUp: SSO_DISABLE_IMPLICIT_SIGN_UP,
            providersLimit: SSO_PROVIDERS_LIMIT,
            disabledPaths: AUTH_DISABLED_PATHS,
        },
        ssoAdminRole: {
            invalidGrantMode: SSO_ADMIN_ATTRIBUTE_GRANT_INVALID,
        },
    })
    const warnings = collectStartupConfigWarnings({
        ssoAdminRole: {
            mode: SSO_ADMIN_ATTRIBUTE_GRANT,
            invalidGrantMode: SSO_ADMIN_ATTRIBUTE_GRANT_INVALID,
        },
    })
    for (const warning of warnings) {
        logger.warn(`[security] ${warning}`)
    }
    const databaseTlsNotices = findDatabaseTlsNotices({
        databaseSsl: DATABASE_SSL,
        databaseSslCa: DATABASE_SSL_CA,
        rejectUnauthorized: DATABASE_SSL_REJECT_UNAUTHORIZED,
    })
    for (const warning of databaseTlsNotices.warnings) {
        logger.warn(`[security] ${warning}`)
    }
    for (const error of databaseTlsNotices.errors) {
        logger.error(`[security] ${error}`)
    }
    if (!violations.length) {
        return
    }
    for (const violation of violations) {
        logger.error(`[security] ${violation}`)
    }
    if (process.env.STRICT_RUNTIME_CONFIG !== 'true') {
        logger.warn('[security] runtime configuration is not production-grade; set STRICT_RUNTIME_CONFIG=true to refuse startup')
        return
    }
    throw new Error(`Insecure runtime configuration: ${violations.join('; ')}`)
})
