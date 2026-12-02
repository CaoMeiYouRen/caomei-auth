import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 契约测试：OAuth web 回环开关默认关闭，且只接线到回环判定（阶段 25 M3.2 / D115）。
 */
describe('OAuth 开发回环开关', () => {
    const authSource = fs.readFileSync(path.join(process.cwd(), 'lib/auth.ts'), 'utf8')

    it('lib/auth.ts 用显式开关守卫 allowInsecureRedirectUri', () => {
        expect(authSource).toMatch(/OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI\s*\n?\s*\?\s*\{\s*allowInsecureRedirectUri/u)
        expect(authSource).not.toMatch(/allowInsecureRedirectUri:\s*\(\s*\)\s*=>\s*true/u)
    })

    it('只接线回环判定，不放行任意 http 地址', () => {
        expect(authSource).toMatch(/allowInsecureRedirectUri:\s*\(url:\s*URL\)\s*=>\s*isLoopbackRedirectUrl\(url\)/u)
        expect(authSource).toMatch(/import\s*\{\s*[^}]*isLoopbackRedirectUrl[^}]*\}\s*from\s*'@\/utils\/shared\/validate'/u)
    })
})
