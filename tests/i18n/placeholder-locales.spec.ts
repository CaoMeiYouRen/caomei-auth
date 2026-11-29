import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadLocaleRegistry } from '../../scripts/i18n/lib/locale-data.mjs'

/**
 * 未启用语言的占位骨架门禁（阶段 20 D76 / M2.2）。
 *
 * 目的不是校验翻译质量，而是防止两类漂移：
 * 1. 占位文件里混入「看起来像已翻译」的内容（未带 `TODO: ` 前缀）；
 * 2. 占位语言被误启用（Registry 必须保持 `enabled=false`）。
 */

const ROOT = resolve(__dirname, '../..')
const LOCALES_DIR = resolve(ROOT, 'i18n/locales')
const DEFAULT_LOCALE = 'zh-CN'
const PLACEHOLDER_LOCALES = ['es-ES', 'fr-FR', 'de-DE', 'ru-RU', 'pt-BR']
const PLACEHOLDER_PREFIX = 'TODO: '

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

describe('未启用语言占位骨架', () => {
    it.each(PLACEHOLDER_LOCALES)('%s 的模块与默认语言一致', (locale) => {
        expect(listModules(locale)).toEqual(listModules(DEFAULT_LOCALE))
    })

    it.each(PLACEHOLDER_LOCALES)('%s 的键集合与默认语言同构', (locale) => {
        for (const moduleName of listModules(DEFAULT_LOCALE)) {
            const expected = Object.keys(readModule(DEFAULT_LOCALE, moduleName)).sort()
            const actual = Object.keys(readModule(locale, moduleName)).sort()
            expect(actual, `${locale}/${moduleName}.json 键不一致`).toEqual(expected)
        }
    })

    it.each(PLACEHOLDER_LOCALES)('%s 的每个值都标注了未翻译', (locale) => {
        for (const moduleName of listModules(locale)) {
            const messages = readModule(locale, moduleName)
            const untagged = Object.entries(messages)
                .filter(([, value]) => !value.startsWith(PLACEHOLDER_PREFIX))
                .map(([key]) => key)
            expect(untagged, `${locale}/${moduleName}.json 存在未标注占位的值`).toEqual([])
        }
    })

    it('占位语言在 Registry 中保持未启用', async () => {
        const registry = await loadLocaleRegistry() as unknown as {
            LOCALE_REGISTRY: { code: string, enabled?: boolean, readiness?: string }[]
        }
        for (const locale of PLACEHOLDER_LOCALES) {
            const definition = registry.LOCALE_REGISTRY.find((item) => item.code === locale)
            expect(definition, `${locale} 未在 Registry 登记`).toBeTruthy()
            expect(definition!.enabled, `${locale} 不应被启用`).not.toBe(true)
        }
    })
})
