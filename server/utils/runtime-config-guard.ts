import {
    findSsoTrustPreconditionViolations,
    type SsoTrustPreconditionInput,
} from '@/utils/shared/sso-trust-precondition'
import {
    findSsoAdminRoleWarnings,
    type SsoAdminAttributeGrantMode,
} from '@/utils/shared/sso-admin-role'

/**
 * 生产运行时配置守卫（阶段 23 安全加固）。
 *
 * 背景：
 * - `.env.example` 的历史示例密钥可以直接被复制到生产，better-auth 只会告警不会拒绝；
 * - `NUXT_PUBLIC_AUTH_BASE_URL` 缺失时，验证 / 重置邮件链接会按请求 Host 推导，
 *   可被伪造 Host 的请求用于钓鱼或预注册。
 *
 * 这里在 Nitro 启动时做 fail-closed 校验，避免「带病上线」。
 */

/** 已知的示例 / 低强度密钥，生产环境一律拒绝 */
export const WEAK_AUTH_SECRETS = new Set([
    'better-auth-secret-123456789',
    'CHANGE_ME_please_run_openssl_rand_base64_32',
    'your-super-secret-key-at-least-32-characters',
    'changeme',
    'secret',
])

export interface RuntimeConfigInput {
    nodeEnv?: string
    authSecret?: string
    authBaseUrl?: string
}

export interface SsoAdminRoleGuardInput {
    /** SSO_ADMIN_ATTRIBUTE_GRANT 是否提供了非法取值（回落 disabled 并告警 / 严格模式拒绝启动） */
    invalidGrantMode?: boolean
}

export interface StartupConfigWarningInput {
    ssoAdminRole: {
        mode: SsoAdminAttributeGrantMode
        invalidGrantMode?: boolean
    }
}

export interface StartupConfigInput extends RuntimeConfigInput {
    /** SSO trustEmailVerified 前提输入（阶段 42 M1.2 / SF-04） */
    ssoTrust: SsoTrustPreconditionInput
    /** SSO 管理员属性直授配置输入（SF-03） */
    ssoAdminRole?: SsoAdminRoleGuardInput
}

/** 汇总启动期全部配置违规项（运行时基础配置 + SSO trustEmailVerified 前提 + SF-03 非法取值；不受 NODE_ENV 限制） */
export function collectStartupConfigViolations(input: StartupConfigInput): string[] {
    const violations = [
        ...findRuntimeConfigViolations(input),
        ...findSsoTrustPreconditionViolations(input.ssoTrust),
    ]
    if (input.ssoAdminRole?.invalidGrantMode) {
        violations.push(
            'SSO_ADMIN_ATTRIBUTE_GRANT has an invalid value; use disabled, allowlist, or legacy (falling back to disabled)',
        )
    }
    return violations
}

/** 汇总非阻断启动告警（legacy 过渡 / 非法取值提示等；日志中不包含任何凭据） */
export function collectStartupConfigWarnings(input: StartupConfigWarningInput): string[] {
    return findSsoAdminRoleWarnings(input.ssoAdminRole)
}

/** 返回生产环境下的配置违规项；非生产环境返回空数组 */
export function findRuntimeConfigViolations(input: RuntimeConfigInput): string[] {
    if (input.nodeEnv !== 'production') {
        return []
    }
    const violations: string[] = []

    const secret = input.authSecret?.trim() ?? ''
    if (!secret) {
        violations.push('AUTH_SECRET is not set')
    } else if (WEAK_AUTH_SECRETS.has(secret)) {
        violations.push('AUTH_SECRET uses an example value')
    } else if (secret.length < 32) {
        violations.push('AUTH_SECRET is shorter than 32 characters')
    }

    const baseUrl = input.authBaseUrl?.trim() ?? ''
    if (!baseUrl) {
        violations.push('NUXT_PUBLIC_AUTH_BASE_URL is not set')
    } else {
        try {
            const parsed = new URL(baseUrl)
            if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
                violations.push('NUXT_PUBLIC_AUTH_BASE_URL must be an absolute http(s) URL')
            }
        } catch {
            violations.push('NUXT_PUBLIC_AUTH_BASE_URL is not a valid absolute URL')
        }
    }

    return violations
}
