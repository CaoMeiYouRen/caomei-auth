import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALE_CODES, LOCALE_REGISTRY, ENABLED_LOCALE_CODES, DEFAULT_LOCALE } from '@/i18n/config/locale-registry'
import { LOCALE_MESSAGE_MODULES, getLocaleMessageFilePaths } from '@/i18n/config/locale-modules'
import { INDEXABLE_LOCALE_CODES, isIndexableLocale } from '@/utils/shared/seo'

/**
 * 语言就绪度门禁（阶段 36 M3.1；阶段 38 M1.1 扩到 17 码，M2–M4 启用 id-ID / vi-VN / tr-TR；阶段 40 M1–M4 启用 it-IT / nl-NL / pl-PL / th-TH）。
 *
 * 覆盖「启用面」而不是单语言内容质量：17 语全部启用，只有 zh-CN / en-US 可索引、
 * 邮件表与 Registry 对齐、启用语言每语 18 模块 1810 键无 TODO / 无中文残留、占位符与默认语言同构。
 * 内容质量仍由各批次 Review Gate 与母语审校负责；停用语言占位骨架由 placeholder-locales.spec.ts 校验。
 */

type Messages = Record<string, unknown>

const CJK_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u
const PLACEHOLDER = /\{[^{}]+\}/gu
const SKIP_CJK_LOCALES = new Set(['zh-CN', 'zh-TW', 'ja-JP', 'ko-KR'])

function flatten(value: unknown, prefix = '', out: [string, string][] = []): [string, string][] {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        out.push([prefix, String(value)])
        return out
    }
    for (const [key, child] of Object.entries(value as Messages)) {
        flatten(child, prefix ? `${prefix}.${key}` : key, out)
    }
    return out
}

function readModule(locale: string, moduleName: string): [string, string][] {
    const file = join(import.meta.dirname, '..', '..', 'i18n', 'locales', locale, `${moduleName}.json`)
    return flatten(JSON.parse(readFileSync(file, 'utf8')))
}

function placeholders(value: string): string {
    return [...value.matchAll(PLACEHOLDER)].map((match) => match[0]).sort().join(' ')
}

const baseModules = new Map(LOCALE_MESSAGE_MODULES.map((moduleName) => [moduleName, readModule(DEFAULT_LOCALE, moduleName)]))

describe('语言就绪度（17 码 / 17 语启用）', () => {
    it('17 个目标语言全部启用', () => {
        expect(LOCALE_CODES).toHaveLength(17)
        expect(ENABLED_LOCALE_CODES).toHaveLength(17)
        expect(LOCALE_REGISTRY.filter((locale) => !locale.enabled).map((locale) => locale.code))
            .toEqual([])
        for (const locale of LOCALE_REGISTRY) {
            expect(locale.files, `${locale.code} 文件清单`).toEqual(getLocaleMessageFilePaths(locale.code))
            if (!locale.enabled) {
                expect(locale.readiness, locale.code).toBe('draft')
                expect(locale.switchable, locale.code).toBe(false)
                expect(locale.indexable, locale.code).toBe(false)
            }
        }
    })

    it('启用语言与切换器顺序一致（Registry 顺序）', () => {
        expect(ENABLED_LOCALE_CODES).toEqual([
            'zh-CN',
            'en-US',
            'zh-TW',
            'ja-JP',
            'ko-KR',
            'es-ES',
            'fr-FR',
            'de-DE',
            'ru-RU',
            'pt-BR',
            'id-ID',
            'it-IT',
            'nl-NL',
            'pl-PL',
            'th-TH',
            'tr-TR',
            'vi-VN',
        ])
    })

    it('只有 zh-CN / en-US 可索引，其余启用语言为 ui-ready 且不索引', () => {
        expect(INDEXABLE_LOCALE_CODES).toEqual(['zh-CN', 'en-US'])
        for (const locale of LOCALE_REGISTRY) {
            expect(isIndexableLocale(locale.code)).toBe(['zh-CN', 'en-US'].includes(locale.code))
            if (locale.enabled && !['zh-CN', 'en-US'].includes(locale.code)) {
                expect(locale.readiness, locale.code).toBe('ui-ready')
            }
        }
    })

    it('启用语言每语 18 模块 / 1810 键，无 TODO 与中文残留', () => {
        for (const locale of ENABLED_LOCALE_CODES) {
            let total = 0
            for (const moduleName of LOCALE_MESSAGE_MODULES) {
                const entries = readModule(locale, moduleName)
                total += entries.length
                const todo = entries.filter(([, value]) => /^\s*(?:TODO|FIXME|TBD)\b/u.test(value))
                expect(todo, `${locale}/${moduleName} 仍有 TODO`).toEqual([])
                if (SKIP_CJK_LOCALES.has(locale)) {
                    continue
                }
                const cjk = entries.filter(([, value]) => CJK_PATTERN.test(value))
                expect(cjk, `${locale}/${moduleName} 含中文`).toEqual([])
            }
            expect(total, `${locale} 键数`).toBe(1810)
        }
    })

    it('占位符与默认语言同构', () => {
        for (const locale of ENABLED_LOCALE_CODES) {
            if (locale === DEFAULT_LOCALE) {
                continue
            }
            for (const moduleName of LOCALE_MESSAGE_MODULES) {
                const base = new Map(baseModules.get(moduleName))
                const target = new Map(readModule(locale, moduleName))
                expect([...target.keys()].sort(), `${locale}/${moduleName} 键集合`).toEqual([...base.keys()].sort())
                for (const [key, value] of base) {
                    expect(placeholders(target.get(key) ?? ''), `${locale}/${moduleName}.${key} 占位符`).toBe(placeholders(value))
                }
            }
        }
    })

    it('回退链以自身开头，其余项指向已启用语言', () => {
        const enabled = new Set(ENABLED_LOCALE_CODES)
        for (const locale of LOCALE_REGISTRY) {
            expect(locale.fallbackChain[0], `${locale.code} 回退链首项`).toBe(locale.code)
            for (const fallback of locale.fallbackChain.slice(1)) {
                expect(enabled.has(fallback), `${locale.code} 回退到未启用语言 ${fallback}`).toBe(true)
            }
        }
    })
})
