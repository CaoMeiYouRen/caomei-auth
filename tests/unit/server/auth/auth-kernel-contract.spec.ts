import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 阶段 27 M1.4：认证内核拆分后的装配契约。
 *
 * 拆分只移动代码，不改变导出、插件顺序与关键安全配置；这里用静态断言锁住
 * 「主文件只做装配」和「插件顺序不变」，运行时行为仍由其它契约 / 回归测试兜底。
 */
function readSource(file: string): string {
    return fs.readFileSync(path.join(process.cwd(), file), 'utf8')
}

describe('认证内核拆分契约', () => {
    it('lib/auth.ts 只组合子模块并保留原导出', () => {
        const source = readSource('lib/auth.ts')

        expect(source).toMatch(/from '\.\/auth\/base-options'/u)
        expect(source).toMatch(/from '\.\/auth\/hooks'/u)
        expect(source).toMatch(/from '\.\/auth\/plugins'/u)
        expect(source).not.toMatch(/from 'better-auth\/plugins'/u)
        expect(source).toMatch(/export function getAuthInstance/u)
        expect(source).toMatch(/export const auth = new Proxy/u)
        expect(source.split('\n').length - 1).toBeLessThanOrEqual(250)
    })

    it('插件注册顺序与拆分前一致', () => {
        const source = readSource('lib/auth/plugins.ts')
        const plugins = [
            'username(',
            'anonymous(',
            'magicLink(',
            'emailOTP(',
            '$phoneNumber(',
            'admin(',
            'openAPI(',
            'twoFactor(',
            'twoFactorCoveragePlugin(',
            'loginEventPlugin(',
            'trustedDevicePlugin(',
            'genericOAuth(',
            'oauthProvider(',
            'jwt(',
            'sso(',
            'localization(',
        ]
        const positions = plugins.map((plugin) => source.indexOf(`    ${plugin}`))

        expect(positions.every((position) => position >= 0), '存在未接线的插件').toBe(true)
        expect(positions).toEqual([...positions].sort((a, b) => a - b))
    })

    it('限流、会话与密码策略等安全配置保持拆分前的值', () => {
        const base = readSource('lib/auth/base-options.ts')

        /* 登录 / 管理端点限流 */
        expect(base).toMatch(/'\/sign-in\/\*':\s*\{\s*window:\s*60,\s*max:\s*3\s*\}/u)
        expect(base).toMatch(/'\/admin\/\*':\s*\{\s*window:\s*60,\s*max:\s*10\s*\}/u)
        /* 会话有效期与刷新窗口 */
        expect(base).toMatch(/expiresIn:\s*ms\('30d'\)\s*\/\s*1000/u)
        expect(base).toMatch(/updateAge:\s*ms\('1d'\)\s*\/\s*1000/u)
        expect(base).toMatch(/freshAge:\s*ms\('1d'\)\s*\/\s*1000/u)
        /* 密码重置撤销全部会话与邮箱验证开关 */
        expect(base).toMatch(/revokeSessionsOnPasswordReset:\s*true/u)
        expect(base).toMatch(/requireEmailVerification:\s*EMAIL_REQUIRE_VERIFICATION/u)
        /* 社交登录提供商清单不因拆分丢失 */
        for (const provider of ['github', 'google', 'microsoft', 'discord', 'facebook', 'apple', 'twitter']) {
            expect(base, `缺少社交登录提供商 ${provider}`).toMatch(new RegExp(`^\\s*${provider}:\\s*\\{`, 'mu'))
        }
    })

    it('钩子与底座关键配置保持接线', () => {
        const hooks = readSource('lib/auth/hooks.ts')
        const base = readSource('lib/auth/base-options.ts')
        const oauth = readSource('lib/auth/oauth-provider.ts')
        const sso = readSource('lib/auth/sso.ts')
        const ssoPrecondition = readSource('utils/shared/sso-trust-precondition.ts')

        /* 管理员写操作边界与注册 / 会话守卫 */
        expect(hooks).toMatch(/assertAdminWriteAllowed\(ctx\.path, ctx\.body, ctx\.request\)/u)
        expect(hooks).toMatch(/assertRegistrationAllowed\(/u)
        expect(hooks).toMatch(/assertPasswordResetCompleted\(session, context\?\.request\)/u)
        expect(hooks).toMatch(/applyChannelChangeBeforeSession\(session\.userId\)/u)

        /* 底座安全边界 */
        expect(base).toMatch(/disabledPaths:\s*AUTH_DISABLED_PATHS/u)
        expect(base).toMatch(/trustedOrigins\s*:\s*\[\s*AUTH_BASE_URL\s*\]/u)

        /* OAuth / SSO 安全边界 */
        expect(oauth).toMatch(/allowDynamicClientRegistration:\s*false/u)
        /* 阶段 42 M1.2：SSO 安全边界常量集中在 sso-trust-precondition 模块，由 lib/auth/sso.ts 引用 */
        expect(sso).toMatch(/providersLimit:\s*(?:0|SSO_PROVIDERS_LIMIT)\b/u)
        expect(sso).toMatch(/trustEmailVerified:\s*(?:true|SSO_TRUST_EMAIL_VERIFIED)\b/u)
        expect(ssoPrecondition).toMatch(/SSO_PROVIDERS_LIMIT\s*=\s*0\b/u)
        expect(ssoPrecondition).toMatch(/SSO_TRUST_EMAIL_VERIFIED\s*=\s*true\b/u)
    })
})
