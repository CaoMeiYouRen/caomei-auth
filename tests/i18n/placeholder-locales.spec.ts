import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadLocaleRegistry } from '../../scripts/i18n/lib/locale-data.mjs'
import { LOCALE_REGISTRY } from '@/i18n/config/locale-registry'

/**
 * 未启用语言的分批翻译门禁（阶段 20 D76 / 阶段 36）。
 *
 * 目的不是校验翻译质量，而是防止四类漂移：
 * 1. 同一模块里混入「部分占位、部分译文」，导致启用前的状态不可判定；
 * 2. 已翻译模块仍含中文原文；
 * 3. 整份照抄英文原文却去掉 `TODO:` 前缀，被误判为已翻译；
 * 4. 翻译未全部完成时语言被误启用（Registry 必须保持 `enabled=false`）。
 *
 * 阶段 36 按「语言 × 6 模块」分批交付：模块级要么整份 `TODO: ` 占位、要么整份译文，
 * 语言级 18 模块清零后才在 M1.3 / M2.3 启用。列表从 Registry 派生，新增语言不会漏检。
 */

const ROOT = resolve(__dirname, '../..')
const LOCALES_DIR = resolve(ROOT, 'i18n/locales')
const DEFAULT_LOCALE = 'zh-CN'
const PARTIAL_LOCALES = LOCALE_REGISTRY.filter((locale) => !locale.enabled).map((locale) => locale.code)
const PLACEHOLDER_PREFIX = 'TODO: '
const CJK_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u
/** 已翻译模块中，长文案与 en-US 完全相同的比例上限；整份照抄英文时接近 100% */
const MAX_ENGLISH_IDENTICAL_RATIO = 0.15

function listModules(locale: string): string[] {
    return readdirSync(resolve(LOCALES_DIR, locale))
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -'.json'.length))
        .sort()
}

function flatten(value: unknown, prefix = ''): Record<string, string> {
    const entries: Record<string, string> = {}
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        entries[prefix] = String(value)
        return entries
    }
    for (const [key, child] of Object.entries(value)) {
        Object.assign(entries, flatten(child, prefix ? `${prefix}.${key}` : key))
    }
    return entries
}

function readModule(locale: string, moduleName: string): Record<string, string> {
    return flatten(JSON.parse(readFileSync(resolve(LOCALES_DIR, locale, `${moduleName}.json`), 'utf8')) as unknown)
}

describe('未启用语言的分批翻译状态', () => {
    it.each(PARTIAL_LOCALES)('%s 的模块与默认语言一致', (locale) => {
        expect(listModules(locale)).toEqual(listModules(DEFAULT_LOCALE))
    })

    it.each(PARTIAL_LOCALES)('%s 的键集合与默认语言同构', (locale) => {
        for (const moduleName of listModules(DEFAULT_LOCALE)) {
            const expected = Object.keys(readModule(DEFAULT_LOCALE, moduleName)).sort()
            const actual = Object.keys(readModule(locale, moduleName)).sort()
            expect(actual, `${locale}/${moduleName}.json 键不一致`).toEqual(expected)
        }
    })

    it.each(PARTIAL_LOCALES)('%s 的每个模块要么全占位、要么全翻译', (locale) => {
        for (const moduleName of listModules(locale)) {
            const messages = readModule(locale, moduleName)
            const entries = Object.entries(messages)
            if (entries.length === 0) {
                continue
            }
            const placeholderCount = entries.filter(([, value]) => value.startsWith(PLACEHOLDER_PREFIX)).length
            expect(
                placeholderCount === 0 || placeholderCount === entries.length,
                `${locale}/${moduleName}.json 同时存在占位与译文（${placeholderCount}/${entries.length}）`,
            ).toBe(true)

            /* 占位值去掉前缀后也必须是英文原文，不能借占位夹带中文 */
            const cjkKeys = entries
                .filter(([, value]) => CJK_PATTERN.test(value.slice(PLACEHOLDER_PREFIX.length)))
                .map(([key]) => key)
            expect(cjkKeys, `${locale}/${moduleName}.json 含中文`).toEqual([])

            if (placeholderCount > 0) {
                continue
            }

            /* 整份模块去掉 TODO 前缀但照抄英文时，长文案与 en-US 几乎完全一致；用比例兜住 */
            const english = readModule('en-US', moduleName)
            const longEntries = entries.filter(([, value]) => value.length >= 20)
            if (longEntries.length > 0) {
                const identical = longEntries.filter(([key, value]) => english[key] === value).length
                expect(
                    identical / longEntries.length,
                    `${locale}/${moduleName}.json 有 ${identical}/${longEntries.length} 条长文案仍与英文原文相同`,
                ).toBeLessThan(MAX_ENGLISH_IDENTICAL_RATIO)
            }
        }
    })

    it('未完成语言在 Registry 中保持未启用', async () => {
        const registry = await loadLocaleRegistry() as unknown as {
            LOCALE_REGISTRY: { code: string, enabled?: boolean, readiness?: string }[]
        }
        for (const locale of PARTIAL_LOCALES) {
            const definition = registry.LOCALE_REGISTRY.find((item) => item.code === locale)
            expect(definition, `${locale} 未在 Registry 登记`).toBeTruthy()
            expect(definition!.enabled, `${locale} 不应被启用`).not.toBe(true)
        }
    })

    it('未启用语言清单与 Registry 保持同步', () => {
        /* 阶段 38 M1.1 起 7 个新语以停用占位登记；M2–M4 启用 id-ID / vi-VN / tr-TR，阶段 40 M1–M4 启用 it-IT / nl-NL / pl-PL / th-TH 后 17 码全部启用 */
        const disabled = LOCALE_REGISTRY.filter((locale) => !locale.enabled).map((locale) => locale.code)
        expect(PARTIAL_LOCALES).toEqual(disabled)
        expect(disabled).toEqual([])
    })
})
