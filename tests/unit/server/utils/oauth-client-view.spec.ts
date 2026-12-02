import { describe, expect, it } from 'vitest'
import { countFragmentRedirectUris, toAdminOAuthClientView } from '@/server/utils/oauth-client-view'
import type { OAuthClient } from '@/server/entities/oauth-client'

/**
 * 管理端 OAuth 应用视图的 fragment 警示字段（阶段 25 M2.2）。
 */
describe('toAdminOAuthClientView fragment 警示', () => {
    function createClient(redirectUris: string[]): OAuthClient {
        return {
            id: 'app-1',
            clientId: 'client-1',
            name: '应用一',
            description: null,
            redirectUris,
            grantTypes: [],
            responseTypes: [],
            scopes: [],
            contacts: [],
            disabled: false,
            createdAt: new Date('2026-01-01'),
            updatedAt: new Date('2026-01-01'),
        } as unknown as OAuthClient
    }

    it('按原始字符串含 # 计数（与上游一致，含尾随 #）', () => {
        expect(countFragmentRedirectUris([
            'https://a.example/cb#token',
            'https://a.example/cb#',
            'https://a.example/cb?next=%23hash',
            'https://a.example/cb',
        ])).toBe(2)
        expect(countFragmentRedirectUris(null)).toBe(0)
        expect(countFragmentRedirectUris()).toBe(0)
    })

    it('视图暴露 fragment 数量供列表警示', () => {
        const view = toAdminOAuthClientView(createClient(['https://a.example/cb#x', 'https://b.example/cb']))

        expect(view.redirectUriFragmentCount).toBe(1)
        expect(view.redirectURLs).toEqual(['https://a.example/cb#x', 'https://b.example/cb'])
    })
})
