import { oauthProvider } from '@better-auth/oauth-provider'
import { jwt } from 'better-auth/plugins'
import { insecureRedirectPolicy } from './oauth-redirect-policy'
import { isUserAdmin } from '@/server/utils/admin-role-sync'
import { AUTH_BASE_URL } from '@/utils/shared/env'
import type { User } from '@/server/entities/user'

/**
 * OAuth Provider 插件配置（阶段 27 M1.3）。
 *
 * 登录 / 同意页、动态客户端注册开关、回环回调策略与 userinfo 声明都在此处，
 * 装配顺序仍由 `plugins.ts` 决定。
 */
export const oauthProviderOptions: Parameters<typeof oauthProvider>[0] = {
    loginPage: '/api/oauth-entry/login', // 按语言 cookie 补前缀后跳转
    consentPage: '/api/oauth-entry/consent', // 同上
    // 动态客户端注册（RFC 7591）仅限管理员，但上游 `/oauth2/register` 只校验登录态，
    // 因此直接关闭该端点；应用统一由管理后台 `/api/admin/oauth/applications` 创建。
    // 关闭后 `registration_endpoint` 不再出现在 Discovery 元数据中。
    // 纵深防御见 server/middleware/2-auth.ts 与 utils/shared/auth-paths.ts（GHSA-2r7m-492j-p8xm）。
    allowDynamicClientRegistration: false,
    // 开发回环开关（阶段 25 D115）：默认关闭，开启后仅放行回环 http 回调
    ...insecureRedirectPolicy,
    // 纵深防御：即使 disabledPaths 被误删，客户端管理也只允许管理员操作。
    // 上游默认在未配置该回调时放行任意登录会话（含匿名会话）。
    clientPrivileges: ({ user }) => Boolean(user && isUserAdmin(user as { role?: string | null }, user.id)),
    // 添加自定义作用域支持
    scopes: [
        'openid',
        'profile',
        'email',
        'offline_access',
        'phone',
    ],
    // 自定义 userinfo 端点返回的声明。sub 等协议必填声明由服务端生成，不能在此覆盖。
    customUserInfoClaims: ({ user: _user, scopes }) => {
        const user = _user as unknown as User
        const claims: Record<string, any> = {}

        // 根据请求的作用域添加声明
        if (scopes.includes('openid')) {
            claims.openid = user.id
        }
        if (scopes.includes('profile')) {
            claims.name = user.name
            claims.nickname = user.name
            claims.picture = user.image
            claims.username = user.username
        }

        if (scopes.includes('email')) {
            claims.email = user.email
            claims.email_verified = user.emailVerified
        }
        // OIDC 支持返回手机号
        if (scopes.includes('phone')) {
            claims.phone_number = user.phoneNumber
            claims.phone_number_verified = user.phoneNumberVerified
        }

        return claims
    },
}

/** JWT 插件配置：1.7 的 oauth-provider 以 `jwt.issuer` 作为 OIDC issuer。 */
export const jwtPluginOptions = {
    jwt: {
        issuer: AUTH_BASE_URL,
    },
    jwks: {
        // 用于生成密钥对的算法
        keyPairConfig: {
            alg: 'EdDSA' as const,
            crv: 'Ed25519' as const,
        },
    },
} satisfies Parameters<typeof jwt>[0]
