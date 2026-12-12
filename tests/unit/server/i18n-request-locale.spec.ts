import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { H3Event } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LOCALE_REGISTRY } from '@/i18n/config/locale-registry'
import { getRequestLocale, getRequestLocaleFromRequest } from '@/server/utils/i18n'

const unsupportedLocale = LOCALE_REGISTRY.find((locale) => !locale.enabled)?.code

/**
 * 阶段 34 M3.2：Request 级 locale 解析归属。
 *
 * `getRequestLocaleFromRequest`（better-auth 的 Fetch Request）与 `getRequestLocale`
 * （H3 event）必须保持同一优先级：query → cookie → Accept-Language → 默认/未识别。
 * 认证插件只从 `server/utils/i18n` 取该能力，避免模块图静态带入邮件语言包。
 */

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('server/utils/i18n request locale', () => {
    it('reads locale from query, cookie and Accept-Language', () => {
        expect(unsupportedLocale).toBeDefined()
        expect(getRequestLocaleFromRequest(new Request('https://example.com/api?locale=en-US'))).toBe('en-US')
        /* happy-dom 的 Request 会丢弃 Cookie 头，这里用最小请求形态直接验证 Cookie 解析 */
        expect(getRequestLocaleFromRequest({
            url: 'https://example.com/api',
            headers: { get: (name) => (name === 'cookie' ? 'i18n_locale=en-US' : null) },
        })).toBe('en-US')
        /* 畸形百分号编码不应抛错 */
        expect(getRequestLocaleFromRequest({
            url: 'https://example.com/api',
            headers: { get: (name) => (name === 'cookie' ? 'i18n_locale=%E0%A4%A' : null) },
        })).toBeUndefined()
        expect(getRequestLocaleFromRequest(new Request('https://example.com/api', {
            headers: { 'accept-language': 'en-US,en;q=0.9' },
        }))).toBe('en-US')
        /* 多语言协商：跳过不受支持的语言，按 q 值取首个可用项 */
        expect(getRequestLocaleFromRequest(new Request('https://example.com/api', {
            headers: { 'accept-language': `${unsupportedLocale},en-US;q=0.9,zh-CN;q=0.8` },
        }))).toBe('en-US')
        /* zh-TW 启用后繁体（含 zh-Hant 别名）协商到 zh-TW，不再落到英文 */
        expect(getRequestLocaleFromRequest(new Request('https://example.com/api', {
            headers: { 'accept-language': 'zh-Hant,en-US;q=0.9' },
        }))).toBe('zh-TW')
        expect(getRequestLocaleFromRequest(new Request('https://example.com/api', {
            headers: { 'accept-language': `${unsupportedLocale},pt-BR` },
        }))).toBeUndefined()
        expect(getRequestLocaleFromRequest(new Request('https://example.com/api'))).toBeUndefined()
        expect(getRequestLocaleFromRequest(null)).toBeUndefined()
    })

    it('keeps the auth plugin independent from email locale bundles', () => {
        const source = readFileSync(
            resolve(__dirname, '../../../server/utils/two-factor-coverage/plugin.ts'),
            'utf8',
        )

        /* 认证面只依赖共享 locale 工具；一旦回退到邮件模块就会把 5+ 份邮件语言包带进模块图 */
        expect(source).not.toContain('email/i18n')
        expect(source).toContain('@/server/utils/i18n')
    })

    it('keeps the same query → cookie → header priority as getRequestLocale', () => {
        vi.stubGlobal('tryQueryLocale', vi.fn(() => 'en-US'))
        expect(getRequestLocale({} as H3Event))
            .toBe(getRequestLocaleFromRequest(new Request('https://example.com/api?locale=en-US')))

        vi.stubGlobal('tryQueryLocale', vi.fn(() => null))
        vi.stubGlobal('tryCookieLocale', vi.fn((_event: H3Event, options: { name?: string }) => (
            options.name === 'i18n_locale' ? 'zh-CN' : null
        )))
        expect(getRequestLocale({} as H3Event)).toBe(getRequestLocaleFromRequest({
            url: 'https://example.com/api',
            headers: { get: (name) => (name === 'cookie' ? 'i18n_locale=zh-CN' : null) },
        }))

        vi.stubGlobal('tryCookieLocale', vi.fn(() => null))
        vi.stubGlobal('tryHeaderLocale', vi.fn(() => 'ja-JP'))
        expect(getRequestLocale({} as H3Event)).toBe(getRequestLocaleFromRequest(new Request('https://example.com/api', {
            headers: { 'accept-language': 'ja-JP,en;q=0.9' },
        })))
    })
})
