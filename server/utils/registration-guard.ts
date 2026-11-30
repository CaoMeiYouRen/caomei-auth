import { APIError } from 'better-auth/api'
import { evaluateRegistration, type RegistrationInput } from './registration-policy'
import { ANONYMOUS_EMAIL_DOMAIN_NAME, TEMP_EMAIL_DOMAIN_NAME } from '@/utils/shared/env'
import zhErrors from '@/i18n/locales/zh-CN/errors.json'
import enErrors from '@/i18n/locales/en-US/errors.json'

/**
 * 允许「系统生成占位邮箱」的注册来源（better-auth 端点路径）。
 *
 * 这些通道拿不到用户真实邮箱：手机注册、匿名登录、无邮箱的社交 / SSO 登录。
 * 邮箱注册与改绑邮箱不在其中，必须参与域名白名单判定。
 */
const PHONE_SOURCE_PATTERN = /^\/phone-number(?:\/|$)/u
const ANONYMOUS_SOURCE_PATTERN = /^\/sign-in\/anonymous$/u
const SOCIAL_SOURCE_PATTERN = /^(?:\/callback(?:\/|$)|\/sso\/callback(?:\/|$))/u

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
}

/* 与 server/utils/auth-generators.ts / better-auth anonymous 插件的生成格式保持一致 */
const TEMP_EMAIL_PATTERN = new RegExp(`^[A-Za-z0-9]{8}@${escapeRegExp(TEMP_EMAIL_DOMAIN_NAME)}$`, 'u')
const ANONYMOUS_EMAIL_PATTERN = new RegExp(`^temp-[A-Za-z0-9-]+@${escapeRegExp(ANONYMOUS_EMAIL_DOMAIN_NAME)}$`, 'u')

interface RegistrationContext {
    path?: string
    headers?: Headers
}

function isSystemGeneratedEmail(email?: string | null): boolean {
    return Boolean(email && (TEMP_EMAIL_PATTERN.test(email) || ANONYMOUS_EMAIL_PATTERN.test(email)))
}

/**
 * 根据注册来源、邮箱格式与上游验证状态判定是否允许占位域名跳过域名规则。
 *
 * - 上游声明邮箱已验证：一律不允许（避免第三方伪造 example.com 邮箱绕过白名单）；
 * - 手机注册：邮箱由服务端生成，直接放行；
 * - 匿名登录 / 无邮箱社交 / SSO：只放行符合系统生成格式的占位邮箱；
 * - 其它来源（含内部 adapter 无 path 的上下文）：只放行系统生成格式。
 */
export function shouldAllowPlaceholderEmail(
    context: unknown,
    emailVerified?: boolean | null,
    email?: string | null,
): boolean {
    if (emailVerified === true) {
        return false
    }
    const path = (context as RegistrationContext | undefined)?.path ?? ''
    if (PHONE_SOURCE_PATTERN.test(path)) {
        return true
    }
    if (ANONYMOUS_SOURCE_PATTERN.test(path)) {
        return Boolean(email && ANONYMOUS_EMAIL_PATTERN.test(email))
    }
    if (SOCIAL_SOURCE_PATTERN.test(path)) {
        return Boolean(email && TEMP_EMAIL_PATTERN.test(email))
    }
    /* 内部 adapter / 后台任务没有 path：只放行系统生成格式，避免任意邮箱绕过 */
    if (!path) {
        return isSystemGeneratedEmail(email)
    }
    return false
}

/** 注册准入校验：拒绝时抛出统一错误码，避免暴露命中的名单类型 */
export async function assertRegistrationAllowed(
    input: RegistrationInput & { emailVerified?: boolean | null },
    context: unknown,
): Promise<void> {
    const decision = await evaluateRegistration({
        ...input,
        allowPlaceholderEmail: shouldAllowPlaceholderEmail(context, input.emailVerified, input.email),
    })
    if (decision.allowed) {
        return
    }
    const acceptLanguage = (context as { headers?: Headers } | undefined)?.headers?.get?.('accept-language') ?? ''
    const locale = acceptLanguage.toLowerCase().startsWith('en') ? 'en' : 'zh'
    const messages = locale === 'en' ? enErrors.errors.registration : zhErrors.errors.registration
    throw new APIError('BAD_REQUEST', {
        message: messages.notAllowed,
        code: 'REGISTRATION_NOT_ALLOWED',
    })
}
