import zhEmail from '@/i18n/locales/zh-CN/email.json'
import enEmail from '@/i18n/locales/en-US/email.json'
import zhTwEmail from '@/i18n/locales/zh-TW/email.json'
import jaEmail from '@/i18n/locales/ja-JP/email.json'
import koEmail from '@/i18n/locales/ko-KR/email.json'
import esEmail from '@/i18n/locales/es-ES/email.json'
import deEmail from '@/i18n/locales/de-DE/email.json'
import frEmail from '@/i18n/locales/fr-FR/email.json'
import ruEmail from '@/i18n/locales/ru-RU/email.json'
import ptBrEmail from '@/i18n/locales/pt-BR/email.json'
import idEmail from '@/i18n/locales/id-ID/email.json'
import viEmail from '@/i18n/locales/vi-VN/email.json'
import trEmail from '@/i18n/locales/tr-TR/email.json'
import itEmail from '@/i18n/locales/it-IT/email.json'
import nlEmail from '@/i18n/locales/nl-NL/email.json'
import plEmail from '@/i18n/locales/pl-PL/email.json'
import thEmail from '@/i18n/locales/th-TH/email.json'
import { DEFAULT_LOCALE, matchDetectedLocale, normalizeDetectedLocale, type LocaleCode } from '@/i18n/config/locale-registry'
import { getRequestLocaleFromRequest, type RequestLike } from '@/server/utils/i18n'

/** 邮件模块消息（服务端专用模块，与 `email.json` 同构） */
type EmailMessages = Record<string, unknown>

/**
 * 邮件消息表：只登记**已启用**的语言；未登记的语言回退 zh-CN。
 * 新增语言时随该语言启用批次（`enabled: true`）补静态 import；
 * 未启用语言不登记——`normalizeDetectedLocale` 对停用语言返回 zh-CN，提前登记是不可达映射。
 */
const EMAIL_MESSAGES: Partial<Record<LocaleCode, EmailMessages>> = {
    'zh-CN': zhEmail as EmailMessages,
    'en-US': enEmail as EmailMessages,
    'zh-TW': zhTwEmail as EmailMessages,
    'ja-JP': jaEmail as EmailMessages,
    'ko-KR': koEmail as EmailMessages,
    'es-ES': esEmail as EmailMessages,
    'de-DE': deEmail as EmailMessages,
    'fr-FR': frEmail as EmailMessages,
    'ru-RU': ruEmail as EmailMessages,
    'pt-BR': ptBrEmail as EmailMessages,
    'id-ID': idEmail as EmailMessages,
    'vi-VN': viEmail as EmailMessages,
    'tr-TR': trEmail as EmailMessages,
    'it-IT': itEmail as EmailMessages,
    'nl-NL': nlEmail as EmailMessages,
    'pl-PL': plEmail as EmailMessages,
    'th-TH': thEmail as EmailMessages,
}

/** 已登记邮件消息的语言；单测据此校验「启用语言全覆盖」，防止新语言漏补 import 静默回落 zh-CN */
export const EMAIL_MESSAGE_LOCALES = Object.keys(EMAIL_MESSAGES) as LocaleCode[]

function lookupMessage(messages: EmailMessages, key: string): string | undefined {
    let current: unknown = messages
    for (const segment of key.split('.')) {
        if (typeof current !== 'object' || current === null) {
            return undefined
        }
        current = (current as Record<string, unknown>)[segment]
    }
    return typeof current === 'string' ? current : undefined
}

function interpolate(template: string, named?: Record<string, unknown>): string {
    if (!named) {
        return template
    }
    return template.replace(/\{(\w+)\}/gu, (raw, name: string) => (name in named ? String(named[name]) : raw))
}

export type EmailTranslator = (key: string, named?: Record<string, unknown>) => string

/**
 * 邮件翻译器：不依赖 H3 event，供异步邮件（无请求上下文）与同步流程共用。
 *
 * 缺键时回退 zh-CN，再回退键名，保证邮件始终可读。
 */
export function getEmailTranslator(locale?: LocaleCode | string | null): EmailTranslator {
    const normalized = normalizeDetectedLocale(locale)
    const fallback: EmailMessages = EMAIL_MESSAGES[DEFAULT_LOCALE] ?? {}
    const primary: EmailMessages = EMAIL_MESSAGES[normalized] ?? fallback

    return (key, named) => {
        const template = lookupMessage(primary, key) || lookupMessage(fallback, key)
        return template ? interpolate(template, named) : key
    }
}

/**
 * 解析邮件语言：请求语言 > 用户偏好 > 默认语言。
 *
 * 异步邮件没有请求上下文，只会命中用户偏好或默认语言。
 */
export function resolveEmailLocale(options: { request?: Request | RequestLike | null, userLocale?: string | null }): LocaleCode {
    return getRequestLocaleFromRequest(options.request)
        ?? matchDetectedLocale(options.userLocale)
        ?? DEFAULT_LOCALE
}
