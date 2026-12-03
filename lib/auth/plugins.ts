import {
    username,
    anonymous,
    magicLink,
    emailOTP,
    openAPI,
    phoneNumber as $phoneNumber,
    admin,
    genericOAuth,
    twoFactor,
    jwt,
} from 'better-auth/plugins'
import { oauthProvider } from '@better-auth/oauth-provider'
import { sso } from '@better-auth/sso'
import { localization } from 'better-auth-localization'
import type { BetterAuthPlugin } from 'better-auth'
import { GENERIC_OAUTH_CONFIG } from './generic-oauth'
import { jwtPluginOptions, oauthProviderOptions } from './oauth-provider'
import { ssoOptions } from './sso'
import { resolveCaptchaPlugins } from '@/server/utils/captcha-config'
import {
    EMAIL_EXPIRES_IN,
    PHONE_EXPIRES_IN,
    ANONYMOUS_EMAIL_DOMAIN_NAME,
    APP_NAME,
    ADMIN_USER_IDS,
} from '@/utils/shared/env'
import { usernameValidator, validatePhone } from '@/utils/shared/validate'
import { sendPhoneOtp } from '@/server/utils/sms/index'
import { getTempEmail, getTempName } from '@/server/utils/auth-generators'
import { emailService } from '@/server/utils/email/service'
import { getUserLocale } from '@/server/utils/locale'
import { auditPasswordResetRequested, auditPhoneBound } from '@/server/utils/audit-hooks'
import { sendPasswordResetOtp, deliverTwoFactorOtp } from '@/server/utils/recovery-channels'
import { twoFactorCoveragePlugin } from '@/server/utils/two-factor-coverage/plugin'
import { loginEventPlugin } from '@/server/utils/login-events/plugin'
import { trustedDevicePlugin } from '@/server/utils/trusted-device-plugin'
import type { User } from '@/server/entities/user'

function defineAuthPlugins<const T extends BetterAuthPlugin[]>(plugins: T): T {
    return plugins
}

/**
 * better-auth 插件装配（阶段 27 M1.3）。
 *
 * 数组顺序即注册顺序，必须与拆分前保持一致；OAuth Provider 与 SSO 的配置分别见
 * `oauth-provider.ts` 与 `sso.ts`，动态验证码仍按服务端配置决定是否挂载。
 */
export const authPlugins = defineAuthPlugins([
    username({
        minUsernameLength: 2, // 最小用户名长度
        maxUsernameLength: 36, // 最大用户名长度
        usernameValidator,
        // displayUsernameValidator: usernameValidator,
        usernameNormalization: (name) => name.toLowerCase().trim(), // 用户名规范化函数
        // displayUsernameNormalization: (name) => name.trim(), // 用户名规范化函数
        validationOrder: {
            username: 'pre-normalization',
        },
    }), // 支持用户名登录
    anonymous({
    // 支持匿名登录
        emailDomainName: ANONYMOUS_EMAIL_DOMAIN_NAME, // 匿名用户的默认电子邮件域名
        onLinkAccount: async () => {
        // 执行操作，如将购物车项目从匿名用户移动到新用户
        // console.log('Linking anonymous user to new user:', anonymousUser, newUser)
        // 手动将匿名用户的数据关联到新用户
        },
    }),
    magicLink({
        expiresIn: EMAIL_EXPIRES_IN, // 链接有效期（秒）
        disableSignUp: false, // 当用户未注册时是否阻止自动注册
        // 支持一次性链接登录
        sendMagicLink: async ({ email, url }, ctx) => {
            await emailService.sendMagicLink(email, url, { request: ctx?.request })
        },
    }),
    emailOTP({
        disableSignUp: false, // 当用户未注册时是否阻止自动注册
        otpLength: 6, // OTP 验证码长度
        expiresIn: EMAIL_EXPIRES_IN, // OTP 验证码有效期（秒）
        allowedAttempts: 3, // 允许的 OTP 验证尝试次数
        sendVerificationOnSignUp: false, // 用户注册时是否发送 OTP。因为已经发送验证邮件，所以不需要再发送 OTP。
        // 支持电子邮件 OTP 登录
        async sendVerificationOTP({ email, otp, type }, ctx) {
            const expiresInMinutes = Math.floor(EMAIL_EXPIRES_IN / 60)

            if (type === 'sign-in') {
            // 发送登录用的OTP
                await emailService.sendLoginOTP(email, otp, expiresInMinutes, { request: ctx?.request })
                return
            }
            if (type === 'email-verification') {
            // 发送电子邮件验证用的OTP
                await emailService.sendEmailVerificationOTP(email, otp, expiresInMinutes, { request: ctx?.request })
                return
            }
            if (type === 'forget-password') {
                // 发送密码重置用的OTP
                try {
                    await emailService.sendPasswordResetOTP(email, otp, expiresInMinutes, { request: ctx?.request })
                    auditPasswordResetRequested({ email, type }, ctx)
                } catch (error) {
                    auditPasswordResetRequested({ email, type, result: 'failure', reason: error instanceof Error ? error.message : String(error) }, ctx)
                    throw error
                }
                return
            }
            // 默认情况使用登录OTP
            await emailService.sendLoginOTP(email, otp, expiresInMinutes, { request: ctx?.request })
        },
    }),
    $phoneNumber({
        otpLength: 6, // OTP 验证码长度
        expiresIn: PHONE_EXPIRES_IN, // OTP 验证码有效期（秒）
        allowedAttempts: 3, // 允许的 OTP 验证尝试次数
        requireVerification: true, // 是否要求手机号码验证，启用后，用户在验证手机号码之前无法使用手机号码登录。
        sendOTP: async ({ phoneNumber, code }) => {
            await sendPhoneOtp(phoneNumber, code)
        },
        // 短信重置密码通道（阶段 9 M4）：未配置短信时返回明确错误码，不再静默成功
        sendPasswordResetOTP: async ({ phoneNumber, code }, ctx) => {
            try {
                await sendPasswordResetOtp(phoneNumber, code, ctx?.request)
                auditPasswordResetRequested({ phoneNumber, type: 'forget-password' }, ctx)
            } catch (error) {
                auditPasswordResetRequested({ phoneNumber, type: 'forget-password', result: 'failure', reason: error instanceof Error ? error.message : String(error) }, ctx)
                throw error
            }
        },
        callbackOnVerification: async ({ phoneNumber, user }) => {
            auditPhoneBound({ phoneNumber, user })
        },
        // 验证手机号码格式
        phoneNumberValidator: (phoneNumber) => validatePhone(phoneNumber),
        signUpOnVerification: {
            // 使用随机算法生成临时电子邮件地址
            // 生成的电子邮件地址格式为：<random_id>@example.com
            getTempEmail: () => getTempEmail(),
            getTempName: () => getTempName(), // 使用随机算法生成临时用户名
        },
    }),
    admin({
        defaultRole: 'user', // 默认角色为用户
        adminRoles: ['admin'], // 管理员角色列表 'root'
        adminUserIds: ADMIN_USER_IDS, // 管理员用户 ID 列表
    }), // 支持管理员插件
    openAPI({
        disableDefaultReference: process.env.NODE_ENV !== 'development', // 开发环境启用 OpenAPI 插件
    }),
    twoFactor({
        issuer: APP_NAME, // 发行者是应用程序的名称。它用于生成 TOTP 代码。它将显示在认证器应用程序中。
        // skipVerificationOnEnable: false, // 在为用户启用两因素之前跳过验证过程
        totpOptions: {
            digits: 6, // 验证码位数
            period: 30, // 验证码有效期（秒）。采用默认值以兼容部分不支持设置有效期的认证器应用程序
        },
        otpOptions: {
            period: 60, // 验证码有效期（秒）
            async sendOTP(data, ctx) {
                const { otp } = data
                const user = data.user as User
                // 邮件优先、失败回落到已验证手机；投递结果供前端提示（阶段 9 M6）
                await deliverTwoFactorOtp(user, otp, ctx?.request)
            },
        },
        backupCodeOptions: {
            length: 10, // 备份码长度
            amount: 10, // 备份码数量
        },
    }),
    twoFactorCoveragePlugin(),
    loginEventPlugin(),
    trustedDevicePlugin(),
    genericOAuth({ config: GENERIC_OAUTH_CONFIG }),
    oauthProvider(oauthProviderOptions),
    jwt(jwtPluginOptions), // 支持 JWT 认证
    sso(ssoOptions),
    localization({
        defaultLocale: 'zh-Hans', // 默认为简体中文
        fallbackLocale: 'default', // 回退到默认语言
        getLocale: (request) => {
            try {
                const userLocale = (request ? getUserLocale(request) : undefined)
                if (!userLocale) {
                    return 'default'
                }
                return userLocale
            } catch (error) {
                console.warn('Error detecting locale:', error)
                return 'default' // 安全回退
            }
        },
    }),
    // 动态验证码配置：仅当服务端配置可用时挂载（阶段 17 D59，实现见 captcha-config）
    ...resolveCaptchaPlugins(),
]) // 动态插件配置
