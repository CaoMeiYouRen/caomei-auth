import { ms } from 'ms'
import type { BetterAuthOptions } from 'better-auth'
import { z } from 'zod'
import { createLazyDataSource } from '@/server/utils/lazy-data-source'
import { ENABLED_LOCALE_CODES, type LocaleCode } from '@/i18n/config/locale-registry'
import { typeormAdapter } from '@/server/database/typeorm-adapter'
import { snowflake } from '@/server/utils/snowflake'
import { secondaryStorage } from '@/server/database/storage'
import {
    AUTH_SECRET,
    GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    MICROSOFT_CLIENT_ID,
    MICROSOFT_CLIENT_SECRET,
    DISCORD_CLIENT_ID,
    DISCORD_CLIENT_SECRET,
    FACEBOOK_CLIENT_ID,
    FACEBOOK_CLIENT_SECRET,
    FACEBOOK_SCOPES,
    FACEBOOK_FIELDS,
    FACEBOOK_CONFIG_ID,
    APPLE_CLIENT_ID,
    APPLE_CLIENT_SECRET,
    APPLE_APP_BUNDLE_IDENTIFIER,
    TWITTER_CLIENT_ID,
    TWITTER_CLIENT_SECRET,
    AUTH_BASE_URL,
    APP_NAME,
    EMAIL_REQUIRE_VERIFICATION,
    TRUSTED_PROXIES,
} from '@/utils/shared/env'
import { emailService } from '@/server/utils/email/service'
import { isValidTimeZone } from '@/utils/shared/timezone'
import { auditEmailChangeRequested, auditPasswordReset } from '@/server/utils/audit-hooks'
import { clearPasswordResetRequirement } from '@/server/utils/recovery-guards'
import { AUTH_DISABLED_PATHS } from '@/utils/shared/auth-disabled-paths'

/**
 * better-auth 底座配置（阶段 27 M1.1）。
 *
 * 只承载实例级配置：应用信息、数据库、会话、限流、邮箱密码、用户 / 账号字段与社交登录。
 * 钩子、插件与 OAuth / SSO 装配分别见 `hooks.ts`、`plugins.ts`、`oauth-provider.ts` 与 `sso.ts`。
 */
export const baseAuthOptions = {
    appName: APP_NAME, // 应用名称。它将被用作发行者。
    // 站点根 URL；better-auth 会拼接 basePath（/api/auth）得到实际挂载地址。
    // 显式声明后 OAuth/OIDC 发现文档中的端点才是绝对 URL（1.7 起发现文档不再自动挂载）。
    baseURL: AUTH_BASE_URL,
    // 显式关闭上游管理端点（SSO 提供商 + OAuth 客户端自助管理）。
    // 这些端点只校验登录态，不校验管理员身份；本项目只允许通过 admin API 管理对应资源。
    // 详见 utils/shared/auth-disabled-paths.ts、GHSA-785j-54p4-vxw9 与 GHSA-2r7m-492j-p8xm。
    disabledPaths: AUTH_DISABLED_PATHS,
    // 数据库适配器
    // 使用 TypeORM 适配器
    database: typeormAdapter(createLazyDataSource()),
    // 可信来源列表。
    trustedOrigins: [AUTH_BASE_URL],
    // 用于加密、签名和哈希的秘密。
    secret: AUTH_SECRET,
    advanced: {
        database: {
            // 自定义 ID 生成逻辑
            // 通过雪花算法 生成一个 16 进制的 ID
            generateId: () => snowflake.generateId(),
        },
        // 可信代理清单（与 server/utils/client-ip.ts 共用）；否则 1.7 的多值 XFF 会退化为全局限流桶
        ...(TRUSTED_PROXIES.length ? { ipAddress: { trustedProxies: TRUSTED_PROXIES } } : {}),
    },
    rateLimit: {
        window: 60, // time window in seconds
        max: 60, // max requests in the window
        storage: (secondaryStorage ? 'secondary-storage' : 'memory') as 'secondary-storage' | 'memory', // 如果配置了 Redis，则使用二级存储；否则使用内存存储
        customRules: {
            '/sign-in/*': { window: 60, max: 3 },
            '/email-otp/*': { window: 60, max: 3 },
            '/phone-number/*': { window: 60, max: 3 },
            '/sign-up/*': { window: 60, max: 3 },
            '/sign-out': { window: 60, max: 3 },
            '/magic-link': { window: 60, max: 3 },
            '/forget-password': { window: 60, max: 3 },
            '/forget-password/*': { window: 60, max: 3 },
            '/send-verification-email': { window: 60, max: 3 },
            '/change-email': { window: 60, max: 3 },
            // 链接重置通道已下线，端点仍存在（无 token 可签发），保留限流作为纵深防御
            '/reset-password': { window: 60, max: 3 },
            '/delete-user': { window: 60, max: 2 },
            '/get-session': { window: 60, max: 10 },
            '/admin/*': { window: 60, max: 10 },
            '/two-factor/*': { window: 60, max: 3 },
            '/oauth2/*': { window: 60, max: 3 },
        // '/*': (req) => { // 基础限流
        //     return { window: 60, max: 10 }
        // },
        },
    },
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
        maxPasswordLength: 64,
        requireEmailVerification: EMAIL_REQUIRE_VERIFICATION, // 是否要求邮箱验证。若启用，则用户必须在登录前验证他们的邮箱。仅在使用邮箱密码登录时生效。
        // 重置密码后撤销全部会话（阶段 9 C2 / M11）
        revokeSessionsOnPasswordReset: true,
        // 重置成功后写审计并清除强制重置标记（M11）；会话撤销由 revokeSessionsOnPasswordReset 负责
        onPasswordReset: async ({ user }, request) => {
            auditPasswordReset({ user }, request)
            try {
                await clearPasswordResetRequirement(user.id)
            } catch (error) {
            // 清标记失败不能阻断密码重置本身；下次登录仍会被拦截，需运维介入
                console.error('Failed to clear mustResetPassword flag', error)
            }
        },
    // 不配置 sendResetPassword：邮件链接重置通道已下线（统一走邮箱 / 短信验证码）。
    // better-auth 在缺失该回调时会让 POST /api/auth/request-password-reset 返回 400 RESET_PASSWORD_DISABLED。
    },
    emailVerification: {
        sendOnSignUp: true, // 注册时发送验证邮件
        autoSignInAfterVerification: true, // 验证后自动登录
        // 发送验证邮件
        sendVerificationEmail: async ({ user, url }, request) => {
            await emailService.sendVerificationEmail(user.email, url, { request })
        },
    },
    user: {
        additionalFields: {
        /* 界面语言偏好：只在登录用户主动切换语言时写入，不参与鉴权 */
            locale: {
                type: 'string' as const,
                required: false,
                defaultValue: null,
                input: true,
                validator: {
                    input: z.enum(ENABLED_LOCALE_CODES as [LocaleCode, ...LocaleCode[]]),
                },
            },
            /* 用户时区偏好：IANA 名称或空串（跟随浏览器），仅用于展示时间，不参与鉴权 */
            timezone: {
                type: 'string' as const,
                required: false,
                defaultValue: null,
                input: true,
                validator: {
                    input: z.string().max(64).refine((value) => value === '' || isValidTimeZone(value), 'invalid time zone'),
                },
            },
        },
        changeEmail: {
            enabled: true, // 启用更改邮箱功能
            // 发送更改邮箱验证邮件（1.7 起由 sendChangeEmailVerification 更名）
            sendChangeEmailConfirmation: async ({ user, newEmail, url }, request) => {
                auditEmailChangeRequested({ user, newEmail }, request)
                await emailService.sendEmailChangeVerification(user.email, newEmail, url, { request })
            },
        },
    },
    account: {
        accountLinking: {
            enabled: true, // 启用账户关联
            allowDifferentEmails: true, // 允许用户绑定不同邮箱地址的账号；允许不返回邮箱地址的第三方登录（微博、抖音等）
        },
    },
    socialProviders: {
        github: { // 支持 GitHub 登录
            clientId: GITHUB_CLIENT_ID!,
            clientSecret: GITHUB_CLIENT_SECRET!,
        },
        google: { // 支持 Google 登录
            clientId: GOOGLE_CLIENT_ID!,
            clientSecret: GOOGLE_CLIENT_SECRET!,
        },
        microsoft: { // 支持 Microsoft 登录
            clientId: MICROSOFT_CLIENT_ID!,
            clientSecret: MICROSOFT_CLIENT_SECRET!,
            // 可选配置
            tenantId: 'common',
        },
        discord: { // 支持 Discord 登录
            clientId: DISCORD_CLIENT_ID!,
            clientSecret: DISCORD_CLIENT_SECRET!,
        },
        facebook: { // 支持 Facebook 登录
            clientId: FACEBOOK_CLIENT_ID!,
            clientSecret: FACEBOOK_CLIENT_SECRET!,
            /* better-auth 只读取单数 `scope`（ProviderOptions.scope；facebook 实现里 `if (options.scope) _scopes.push(...)`），
             * 历史复数 `scopes` 运行时被忽略。上游默认 scope 已含 email / public_profile，这里只追加 FACEBOOK_SCOPES。 */
            scope: FACEBOOK_SCOPES,
            fields: ['id', 'name', 'email', 'picture', ...FACEBOOK_FIELDS],
            configId: FACEBOOK_CONFIG_ID,
        },
        apple: { // 支持 Apple 登录
            clientId: APPLE_CLIENT_ID!,
            clientSecret: APPLE_CLIENT_SECRET!,
            appBundleIdentifier: APPLE_APP_BUNDLE_IDENTIFIER!,
        },
        twitter: { // 支持 Twitter 登录
            clientId: TWITTER_CLIENT_ID!,
            clientSecret: TWITTER_CLIENT_SECRET!,
            /* 上游默认 scope 已含 users.read / users.email / tweet.read / offline.access，无需重复声明；
             * 历史复数写法（user.email / users.read）从未生效——复数被忽略，且 user.email 不是有效 scope，
             * 阶段 28 M4 起移除，请求范围保持不变。 */
        },
    },
    session: {
        expiresIn: ms('30d') / 1000, // 30 天
        updateAge: ms('1d') / 1000, // 1 天（每 1 天更新会话过期时间）
        freshAge: ms('1d') / 1000, // 会话新鲜度
        // 当 cookie 的值太大时，会使缓存报错，故暂时禁用
        // cookieCache: {
        //     enabled: true,
        //     maxAge: 300, // 缓存持续时间（秒）
        // },
        storeSessionInDatabase: true, // 当提供辅助存储时，是否在数据库中存储会话
        preserveSessionInDatabase: false, // 当从辅助存储中删除时，是否保留数据库中的会话记录
    },
} satisfies BetterAuthOptions
