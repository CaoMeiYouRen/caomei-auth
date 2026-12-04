// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { sanitizeSsoProvider, SSO_SECRET_MASK } from '@/server/utils/sso-provider-view'

/**
 * 阶段 28 M1 / R1-W1：脱敏视图的容错与失败关闭契约。
 *
 * 非法 JSON 与非对象形态无法确认是否夹带明文凭据，按整段打码处理；
 * 前端解析失败本来也会回落到默认值，因此不牺牲可用性。
 */
describe('sanitizeSsoProvider', () => {
    it('打码实体与嵌套配置中的敏感字段', () => {
        const sanitized = sanitizeSsoProvider({
            id: 'p1',
            clientSecret: 'plain',
            oidcConfig: JSON.stringify({ clientId: 'cid', clientSecret: 'oidc-plain' }),
            samlConfig: JSON.stringify({ entryPoint: 'https://sso', signingKey: 'sign-plain' }),
        })

        expect(sanitized.id).toBe('p1')
        expect(sanitized.clientSecret).toBe(SSO_SECRET_MASK)
        expect(JSON.parse(String(sanitized.oidcConfig))).toEqual({ clientId: 'cid', clientSecret: SSO_SECRET_MASK })
        expect(JSON.parse(String(sanitized.samlConfig))).toEqual({ entryPoint: 'https://sso', signingKey: SSO_SECRET_MASK })
    })

    it('对象形态配置统一序列化为字符串并打码', () => {
        const sanitized = sanitizeSsoProvider({ oidcConfig: { clientSecret: 'plain' } })

        expect(typeof sanitized.oidcConfig).toBe('string')
        expect(JSON.parse(String(sanitized.oidcConfig)).clientSecret).toBe(SSO_SECRET_MASK)
    })

    it('非法 JSON 整段打码，不原样回显', () => {
        const sanitized = sanitizeSsoProvider({
            oidcConfig: '{"clientSecret":"truncated',
            samlConfig: '{"signingKey":"leaked"',
        })

        expect(sanitized.oidcConfig).toBe(SSO_SECRET_MASK)
        expect(sanitized.samlConfig).toBe(SSO_SECRET_MASK)
        expect(JSON.stringify(sanitized)).not.toContain('truncated')
        expect(JSON.stringify(sanitized)).not.toContain('leaked')
    })

    it('非对象 JSON 形态同样整段打码', () => {
        const sanitized = sanitizeSsoProvider({ oidcConfig: '["secret"]', samlConfig: '"secret"' })

        expect(sanitized.oidcConfig).toBe(SSO_SECRET_MASK)
        expect(sanitized.samlConfig).toBe(SSO_SECRET_MASK)
    })

    it('空配置保持为空，不制造占位', () => {
        const sanitized = sanitizeSsoProvider({ oidcConfig: '', samlConfig: null })

        expect(sanitized.oidcConfig).toBe('')
        expect(sanitized.samlConfig).toBeNull()
    })

    it('无敏感键的合法配置保持原字段', () => {
        const sanitized = sanitizeSsoProvider({ oidcConfig: JSON.stringify({ clientId: 'cid' }) })

        expect(JSON.parse(String(sanitized.oidcConfig))).toEqual({ clientId: 'cid' })
    })
})
