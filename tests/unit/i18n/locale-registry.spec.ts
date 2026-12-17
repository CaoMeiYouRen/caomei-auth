import { describe, expect, it } from 'vitest'
import {
    DEFAULT_LOCALE,
    ENABLED_LOCALE_CODES,
    ENABLED_LOCALES,
    LOCALE_CODES,
    LOCALE_COOKIE_KEY,
    LOCALE_REGISTRY,
    getLocaleDefinition,
    matchDetectedLocale,
    normalizeDetectedLocale,
    stripLocalePrefix,
} from '@/i18n/config/locale-registry'
import { getLocaleMessageFilePaths } from '@/i18n/config/locale-modules'

const DISABLED_LOCALE_CODES: string[] = []

describe('i18n/config/locale-registry', () => {
    it('defines the seventeen target locales and only enables the current batch', () => {
        expect(LOCALE_CODES).toHaveLength(17)
        expect(LOCALE_REGISTRY.map((locale) => locale.code)).toEqual([...LOCALE_CODES])
        expect(ENABLED_LOCALE_CODES).toEqual(['zh-CN', 'en-US', 'zh-TW', 'ja-JP', 'ko-KR', 'es-ES', 'fr-FR', 'de-DE', 'ru-RU', 'pt-BR', 'id-ID', 'it-IT', 'nl-NL', 'pl-PL', 'th-TH', 'tr-TR', 'vi-VN'])
        expect(ENABLED_LOCALES.every((locale) => locale.enabled)).toBe(true)
        expect(LOCALE_REGISTRY.filter((locale) => locale.default)).toHaveLength(1)
        expect(DEFAULT_LOCALE).toBe('zh-CN')
        expect(LOCALE_COOKIE_KEY).toBe('i18n_locale')
    })

    it('registers no extra caomei-ui locales as disabled drafts', () => {
        expect(LOCALE_REGISTRY.filter((locale) => !locale.enabled).map((locale) => locale.code)).toEqual([...DISABLED_LOCALE_CODES])
        for (const code of DISABLED_LOCALE_CODES) {
            const locale = getLocaleDefinition(code)
            expect(locale, code).toBeTruthy()
            expect(locale?.enabled, code).toBe(false)
            expect(locale?.readiness, code).toBe('draft')
            expect(locale?.switchable, code).toBe(false)
            expect(locale?.indexable, code).toBe(false)
            expect(locale?.routePrefix, code).toBe(`/${code}`)
            expect(locale?.fallbackChain, code).toEqual([code, 'en-US', 'zh-CN'])
        }
    })

    it('ships ja-JP / ko-KR / es-ES / de-DE / fr-FR / ru-RU / pt-BR / id-ID / it-IT / nl-NL / pl-PL / vi-VN / tr-TR / th-TH as ui-ready: switchable, reachable, not indexable', () => {
        for (const code of ['ja-JP', 'ko-KR', 'es-ES', 'fr-FR', 'de-DE', 'ru-RU', 'pt-BR', 'id-ID', 'it-IT', 'nl-NL', 'pl-PL', 'vi-VN', 'tr-TR', 'th-TH'] as const) {
            const locale = getLocaleDefinition(code)
            expect(locale?.enabled).toBe(true)
            expect(locale?.readiness).toBe('ui-ready')
            expect(locale?.switchable).toBe(true)
            expect(locale?.indexable).toBe(false)
        }
    })

    it('keeps disabled locales unswitchable and unindexable', () => {
        for (const locale of LOCALE_REGISTRY.filter((item) => !item.enabled)) {
            expect(locale.switchable).toBe(false)
            expect(locale.indexable).toBe(false)
            expect(locale.readiness).toBe('draft')
        }
    })

    it('keeps route prefixes consistent with prefix_except_default', () => {
        expect(getLocaleDefinition('zh-CN')?.routePrefix).toBe('')
        expect(getLocaleDefinition('en-US')?.routePrefix).toBe('/en-US')
        expect(getLocaleDefinition('ja-JP')?.routePrefix).toBe('/ja-JP')
        expect(getLocaleDefinition('id-ID')?.routePrefix).toBe('/id-ID')
        expect(getLocaleDefinition('it-IT')?.routePrefix).toBe('/it-IT')
        expect(getLocaleDefinition('nl-NL')?.routePrefix).toBe('/nl-NL')
        expect(getLocaleDefinition('pl-PL')?.routePrefix).toBe('/pl-PL')
        expect(getLocaleDefinition('th-TH')?.routePrefix).toBe('/th-TH')
        expect(getLocaleDefinition('vi-VN')?.routePrefix).toBe('/vi-VN')
        expect(getLocaleDefinition('tr-TR')?.routePrefix).toBe('/tr-TR')
    })

    it('declares message files for every locale', () => {
        for (const locale of LOCALE_REGISTRY) {
            expect(locale.files.length).toBeGreaterThan(0)
            expect(locale.files.every((file) => file.startsWith(`${locale.code}/`))).toBe(true)
            /* Registry 的文件清单由模块表派生，防止两处各写一份 */
            expect(locale.files).toEqual(getLocaleMessageFilePaths(locale.code))
        }
    })

    it('falls back to the default locale for unknown input', () => {
        expect(normalizeDetectedLocale('')).toBe(DEFAULT_LOCALE)
        expect(normalizeDetectedLocale(null)).toBe(DEFAULT_LOCALE)
        expect(normalizeDetectedLocale('xx-XX')).toBe(DEFAULT_LOCALE)
    })

    it('distinguishes unsupported or disabled locales from the default locale', () => {
        expect(matchDetectedLocale('en-US')).toBe('en-US')
        expect(matchDetectedLocale('zh-Hans')).toBe('zh-CN')
        expect(matchDetectedLocale('ru-RU')).toBe('ru-RU')
        expect(matchDetectedLocale('ru')).toBe('ru-RU')
        expect(matchDetectedLocale('pt-BR')).toBe('pt-BR')
        expect(matchDetectedLocale('pt')).toBe('pt-BR')
        /* id-ID / vi-VN 启用后按自身语言协商 */
        expect(matchDetectedLocale('id-ID')).toBe('id-ID')
        expect(matchDetectedLocale('id')).toBe('id-ID')
        expect(matchDetectedLocale('vi-VN')).toBe('vi-VN')
        expect(matchDetectedLocale('vi')).toBe('vi-VN')
        expect(matchDetectedLocale('it-IT')).toBe('it-IT')
        expect(matchDetectedLocale('it')).toBe('it-IT')
        expect(matchDetectedLocale('nl-NL')).toBe('nl-NL')
        expect(matchDetectedLocale('nl')).toBe('nl-NL')
        expect(matchDetectedLocale('pl-PL')).toBe('pl-PL')
        expect(matchDetectedLocale('pl')).toBe('pl-PL')
        expect(matchDetectedLocale('th-TH')).toBe('th-TH')
        expect(matchDetectedLocale('th')).toBe('th-TH')
        expect(matchDetectedLocale('tr-TR')).toBe('tr-TR')
        expect(matchDetectedLocale('tr')).toBe('tr-TR')
        /* ja-JP 启用后按自身语言协商 */
        expect(matchDetectedLocale('ja-JP')).toBe('ja-JP')
        expect(matchDetectedLocale('ja')).toBe('ja-JP')
        /* ko-KR 启用后按自身语言协商 */
        expect(matchDetectedLocale('ko-KR')).toBe('ko-KR')
        expect(matchDetectedLocale('ko')).toBe('ko-KR')
        /* es-ES 启用后按自身语言协商 */
        expect(matchDetectedLocale('es-ES')).toBe('es-ES')
        expect(matchDetectedLocale('es')).toBe('es-ES')
        expect(matchDetectedLocale('de-DE')).toBe('de-DE')
        expect(matchDetectedLocale('de')).toBe('de-DE')
        expect(matchDetectedLocale('fr-FR')).toBe('fr-FR')
        expect(matchDetectedLocale('fr')).toBe('fr-FR')
        /* zh-TW 启用后，繁体（含 zh-Hant / 港澳别名）协商到 zh-TW */
        expect(matchDetectedLocale('zh-TW')).toBe('zh-TW')
        expect(matchDetectedLocale('zh-Hant')).toBe('zh-TW')
        expect(matchDetectedLocale('zh-HK')).toBe('zh-TW')
        expect(matchDetectedLocale('zh-MO')).toBe('zh-TW')
        expect(matchDetectedLocale('zh-hk')).toBe('zh-TW')
        expect(matchDetectedLocale('zh-Hant-HK')).toBe('zh-TW')
        expect(matchDetectedLocale('ZH-HANT')).toBe('zh-TW')
        expect(matchDetectedLocale('')).toBeUndefined()
    })

    it('only matches enabled locales and falls back for disabled ones', () => {
        expect(normalizeDetectedLocale('ja-JP')).toBe('ja-JP')
        expect(normalizeDetectedLocale('zh-Hant')).toBe('zh-TW')
        expect(normalizeDetectedLocale('zh-HK')).toBe('zh-TW')
        expect(normalizeDetectedLocale('zh-MO')).toBe('zh-TW')
        expect(normalizeDetectedLocale('ko-KR')).toBe('ko-KR')
        expect(normalizeDetectedLocale('es-ES')).toBe('es-ES')
        expect(normalizeDetectedLocale('pt-BR')).toBe('pt-BR')
        expect(normalizeDetectedLocale('ru-RU')).toBe('ru-RU')
        expect(normalizeDetectedLocale('id-ID')).toBe('id-ID')
        expect(normalizeDetectedLocale('vi-VN')).toBe('vi-VN')
        expect(normalizeDetectedLocale('it-IT')).toBe('it-IT')
        expect(normalizeDetectedLocale('nl-NL')).toBe('nl-NL')
        expect(normalizeDetectedLocale('pl-PL')).toBe('pl-PL')
        expect(normalizeDetectedLocale('th-TH')).toBe('th-TH')
        expect(normalizeDetectedLocale('tr-TR')).toBe('tr-TR')
        /* 已登记但停用的语言与短码别名都不命中，回退默认语言 */
        for (const code of DISABLED_LOCALE_CODES) {
            expect(matchDetectedLocale(code), code).toBeUndefined()
            expect(matchDetectedLocale(code.slice(0, 2)), code).toBeUndefined()
            expect(normalizeDetectedLocale(code), code).toBe(DEFAULT_LOCALE)
        }
        /* 未注册语言回退默认语言 */
        expect(normalizeDetectedLocale('xx-XX')).toBe(DEFAULT_LOCALE)
    })

    it('maps better-auth locales at the boundary', () => {
        expect(normalizeDetectedLocale('zh-Hans')).toBe('zh-CN')
        /* better-auth 的 zh-Hant 在认证边界落到已启用的 zh-TW */
        expect(normalizeDetectedLocale('zh-Hant')).toBe('zh-TW')
        expect(normalizeDetectedLocale('default')).toBe('zh-CN')
        expect(normalizeDetectedLocale('en')).toBe('en-US')
        expect(normalizeDetectedLocale('en-US')).toBe('en-US')
        expect(normalizeDetectedLocale('zh-cn')).toBe('zh-CN')
    })

    it('ignores inherited object properties when mapping aliases', () => {
        expect(matchDetectedLocale('toString')).toBeUndefined()
        expect(matchDetectedLocale('constructor')).toBeUndefined()
        expect(normalizeDetectedLocale('toString')).toBe(DEFAULT_LOCALE)
    })

    it('strips locale prefixes for route guards', () => {
        expect(stripLocalePrefix('/en-US/login')).toBe('/login')
        expect(stripLocalePrefix('/en-US')).toBe('/')
        expect(stripLocalePrefix('/zh-TW/login')).toBe('/login')
        expect(stripLocalePrefix('/zh-TW')).toBe('/')
        expect(stripLocalePrefix('/login')).toBe('/login')
        expect(stripLocalePrefix('/en-USfoo')).toBe('/en-USfoo')
        expect(stripLocalePrefix('/ja-JP/login')).toBe('/login')
        expect(stripLocalePrefix('/ja-JP')).toBe('/')
        expect(stripLocalePrefix('/ko-KR/login')).toBe('/login')
        expect(stripLocalePrefix('/ko-KR')).toBe('/')
        expect(stripLocalePrefix('/es-ES/login')).toBe('/login')
        expect(stripLocalePrefix('/es-ES')).toBe('/')
        expect(stripLocalePrefix('/de-DE/login')).toBe('/login')
        expect(stripLocalePrefix('/de-DE')).toBe('/')
        expect(stripLocalePrefix('/fr-FR/login')).toBe('/login')
        expect(stripLocalePrefix('/fr-FR')).toBe('/')
        expect(stripLocalePrefix('/ru-RU/login')).toBe('/login')
        expect(stripLocalePrefix('/ru-RU')).toBe('/')
        expect(stripLocalePrefix('/pt-BR/login')).toBe('/login')
        expect(stripLocalePrefix('/pt-BR')).toBe('/')
        expect(stripLocalePrefix('/id-ID/login')).toBe('/login')
        expect(stripLocalePrefix('/id-ID')).toBe('/')
        expect(stripLocalePrefix('/vi-VN/login')).toBe('/login')
        expect(stripLocalePrefix('/vi-VN')).toBe('/')
        expect(stripLocalePrefix('/it-IT/login')).toBe('/login')
        expect(stripLocalePrefix('/it-IT')).toBe('/')
        expect(stripLocalePrefix('/nl-NL/login')).toBe('/login')
        expect(stripLocalePrefix('/nl-NL')).toBe('/')
        expect(stripLocalePrefix('/pl-PL/login')).toBe('/login')
        expect(stripLocalePrefix('/pl-PL')).toBe('/')
        expect(stripLocalePrefix('/th-TH/login')).toBe('/login')
        expect(stripLocalePrefix('/th-TH')).toBe('/')
        expect(stripLocalePrefix('/tr-TR/login')).toBe('/login')
        expect(stripLocalePrefix('/tr-TR')).toBe('/')
        /* 停用语言不生成路由，路径前缀保持原样 */
        for (const code of DISABLED_LOCALE_CODES) {
            expect(stripLocalePrefix(`/${code}/login`), code).toBe(`/${code}/login`)
        }
    })
})
