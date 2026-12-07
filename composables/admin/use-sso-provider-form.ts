import { ref, watch } from 'vue'
import { useValidationMessage } from '@/composables/utils/use-validation-message'
import { ssoProviderFormSchema } from '@/utils/shared/schemas'
import { SSO_SECRET_MASK } from '@/utils/shared/sso'
import type { AdminSsoProviderDetail } from '@/types/admin'

/** 属性映射表单 */
export interface MappingFormData {
    email: string
    emailVerified: string
    name: string
    firstName: string
    lastName: string
    image: string
}

/** OIDC 配置表单 */
export interface OidcFormData {
    clientId: string
    clientSecret: string
    discoveryEndpoint: string
    authorizationEndpoint: string
    tokenEndpoint: string
    userInfoEndpoint: string
    jwksEndpoint: string
    scopes: string[]
    pkce: boolean
}

/** SAML 配置表单 */
export interface SamlFormData {
    entryPoint: string
    certificate: string
    signingKey: string
    attributeConsumingServiceIndex: number
}

/** `POST` / `PUT /api/admin/sso/providers` 请求体 */
export interface SsoProviderPayload {
    type: 'oidc' | 'saml'
    providerId: string
    name: string
    description: string
    issuer: string
    domain: string
    organizationId?: string
    enabled: boolean
    oidcConfig?: {
        clientId: string
        clientSecret?: string
        discoveryEndpoint?: string
        authorizationEndpoint?: string
        tokenEndpoint?: string
        userInfoEndpoint?: string
        jwksEndpoint?: string
        scopes: string[]
        pkce: boolean
        mapping: Pick<MappingFormData, 'email' | 'emailVerified' | 'name' | 'image'>
    }
    samlConfig?: {
        entryPoint: string
        certificate: string
        signingKey?: string
        attributeConsumingServiceIndex: number
        mapping: Pick<MappingFormData, 'email' | 'name' | 'firstName' | 'lastName'>
    }
    /** 显式清除已保存的密钥；留空 / 未提交表示保留 */
    clearSecrets?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 服务端以 JSON 字符串返回配置；同时容忍已解析对象，解析失败按「无配置」处理 */
function parseConfig(value: unknown): Record<string, unknown> | null {
    if (!value) {
        return null
    }
    if (typeof value === 'string') {
        try {
            const parsed: unknown = JSON.parse(value)
            return isRecord(parsed) ? parsed : null
        } catch (error: unknown) {
            /* 配置损坏时回落到默认值，但要留下排障线索（迁移前同样打印解析失败） */
            console.warn('Failed to parse SSO provider config, falling back to defaults:', error)
            return null
        }
    }
    return isRecord(value) ? value : null
}

function readString(source: Record<string, unknown> | null, key: string): string {
    const value = source?.[key]
    return typeof value === 'string' ? value : ''
}

function readStringArray(source: Record<string, unknown> | null, key: string): string[] {
    const value = source?.[key]
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function readNumber(source: Record<string, unknown> | null, key: string, fallback: number): number {
    const value = source?.[key]
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function readBoolean(source: Record<string, unknown> | null, key: string, fallback: boolean): boolean {
    const value = source?.[key]
    return typeof value === 'boolean' ? value : fallback
}

/**
 * SSO 提供商表单状态与请求体组装。
 *
 * 从 `create-provider-dialog` 拆出（见 docs/design/governance/2026-11-10-phase4-registration.md M8 记录）：
 * 表单初值、详情回填与 schema 校验共 3 处使用同一份
 * 字段口径，留在组件内会把对话框推到 `max-lines` 阈值以上；配置解析统一按 `unknown` 收窄，避免 `any`。
 */
export function useSsoProviderForm() {
    const formData = ref({
        type: 'oidc' as 'oidc' | 'saml',
        providerId: '',
        name: '',
        description: '',
        issuer: '',
        domain: '',
        organizationId: '',
        enabled: true,
    })

    const oidcFormData = ref<OidcFormData>({
        clientId: '',
        clientSecret: '',
        discoveryEndpoint: '',
        authorizationEndpoint: '',
        tokenEndpoint: '',
        userInfoEndpoint: '',
        jwksEndpoint: '',
        scopes: ['openid', 'profile', 'email'],
        pkce: true,
    })

    const samlFormData = ref<SamlFormData>({
        entryPoint: '',
        certificate: '',
        signingKey: '',
        attributeConsumingServiceIndex: 0,
    })

    const mappingFormData = ref<MappingFormData>({
        email: 'email',
        emailVerified: 'email_verified',
        name: '',
        firstName: '',
        lastName: '',
        image: 'picture',
    })

    /** 详情接口只返回打码值：标记「已配置」用于提示，明文永不回填到表单 */
    const clientSecretConfigured = ref(false)
    const signingKeyConfigured = ref(false)
    /** 用户显式清除的密钥，提交时回传 clearSecrets（阶段 31 M2.2） */
    const clearedSecrets = ref<string[]>([])

    function markSecretCleared(kind: 'clientSecret' | 'signingKey') {
        /* 同一凭据的多种落库形态一起清除，避免只清一种后仍留可用副本 */
        const keys = kind === 'clientSecret'
            ? ['oidcConfig.clientSecret']
            : ['samlConfig.signingKey', 'samlConfig.privateKey']
        const added = keys.filter((key) => !clearedSecrets.value.includes(key))
        if (added.length > 0) {
            clearedSecrets.value = [...clearedSecrets.value, ...added]
        }
        /* 让可见状态与待生效动作一致：确认清除后输入框不再保留旧明文 */
        if (kind === 'clientSecret') {
            oidcFormData.value.clientSecret = ''
        } else {
            samlFormData.value.signingKey = ''
        }
    }

    /* 清除后又输入了新密钥：以新值为准，撤销清除标记，避免后端「清除优先」覆盖用户输入 */
    watch(() => oidcFormData.value.clientSecret, (value) => {
        if (value) {
            clearedSecrets.value = clearedSecrets.value.filter((key) => key !== 'oidcConfig.clientSecret')
        }
    })
    watch(() => samlFormData.value.signingKey, (value) => {
        if (value) {
            clearedSecrets.value = clearedSecrets.value.filter((key) => key !== 'samlConfig.signingKey')
        }
    })

    function resetForm() {
        formData.value = {
            type: 'oidc',
            providerId: '',
            name: '',
            description: '',
            issuer: '',
            domain: '',
            organizationId: '',
            enabled: true,
        }

        oidcFormData.value = {
            clientId: '',
            clientSecret: '',
            discoveryEndpoint: '',
            authorizationEndpoint: '',
            tokenEndpoint: '',
            userInfoEndpoint: '',
            jwksEndpoint: '',
            scopes: ['openid', 'profile', 'email'],
            pkce: true,
        }

        samlFormData.value = {
            entryPoint: '',
            certificate: '',
            signingKey: '',
            attributeConsumingServiceIndex: 0,
        }

        mappingFormData.value = {
            email: 'email',
            emailVerified: 'email_verified',
            name: '',
            firstName: '',
            lastName: '',
            image: 'picture',
        }
        clientSecretConfigured.value = false
        signingKeyConfigured.value = false
        clearedSecrets.value = []
    }

    /** 从详情响应回填表单；未返回的字段回落到默认值，语义与迁移前一致 */
    function applyProviderDetail(provider: AdminSsoProviderDetail) {
        /* 每次打开详情都重置待清除标记与已配置标记，避免上次状态带到下一次保存 */
        clearedSecrets.value = []
        clientSecretConfigured.value = false
        signingKeyConfigured.value = false
        formData.value = {
            type: provider.type || 'oidc',
            providerId: provider.providerId || '',
            name: provider.name || '',
            description: provider.description || '',
            issuer: provider.issuer || '',
            domain: provider.domain || '',
            organizationId: provider.organizationId || '',
            enabled: provider.enabled !== false,
        }

        if (provider.type === 'saml') {
            const samlConfig = parseConfig(provider.samlConfig)
            const mapping = parseConfig(samlConfig?.mapping)

            const signingKey = readString(samlConfig, 'signingKey') || readString(samlConfig, 'privateKey')
            samlFormData.value = {
                entryPoint: readString(samlConfig, 'entryPoint'),
                /* 兼容历史 `cert` 与前端 `certificate` 两种命名 */
                certificate: readString(samlConfig, 'certificate') || readString(samlConfig, 'cert'),
                /* 打码值不回填；留空保存由后端保留原密钥 */
                signingKey: '',
                attributeConsumingServiceIndex: readNumber(samlConfig, 'attributeConsumingServiceIndex', 0),
            }
            signingKeyConfigured.value = Boolean(signingKey && signingKey === SSO_SECRET_MASK)

            if (mapping) {
                mappingFormData.value = {
                    email: readString(mapping, 'email') || 'email',
                    emailVerified: '',
                    name: readString(mapping, 'name') || 'displayName',
                    firstName: readString(mapping, 'firstName') || 'givenName',
                    lastName: readString(mapping, 'lastName') || 'surname',
                    image: '',
                }
            }
            return
        }

        const oidcConfig = parseConfig(provider.oidcConfig)
        const mapping = parseConfig(oidcConfig?.mapping)
        const scopes = readStringArray(oidcConfig, 'scopes')
        const fallbackScopes = provider.scopes ? provider.scopes.split(' ') : ['openid', 'profile', 'email']

        const clientSecret = readString(oidcConfig, 'clientSecret') || provider.clientSecret || ''
        oidcFormData.value = {
            clientId: readString(oidcConfig, 'clientId') || provider.clientId || '',
            /* 打码值不回填；留空保存由后端保留原密钥 */
            clientSecret: '',
            discoveryEndpoint: readString(oidcConfig, 'discoveryEndpoint') || provider.metadataUrl || '',
            authorizationEndpoint: readString(oidcConfig, 'authorizationEndpoint'),
            tokenEndpoint: readString(oidcConfig, 'tokenEndpoint'),
            userInfoEndpoint: readString(oidcConfig, 'userInfoEndpoint'),
            jwksEndpoint: readString(oidcConfig, 'jwksEndpoint'),
            scopes: scopes.length > 0 ? scopes : fallbackScopes,
            pkce: readBoolean(oidcConfig, 'pkce', true),
        }

        clientSecretConfigured.value = Boolean(clientSecret && clientSecret === SSO_SECRET_MASK)

        if (mapping) {
            mappingFormData.value = {
                email: readString(mapping, 'email') || 'email',
                emailVerified: readString(mapping, 'emailVerified') || 'email_verified',
                name: readString(mapping, 'name') || 'name',
                firstName: '',
                lastName: '',
                image: readString(mapping, 'image') || 'picture',
            }
        }
    }

    /** 组装请求体：可选字段的空字符串按「未提供」处理，避免下发 `key=` */
    function buildPayload(): SsoProviderPayload {
        const payload: SsoProviderPayload = {
            type: formData.value.type,
            providerId: formData.value.providerId,
            name: formData.value.name,
            description: formData.value.description,
            issuer: formData.value.issuer,
            domain: formData.value.domain,
            organizationId: formData.value.organizationId || undefined,
            enabled: formData.value.enabled,
        }

        if (clearedSecrets.value.length > 0) {
            payload.clearSecrets = clearedSecrets.value
        }

        if (formData.value.type === 'oidc') {
            payload.oidcConfig = {
                clientId: oidcFormData.value.clientId,
                /* 空串表示「未修改」，不随请求提交，避免覆盖已保存密钥 */
                clientSecret: oidcFormData.value.clientSecret || undefined,
                discoveryEndpoint: oidcFormData.value.discoveryEndpoint || undefined,
                authorizationEndpoint: oidcFormData.value.authorizationEndpoint || undefined,
                tokenEndpoint: oidcFormData.value.tokenEndpoint || undefined,
                userInfoEndpoint: oidcFormData.value.userInfoEndpoint || undefined,
                jwksEndpoint: oidcFormData.value.jwksEndpoint || undefined,
                scopes: oidcFormData.value.scopes,
                pkce: oidcFormData.value.pkce,
                mapping: {
                    email: mappingFormData.value.email || 'email',
                    emailVerified: mappingFormData.value.emailVerified || 'email_verified',
                    name: mappingFormData.value.name || 'name',
                    image: mappingFormData.value.image || 'picture',
                },
            }
            return payload
        }

        payload.samlConfig = {
            entryPoint: samlFormData.value.entryPoint,
            certificate: samlFormData.value.certificate,
            signingKey: samlFormData.value.signingKey || undefined,
            attributeConsumingServiceIndex: samlFormData.value.attributeConsumingServiceIndex,
            mapping: {
                email: mappingFormData.value.email || 'email',
                name: mappingFormData.value.name || 'displayName',
                firstName: mappingFormData.value.firstName || 'givenName',
                lastName: mappingFormData.value.lastName || 'surname',
            },
        }

        return payload
    }

    const translateValidation = useValidationMessage()

    /**
     * 用共享 schema 校验即将提交的请求体（空字符串与缺省等价，见 `ssoProviderFormSchema`）。
     * `validation.*` 键在边界统一翻译，避免把键名直接显示给用户。
     */
    function validateForm(options: { requireSecret?: boolean } = {}): string[] {
        const payload = buildPayload()
        if (options.requireSecret) {
            if (formData.value.type === 'oidc' && !payload.oidcConfig?.clientSecret) {
                return [translateValidation('validation.clientSecretRequired')]
            }
            if (formData.value.type === 'saml' && !payload.samlConfig?.signingKey) {
                /* SAML 私钥在创建时可选；只有 OIDC 密钥必填，这里保留分支便于后续扩展 */
            }
        }
        const result = ssoProviderFormSchema.safeParse(payload)
        if (result.success) {
            return []
        }
        return result.error.issues.map((issue) => translateValidation(issue.message))
    }

    return {
        formData,
        oidcFormData,
        samlFormData,
        mappingFormData,
        clientSecretConfigured,
        signingKeyConfigured,
        markSecretCleared,
        resetForm,
        applyProviderDetail,
        buildPayload,
        validateForm,
    }
}
