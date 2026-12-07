import type { SSOProvider } from '@/server/entities/sso-provider'
import { isUnchangedSsoSecret } from '@/utils/shared/sso'

/** 可显式清除的账号级密钥；与 `ssoProviderUpdateSchema.clearSecrets` 保持一致 */
export const SSO_CLEARABLE_SECRETS = [
    'clientSecret',
    'oidcConfig.clientSecret',
    'oidcConfig.privateKey',
    'samlConfig.signingKey',
    'samlConfig.privateKey',
] as const

export type SsoClearableSecret = typeof SSO_CLEARABLE_SECRETS[number]

/** `PUT /api/admin/sso/providers/[id]` 通过校验后的可写字段 */
export interface SsoProviderPatch {
    name?: string
    description?: string
    issuer?: string
    domain?: string
    organizationId?: string
    enabled?: boolean
    metadataUrl?: string
    clientId?: string
    clientSecret?: string
    redirectUri?: string
    scopes?: string[]
    oidcConfig?: Record<string, unknown>
    samlConfig?: Record<string, unknown>
    additionalConfig?: unknown
    clearSecrets?: SsoClearableSecret[]
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/** 解析已落库的 JSON 配置；损坏时按空对象处理（打码侧对此类数据整体打码，不回显） */
function parseConfigObject(raw: string | null | undefined): Record<string, unknown> {
    if (!raw) {
        return {}
    }
    try {
        const parsed: unknown = JSON.parse(raw)
        return isRecord(parsed) ? parsed : {}
    } catch {
        return {}
    }
}

/**
 * 合并单层 JSON 配置，保持未提交字段不变。
 *
 * - `***` / 空串 / 未提交：保留原密钥，不写入占位值（阶段 31 M2.1 / D162）；
 * - `clearSecrets` 命中：把该密钥显式置空，便于调用方区分「未修改」与「清除」；
 * - 其它字段逐个覆盖，忽略值为 `undefined` 的键，避免 JSON.stringify 丢字段。
 */
function mergeConfig(
    raw: string | null | undefined,
    incoming: Record<string, unknown>,
    secretKeys: readonly string[],
    clearSecrets: readonly string[],
    keyPrefix: string,
): Record<string, unknown> {
    const merged: Record<string, unknown> = parseConfigObject(raw)

    /* 显式清除即使没有同时提交该配置对象也要生效 */
    for (const secretKey of secretKeys) {
        if (clearSecrets.includes(`${keyPrefix}${secretKey}`)) {
            merged[secretKey] = ''
        }
    }

    for (const [key, value] of Object.entries(incoming)) {
        if (secretKeys.includes(key)) {
            if (clearSecrets.includes(`${keyPrefix}${key}`)) {
                merged[key] = ''
            } else if (!isUnchangedSsoSecret(value)) {
                merged[key] = value
            }
            continue
        }
        if (value !== undefined) {
            merged[key] = value
        }
    }

    return merged
}

/**
 * 把管理端提交的补丁应用到 SSO 提供商实体。
 *
 * 只处理提交了的字段；顶层 `clientSecret` 与 JSON 配置内的密钥按同一「留空 / 打码即保留」口径。
 * 顶层 `clientSecret` 与 `oidcConfig.clientSecret`、`oidcConfig.privateKey` 是同一凭据的不同落库形态，
 * 清除任一形态都会同时清空，避免残留仍可用的副本。
 */
export function applySsoProviderPatch(provider: SSOProvider, patch: SsoProviderPatch): SSOProvider {
    const requestedClear = patch.clearSecrets ?? []
    const clearClientSecret = requestedClear.includes('clientSecret') || requestedClear.includes('oidcConfig.clientSecret')
    const clearSecrets: readonly string[] = clearClientSecret
        ? [...new Set([...requestedClear, 'clientSecret', 'oidcConfig.clientSecret'])]
        : requestedClear

    if (patch.name !== undefined) {
        provider.name = patch.name
    }
    if (patch.description !== undefined) {
        provider.description = patch.description
    }
    if (patch.issuer !== undefined) {
        provider.issuer = patch.issuer
    }
    if (patch.domain !== undefined) {
        provider.domain = patch.domain
    }
    if (patch.organizationId !== undefined) {
        provider.organizationId = patch.organizationId
    }
    if (patch.enabled !== undefined) {
        provider.enabled = patch.enabled
    }
    if (patch.metadataUrl !== undefined) {
        provider.metadataUrl = patch.metadataUrl
    }
    if (patch.clientId !== undefined) {
        provider.clientId = patch.clientId
    }
    if (patch.redirectUri !== undefined) {
        provider.redirectUri = patch.redirectUri
    }
    if (patch.scopes !== undefined) {
        provider.scopes = patch.scopes.join(',')
    }

    if (clearClientSecret) {
        provider.clientSecret = ''
    } else if (patch.clientSecret !== undefined && !isUnchangedSsoSecret(patch.clientSecret)) {
        provider.clientSecret = patch.clientSecret
    }

    /* 只处理与当前协议匹配的配置，避免在 SAML 提供商上凭空生成 oidcConfig（反之亦然） */
    if (provider.type !== 'saml') {
        const oidcWillClear = clearSecrets.some((key) => key.startsWith('oidcConfig.'))
        if (patch.oidcConfig || oidcWillClear) {
            const oidcConfig = mergeConfig(
                provider.oidcConfig,
                patch.oidcConfig ?? {},
                ['clientSecret', 'privateKey'],
                clearSecrets,
                'oidcConfig.',
            )
            provider.oidcConfig = JSON.stringify(oidcConfig)
        }
    }

    if (provider.type !== 'oidc') {
        const samlWillClear = clearSecrets.some((key) => key.startsWith('samlConfig.'))
        if (patch.samlConfig || samlWillClear) {
            const samlConfig = mergeConfig(
                provider.samlConfig,
                patch.samlConfig ?? {},
                ['signingKey', 'privateKey'],
                clearSecrets,
                'samlConfig.',
            )
            /* 前端使用 `certificate`，上游 SAML 读取 `cert`：仅当本次提交了 `certificate` 时镜像，
             * 既避免保存成功仍用旧证书，也避免覆盖客户端显式提交的新 `cert` */
            const submittedCertificate = patch.samlConfig?.certificate
            if (typeof submittedCertificate === 'string' && submittedCertificate) {
                samlConfig.cert = submittedCertificate
            }
            provider.samlConfig = JSON.stringify(samlConfig)
        }
    }

    if (patch.additionalConfig !== undefined) {
        provider.additionalConfig = patch.additionalConfig ? JSON.stringify(patch.additionalConfig) : ''
    }

    return provider
}
