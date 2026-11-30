import { APIError } from 'better-auth/api'
import { evaluateRegistration, type RegistrationInput } from './registration-policy'
import zhErrors from '@/i18n/locales/zh-CN/errors.json'
import enErrors from '@/i18n/locales/en-US/errors.json'

/**
 * 允许「系统生成占位邮箱」的注册来源（better-auth 端点路径）。
 *
 * 这些通道拿不到用户真实邮箱：手机注册、匿名登录、无邮箱的社交 / SSO 登录。
 * 邮箱注册与改绑邮箱不在其中，必须参与域名白名单判定。
 */
const PLACEHOLDER_EMAIL_SOURCE_PATTERNS = [
    /^\/phone-number(?:\/|$)/u,
    /^\/sign-in\/anonymous$/u,
    /^\/callback(?:\/|$)/u,
    /^\/sso\/callback(?:\/|$)/u,
]

interface RegistrationContext {
    path?: string
    headers?: Headers
}

/** 根据注册来源与上游邮箱验证状态判定是否允许占位域名跳过域名规则 */
export function shouldAllowPlaceholderEmail(
    context: unknown,
    emailVerified?: boolean | null,
): boolean {
    /* 上游声明邮箱已验证时，不接受占位域名（避免第三方伪造 example.com 邮箱绕过白名单） */
    if (emailVerified === true) {
        return false
    }
    const path = (context as RegistrationContext | undefined)?.path ?? ''
    return PLACEHOLDER_EMAIL_SOURCE_PATTERNS.some((pattern) => pattern.test(path))
}

/** 注册准入校验：拒绝时抛出统一错误码，避免暴露命中的名单类型 */
export async function assertRegistrationAllowed(
    input: RegistrationInput & { emailVerified?: boolean | null },
    context: unknown,
): Promise<void> {
    const decision = await evaluateRegistration({
        ...input,
        allowPlaceholderEmail: shouldAllowPlaceholderEmail(context, input.emailVerified),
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
