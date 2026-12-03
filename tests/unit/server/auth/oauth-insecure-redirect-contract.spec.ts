import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 契约测试：OAuth web 回环开关默认关闭，且只接线到回环判定（阶段 25 M3.2 / D115）。
 */
describe('OAuth 开发回环开关', () => {
    /* 阶段 27 M1：OAuth Provider 配置落在 lib/auth/oauth-provider.ts */
    const authSource = fs.readFileSync(path.join(process.cwd(), 'lib/auth/oauth-provider.ts'), 'utf8')
    const policySource = fs.readFileSync(path.join(process.cwd(), 'lib/auth/oauth-redirect-policy.ts'), 'utf8')

    it('开关由显式 env 守卫，默认返回空配置', () => {
        expect(policySource).toMatch(/OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI\s*\n?\s*\?\s*\{\s*allowInsecureRedirectUri/u)
        expect(policySource).toMatch(/\}\s*:\s*\{\}/u)
        expect(policySource).not.toMatch(/allowInsecureRedirectUri:\s*\(\s*\)\s*=>\s*true/u)
    })

    it('只接线回环判定，不放行任意 http 地址', () => {
        expect(policySource).toMatch(/allowInsecureRedirectUri:\s*\(url:\s*URL\)\s*=>\s*isLoopbackRedirectUrl\(url\)/u)
        expect(policySource).toMatch(/import\s*\{\s*isLoopbackRedirectUrl\s*\}\s*from\s*'@\/utils\/shared\/validate'/u)
        expect(authSource).toMatch(/import\s*\{\s*insecureRedirectPolicy\s*\}\s*from\s*'\.\/oauth-redirect-policy'/u)
        expect(authSource).toMatch(/\.\.\.insecureRedirectPolicy,/u)
    })
})
