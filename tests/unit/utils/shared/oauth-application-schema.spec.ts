import { describe, expect, it } from 'vitest'
import { oauthApplicationSchema } from '@/utils/shared/schemas'

/**
 * 重定向地址字段兼容「逗号 / 换行分隔字符串」与数组两种历史输入（阶段 25 M3.1）。
 */
function parseRedirectUris(redirectUris: unknown) {
    return oauthApplicationSchema.safeParse({
        client_name: '测试应用',
        redirect_uris: redirectUris,
    })
}

describe('oauthApplicationSchema redirect_uris', () => {
    it('接受 query 内含逗号的单个地址', () => {
        const result = parseRedirectUris('https://a.example/cb?ids=1,2')

        expect(result.success).toBe(true)
    })

    it('接受逗号 / 换行分隔的多个地址', () => {
        expect(parseRedirectUris('https://a.example/cb,https://b.example/cb').success).toBe(true)
        expect(parseRedirectUris('https://a.example/cb, https://b.example/cb').success).toBe(true)
        expect(parseRedirectUris('https://a.example/cb\nhttps://b.example/cb').success).toBe(true)
    })

    it('拒绝空串与纯分隔符', () => {
        expect(parseRedirectUris('').success).toBe(false)
        expect(parseRedirectUris(' , \n ').success).toBe(false)
    })

    it('仍拒绝 fragment 与可执行协议', () => {
        expect(parseRedirectUris('https://a.example/cb#token').success).toBe(false)
        expect(parseRedirectUris('javascript:alert(1)').success).toBe(false)
    })

    it('数组分支行为不变', () => {
        expect(parseRedirectUris(['https://a.example/cb?ids=1,2', 'com.example.app:/cb']).success).toBe(true)
        expect(parseRedirectUris(['https://a.example/cb#token']).success).toBe(false)
    })
})
