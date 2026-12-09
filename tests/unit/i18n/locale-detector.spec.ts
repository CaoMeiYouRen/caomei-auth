// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'vitest'

/**
 * 阶段 33 M1.3：注册 / 邮箱验证默认回调 `/` 的语言保持。
 *
 * 实测（2026-12-09）：`GET /` 带 `i18n_locale=en-US` 或 `Accept-Language: en-US`
 * 返回 302 → `/en-US`，随后 `/en-US` → `/en-US/login`；说明 better-auth 默认回调 `/`
 * 由 `detectBrowserLanguage.redirectOn: 'root'` + 本探测器兜住，无需显式传 callbackURL。
 * 本用例锁定服务端探测器在根路径上的判定，避免后续改动移除该兜底。
 */

interface DetectorInput {
    path: string
    query?: Record<string, string>
    cookies?: Record<string, string>
    acceptLanguage?: string
}

interface DetectorEvent extends DetectorInput {
    node: {
        req: { headers: Record<string, string> }
        res: {
            getHeader: (name: string) => string | undefined
            setHeader: (name: string, value: string) => void
            appendHeader: (name: string, value: string) => void
        }
    }
    writtenHeaders: Array<{ name: string, value: string }>
}

type LocaleDetector = (event: DetectorEvent, config: { defaultLocale: string }) => string

const detectorModule = vi.hoisted(() => ({ current: undefined as LocaleDetector | undefined }))

beforeAll(async () => {
    vi.stubGlobal('defineI18nLocaleDetector', (detector: LocaleDetector) => {
        detectorModule.current = detector
        return detector
    })
    vi.stubGlobal('tryQueryLocale', (event: DetectorEvent) => event.query?.locale)
    vi.stubGlobal('tryCookieLocale', (event: DetectorEvent, options: { name: string }) => event.cookies?.[options.name])
    vi.stubGlobal('tryHeaderLocale', (event: DetectorEvent) => event.acceptLanguage)
    await import('@/i18n/localeDetector')
})

/** h3 的 `getCookie` / `setCookie` 直接读 `event.node`，这里提供最小可用形态 */
function createEvent(input: DetectorInput): DetectorEvent {
    const writtenHeaders: Array<{ name: string, value: string }> = []
    const cookieHeader = Object.entries(input.cookies ?? {})
        .map(([key, value]) => `${key}=${value}`)
        .join('; ')
    return {
        ...input,
        writtenHeaders,
        node: {
            req: { headers: cookieHeader ? { cookie: cookieHeader } : {} },
            res: {
                getHeader: () => undefined,
                setHeader: (name, value) => {
                    writtenHeaders.push({ name, value })
                },
                appendHeader: (name, value) => {
                    writtenHeaders.push({ name, value })
                },
            },
        },
    }
}

function detect(input: DetectorInput): { locale: string, event: DetectorEvent } {
    const detector = detectorModule.current
    if (!detector) {
        throw new Error('locale detector 未注册')
    }
    const event = createEvent(input)
    return { locale: detector(event, { defaultLocale: 'zh-CN' }), event }
}

describe('i18n/localeDetector root-path detection', () => {
    it('keeps en-US for the default callback path when the locale cookie is set', () => {
        expect(detect({ path: '/', cookies: { i18n_locale: 'en-US' } }).locale).toBe('en-US')
    })

    it('prefers the query locale over cookie and header', () => {
        expect(detect({
            path: '/',
            query: { locale: 'ja-JP' },
            cookies: { i18n_locale: 'en-US' },
            acceptLanguage: 'de-DE',
        }).locale).toBe('ja-JP')
    })

    it('accepts Accept-Language when no cookie is present', () => {
        expect(detect({ path: '/', acceptLanguage: 'en-US,en;q=0.9' }).locale).toBe('en-US')
    })

    it('backfills the modern cookie from a legacy locale cookie', () => {
        const { locale, event } = detect({ path: '/', cookies: { language: 'en-US' } })
        expect(locale).toBe('en-US')
        expect(event.writtenHeaders).toContainEqual({
            name: 'set-cookie',
            value: expect.stringContaining('i18n_locale=en-US') as unknown as string,
        })
    })

    it('falls back to the default locale without any signal', () => {
        expect(detect({ path: '/' }).locale).toBe('zh-CN')
    })

    /* RG-W2：探测器判定只有在 `redirectOn: 'root'` 下才会把 `/` 302 到目标语言 */
    it('keeps the root-path redirect setting that makes the default callback keep its locale', async () => {
        vi.stubGlobal('defineNuxtConfig', (config: unknown) => config)
        const { default: nuxtConfig } = await import('@/nuxt.config')
        const i18n = (nuxtConfig as { i18n?: { detectBrowserLanguage?: { redirectOn?: string } } }).i18n
        expect(i18n?.detectBrowserLanguage?.redirectOn).toBe('root')
    })
})
