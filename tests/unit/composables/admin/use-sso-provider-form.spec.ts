import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { describe, it, expect } from 'vitest'
import { useSsoProviderForm } from '@/composables/admin/use-sso-provider-form'
import type { AdminSsoProviderDetail } from '@/types/admin'

function createProvider(overrides: Partial<AdminSsoProviderDetail> = {}): AdminSsoProviderDetail {
    return {
        id: 'provider-1',
        providerId: 'corp-sso',
        name: '企业 SSO',
        description: '',
        domain: 'example.com',
        issuer: 'https://idp.example.com',
        type: 'oidc',
        enabled: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
        ...overrides,
    }
}

describe('useSsoProviderForm', () => {
    it('初始化默认值', () => {
        const { formData, oidcFormData, samlFormData, mappingFormData } = useSsoProviderForm()

        expect(formData.value).toMatchObject({ type: 'oidc', enabled: true, providerId: '' })
        expect(oidcFormData.value.scopes).toEqual(['openid', 'profile', 'email'])
        expect(oidcFormData.value.pkce).toBe(true)
        expect(samlFormData.value.attributeConsumingServiceIndex).toBe(0)
        expect(mappingFormData.value).toMatchObject({ email: 'email', emailVerified: 'email_verified', image: 'picture' })
    })

    it('回填 OIDC 详情（JSON 字符串配置）', () => {
        const { formData, oidcFormData, mappingFormData, clientSecretConfigured, applyProviderDetail } = useSsoProviderForm()

        applyProviderDetail(createProvider({
            organizationId: 'org-1',
            oidcConfig: JSON.stringify({
                clientId: 'client-1',
                clientSecret: '***',
                discoveryEndpoint: 'https://idp.example.com/.well-known/openid-configuration',
                scopes: ['openid', 'email'],
                pkce: false,
                mapping: { email: 'mail', emailVerified: 'verified', name: 'display', image: 'avatar' },
            }),
        }))

        expect(formData.value).toMatchObject({ providerId: 'corp-sso', organizationId: 'org-1', type: 'oidc' })
        expect(clientSecretConfigured.value).toBe(true)
        expect(oidcFormData.value).toMatchObject({
            clientId: 'client-1',
            /* 打码值不回填到表单，留空保存由后端保留原密钥 */
            clientSecret: '',
            discoveryEndpoint: 'https://idp.example.com/.well-known/openid-configuration',
            scopes: ['openid', 'email'],
            pkce: false,
        })
        expect(mappingFormData.value).toEqual({
            email: 'mail',
            emailVerified: 'verified',
            name: 'display',
            firstName: '',
            lastName: '',
            image: 'avatar',
        })
    })

    it('回填 SAML 详情（含已解析对象配置）', () => {
        const { formData, samlFormData, mappingFormData, signingKeyConfigured, applyProviderDetail } = useSsoProviderForm()

        applyProviderDetail(createProvider({
            type: 'saml',
            samlConfig: {
                entryPoint: 'https://idp.example.com/sso',
                certificate: '-----BEGIN CERTIFICATE-----',
                signingKey: '***',
                attributeConsumingServiceIndex: 3,
                mapping: { email: 'mail', name: 'displayName', firstName: 'givenName', lastName: 'surname' },
            },
        }))

        expect(formData.value.type).toBe('saml')
        expect(signingKeyConfigured.value).toBe(true)
        expect(samlFormData.value).toMatchObject({
            entryPoint: 'https://idp.example.com/sso',
            signingKey: '',
            attributeConsumingServiceIndex: 3,
        })
        expect(mappingFormData.value).toMatchObject({
            email: 'mail',
            name: 'displayName',
            firstName: 'givenName',
            lastName: 'surname',
        })
    })

    it('配置解析失败时回落到默认值', () => {
        const { oidcFormData, applyProviderDetail } = useSsoProviderForm()

        applyProviderDetail(createProvider({ oidcConfig: '{not-json', scopes: 'openid profile' }))

        expect(oidcFormData.value).toMatchObject({ clientId: '', scopes: ['openid', 'profile'], pkce: true })
    })

    it('buildPayload 省略空的可选字段', () => {
        const { formData, oidcFormData, buildPayload } = useSsoProviderForm()

        formData.value.providerId = 'corp-sso'
        formData.value.issuer = 'https://idp.example.com'
        formData.value.domain = 'example.com'
        oidcFormData.value.clientId = 'client-1'
        oidcFormData.value.clientSecret = 'secret'

        const payload = buildPayload()

        expect(payload.organizationId).toBeUndefined()
        expect(payload.oidcConfig).toMatchObject({ clientId: 'client-1', clientSecret: 'secret' })
        /* 空字符串转 `undefined`：JSON 序列化时不下发该键 */
        expect(payload.oidcConfig?.discoveryEndpoint).toBeUndefined()
        expect(JSON.stringify(payload.oidcConfig)).not.toContain('discoveryEndpoint')
        expect(payload.samlConfig).toBeUndefined()
    })

    it('buildPayload 只在对应协议下携带配置', () => {
        const { formData, samlFormData, buildPayload } = useSsoProviderForm()

        formData.value.type = 'saml'
        samlFormData.value.entryPoint = 'https://idp.example.com/sso'
        samlFormData.value.certificate = 'cert'

        const payload = buildPayload()

        expect(payload.oidcConfig).toBeUndefined()
        expect(payload.samlConfig).toMatchObject({
            entryPoint: 'https://idp.example.com/sso',
            certificate: 'cert',
            attributeConsumingServiceIndex: 0,
        })
    })

    it('validateForm 使用当前语言的译文（注入 $t）', () => {
        const Host = defineComponent({
            setup() {
                const { validateForm } = useSsoProviderForm()
                return { validateForm }
            },
            template: '<div />',
        })
        const wrapper = mount(Host, {
            global: {
                config: {
                    // 只注入 `$t`：`ComponentCustomProperties` 还要求 recaptcha 等全局属性，测试无需实现
                    globalProperties: {
                        $t: (key: string) => (key === 'validation.providerIdRequired' ? 'Provider ID is required' : key),
                    } as never,
                },
            },
        })

        const errors = (wrapper.vm as unknown as { validateForm: () => string[] }).validateForm()

        expect(errors).toContain('Provider ID is required')
        expect(errors.some((message) => message.startsWith('validation.'))).toBe(false)
    })

    it('无 i18n 上下文时回退 zh-CN 译文', () => {
        const { validateForm } = useSsoProviderForm()

        const errors = validateForm()

        expect(errors).toContain('Provider ID 不能为空')
        expect(errors.some((message) => message.startsWith('validation.'))).toBe(false)
    })

    it('validateForm 在必填项齐全时通过', () => {
        const { formData, oidcFormData, validateForm } = useSsoProviderForm()

        formData.value.providerId = 'corp-sso'
        formData.value.issuer = 'https://idp.example.com'
        formData.value.domain = 'example.com'
        oidcFormData.value.clientId = 'client-1'
        oidcFormData.value.clientSecret = 'secret'

        expect(validateForm()).toEqual([])
    })

    it('留空保存不下发密钥，显式清除才带 clearSecrets', () => {
        const { formData, oidcFormData, buildPayload, markSecretCleared } = useSsoProviderForm()

        formData.value.type = 'oidc'
        oidcFormData.value.clientId = 'client-1'

        const kept = buildPayload()
        expect(kept.oidcConfig?.clientSecret).toBeUndefined()
        /* JSON 序列化后该键不存在，不会把空值提交给后端 */
        expect(JSON.stringify(kept.oidcConfig)).not.toContain('"clientSecret"')
        expect(kept.clearSecrets).toBeUndefined()

        markSecretCleared('clientSecret')

        const cleared = buildPayload()
        expect(cleared.clearSecrets).toEqual(['oidcConfig.clientSecret'])
        /* 确认清除后输入框同步置空，避免显示与待生效动作不一致 */
        expect(oidcFormData.value.clientSecret).toBe('')
    })

    it('清除 SAML 私钥时同时清掉 signingKey 与 privateKey 两种形态', () => {
        const { samlFormData, markSecretCleared, buildPayload } = useSsoProviderForm()

        samlFormData.value.signingKey = 'typed-key'
        markSecretCleared('signingKey')

        expect(samlFormData.value.signingKey).toBe('')
        expect(buildPayload().clearSecrets).toEqual(['samlConfig.signingKey', 'samlConfig.privateKey'])
    })

    it('重新打开详情会清掉上次未保存的清除标记', () => {
        const { formData, oidcFormData, applyProviderDetail, markSecretCleared, buildPayload } = useSsoProviderForm()

        markSecretCleared('clientSecret')
        expect(buildPayload().clearSecrets).toEqual(['oidcConfig.clientSecret'])

        formData.value.type = 'oidc'
        oidcFormData.value.clientId = 'client'
        applyProviderDetail(createProvider({ oidcConfig: JSON.stringify({ clientId: 'client', clientSecret: '***' }) }))

        expect(buildPayload().clearSecrets).toBeUndefined()
    })

    it('创建模式下缺少密钥时校验失败', () => {
        const { formData, oidcFormData, validateForm } = useSsoProviderForm()

        formData.value.providerId = 'corp-sso'
        formData.value.issuer = 'https://idp.example.com'
        formData.value.domain = 'example.com'
        oidcFormData.value.clientId = 'client-1'

        expect(validateForm({ requireSecret: true }).length).toBeGreaterThan(0)
        expect(validateForm()).toEqual([])
    })

    it('resetForm 恢复默认值', () => {
        const { formData, oidcFormData, samlFormData, mappingFormData, resetForm } = useSsoProviderForm()

        formData.value.providerId = 'corp-sso'
        formData.value.type = 'saml'
        oidcFormData.value.clientId = 'client-1'
        samlFormData.value.certificate = 'cert'
        mappingFormData.value.email = 'mail'

        resetForm()

        expect(formData.value).toMatchObject({ providerId: '', type: 'oidc' })
        expect(oidcFormData.value.clientId).toBe('')
        expect(samlFormData.value.certificate).toBe('')
        expect(mappingFormData.value.email).toBe('email')
    })
})
