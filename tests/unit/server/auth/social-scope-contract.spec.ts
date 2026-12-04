import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { facebook, twitter } from 'better-auth/social-providers'

/**
 * 阶段 28 M4：better-auth 社交登录 scope 单复数契约。
 *
 * 取证结论（better-auth 1.7.29）：
 * - 类型：`ProviderOptions.scope?: string[]`，没有 `scopes` 字段
 *   （`@better-auth/core/dist/oauth2/oauth-provider.d.mts`）；
 * - 运行时：`facebook.mjs` / `twitter.mjs` 的 `createAuthorizationURL` 只读 `options.scope`，
 *   复数 `scopes` 从未被读取；
 * - 上游默认 scope 与显式 `scope` 是**追加**关系（`disableDefaultScope` 才会清空默认值）。
 *
 * 下面用真实的 provider 实现生成授权 URL，让结论可复算；配置侧再用源码断言锁住单数写法。
 */
function readSource(file: string): string {
    return fs.readFileSync(path.join(process.cwd(), file), 'utf8')
}

const redirectURI = 'https://example.com/api/auth/callback/social'

async function facebookScopes(options: Record<string, unknown>): Promise<string[]> {
    const url = await facebook(options as unknown as Parameters<typeof facebook>[0]).createAuthorizationURL({
        state: 'state',
        codeVerifier: 'verifier',
        redirectURI,
    })
    return (new URL(url).searchParams.get('scope') ?? '').split(' ').filter(Boolean)
}

describe('社交登录 scope 单复数契约', () => {
    it('历史复数 scopes 不参与 Facebook 授权 URL', async () => {
        const scopes = await facebookScopes({
            clientId: 'client-id',
            clientSecret: 'client-secret',
            scopes: ['legacy_only_scope'],
        })

        /* 上游默认值仍在，复数新增值被忽略 */
        expect(scopes).toEqual(expect.arrayContaining(['email', 'public_profile']))
        expect(scopes).not.toContain('legacy_only_scope')
    })

    it('单数 scope 会追加到 Facebook 默认 scope 之后', async () => {
        const scopes = await facebookScopes({
            clientId: 'client-id',
            clientSecret: 'client-secret',
            scope: ['pages_read_engagement'],
        })

        expect(scopes).toEqual(expect.arrayContaining(['email', 'public_profile', 'pages_read_engagement']))
    })

    it('Twitter 默认 scope 已包含 users.read / users.email，无需显式声明', async () => {
        const url = await twitter({ clientId: 'client-id', clientSecret: 'client-secret' })
            .createAuthorizationURL({ state: 'state', codeVerifier: 'verifier', redirectURI })
        const scopes = (new URL(url).searchParams.get('scope') ?? '').split(' ').filter(Boolean)

        expect(scopes).toEqual(expect.arrayContaining(['users.read', 'users.email']))
        /* 历史配置里的 `user.email`（单数）不是有效 scope，也不应出现在请求里 */
        expect(scopes).not.toContain('user.email')
    })

    it('baseAuthOptions 的社交登录配置只使用单数 scope', () => {
        const source = readSource('lib/auth/base-options.ts')
        const socialProviders = source.slice(source.indexOf('socialProviders:'), source.indexOf('session: {'))

        expect(socialProviders).toMatch(/scope:\s*FACEBOOK_SCOPES/u)
        expect(socialProviders).not.toMatch(/\bscopes:/u)
        expect(source).not.toMatch(/LEGACY_SCOPES/u)
    })
})
