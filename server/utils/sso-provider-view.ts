import type { SSOProvider } from '@/server/entities/sso-provider'

import { SSO_SECRET_MASK } from '@/utils/shared/sso'

/** 敏感字段脱敏后统一使用的占位值；来源见 `utils/shared/sso.ts`，管理端据此判断「已配置」。 */
export { SSO_SECRET_MASK }

type SsoProviderSource = Partial<SSOProvider> | Record<string, unknown>

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * 解析 JSON 配置，打码指定敏感字段后重新序列化。
 *
 * - 字符串形态解析失败时整段打码（fail-closed）：非法 JSON 无法确认其中是否夹带明文凭据，
 *   前端本来也解析不了，宁可丢失回显也不泄漏；
 * - 非对象形态（数组 / 标量）同样整段打码，形态异常不作为「无敏感字段」处理；
 * - 对象形态统一序列化为字符串，避免同一入口出现两种响应形态；
 * - 字段为空时保持原值，不额外制造 `{}`。
 */
function maskJsonSecret(raw: unknown, secretKeys: readonly string[]): unknown {
    if (raw === undefined || raw === null || raw === '') {
        return raw
    }

    let parsed: unknown = raw
    if (typeof raw === 'string') {
        try {
            parsed = JSON.parse(raw)
        } catch {
            return SSO_SECRET_MASK
        }
    }

    if (!isRecord(parsed)) {
        return SSO_SECRET_MASK
    }

    const masked: Record<string, unknown> = { ...parsed }
    for (const secretKey of secretKeys) {
        if (masked[secretKey]) {
            masked[secretKey] = SSO_SECRET_MASK
        }
    }
    return JSON.stringify(masked)
}

/**
 * 将 `sso_provider` 实体转换为管理端响应视图，统一打码凭据字段。
 *
 * 列表 / 详情 / 创建 / 更新四个入口共用，避免同一 API 组出现「读已打码、写回明文」两套口径
 * （阶段 28 M1 / D132）。只改响应，不改实体存储与登录链路。
 */
export function sanitizeSsoProvider(provider: SsoProviderSource): Record<string, unknown> {
    const sanitized: Record<string, unknown> = { ...provider }

    if (sanitized.oidcConfig) {
        sanitized.oidcConfig = maskJsonSecret(sanitized.oidcConfig, ['clientSecret', 'privateKey'])
    }
    if (sanitized.samlConfig) {
        sanitized.samlConfig = maskJsonSecret(sanitized.samlConfig, ['signingKey', 'privateKey'])
    }
    if (sanitized.clientSecret) {
        sanitized.clientSecret = SSO_SECRET_MASK
    }

    return sanitized
}
