import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
    PAGE_MAP_END,
    PAGE_MAP_START,
    normalizePageMapPath,
    parsePageMap,
    resolveLocalizedPath,
    routeFromRelativePath,
} from '../../../.vitepress/i18n-page-map.mjs'
import { resolveRouteSources } from '../../../scripts/quality/check-doc-anchors.mjs'

/**
 * 阶段 34 M3.1：文档站按页语言映射。
 *
 * 关键不变量：
 * - 映射表是唯一事实源，切换器只按表跳转，不猜测 `/en-US/docs/...`；
 * - 无映射时回退目标语言首页；
 * - 每个英文页都有映射，避免新页面静默走回退。
 */

const ROOT = resolve(__dirname, '../../..')
const TRANSLATION_FILE = resolve(ROOT, 'docs/i18n/translation.md')

function fixture(rows: string[]): string {
    return [
        '# Translation guide',
        '',
        PAGE_MAP_START,
        '| Chinese page (zh-CN) | English page (en) |',
        '| :--- | :--- |',
        ...rows,
        PAGE_MAP_END,
        '',
    ].join('\n')
}

function listEnglishPages(directory = resolve(ROOT, 'docs/i18n/en-US'), prefix = '/en-US'): string[] {
    const routes: string[] = []
    for (const entry of readdirSync(directory)) {
        const absolute = join(directory, entry)
        if (statSync(absolute).isDirectory()) {
            routes.push(...listEnglishPages(absolute, `${prefix}/${entry}`))
            continue
        }
        if (!entry.endsWith('.md') || entry === 'translation.md') {
            continue
        }
        if (entry === 'index.md') {
            routes.push(prefix === '/en' ? '/en-US/' : `${prefix}/`)
            continue
        }
        routes.push(`${prefix}/${entry.replace(/\.md$/u, '')}`)
    }
    return routes.sort()
}

describe('.vitepress/i18n-page-map', () => {
    it('解析映射表并忽略表头 / 分隔行', () => {
        const entries = parsePageMap(fixture([
            '| `/` | `/en-US/` |',
            '| `/docs/usage/` | `/en-US/usage/` |',
        ]))

        expect(entries).toEqual([
            { zh: '/', en: '/en-US/' },
            { zh: '/docs/usage/', en: '/en-US/usage/' },
        ])
    })

    it('允许省略行尾管道', () => {
        expect(parsePageMap(fixture([
            '| `/` | `/en-US/`',
            '| `/docs/usage/` | `/en-US/usage/`',
        ]))).toEqual([
            { zh: '/', en: '/en-US/' },
            { zh: '/docs/usage/', en: '/en-US/usage/' },
        ])
    })

    it('缺少标记、空表或重复目标时抛错', () => {
        expect(() => parsePageMap('# no markers')).toThrow('i18n-page-map')
        expect(() => parsePageMap(fixture([]))).toThrow('页面映射表为空')
        expect(() => parsePageMap(fixture([
            '| `/docs/usage/` | `/en-US/usage/` |',
            '| `/docs/usage/` | `/en-US/deployment/` |',
        ]))).toThrow('重复的中文页')
        expect(() => parsePageMap(fixture([
            '| `/docs/usage/` | `/en-US/usage/` |',
            '| `/docs/deployment/` | `/en-US/usage/` |',
        ]))).toThrow('重复的英文页')
    })

    it('把 relativePath 归一为站点路径', () => {
        expect(routeFromRelativePath('index.md')).toBe('/')
        expect(routeFromRelativePath('docs/deployment/index.md')).toBe('/docs/deployment/')
        expect(routeFromRelativePath('docs/deployment/docker.md')).toBe('/docs/deployment/docker')
        expect(routeFromRelativePath('en-US/index.md')).toBe('/en-US/')
        expect(routeFromRelativePath('en-US/deployment/docker.md')).toBe('/en-US/deployment/docker')
    })

    it('按映射跳转，无映射回退语言首页', () => {
        const entries = parsePageMap(fixture([
            '| `/` | `/en-US/` |',
            '| `/docs/deployment/` | `/en-US/deployment/` |',
        ]))

        expect(resolveLocalizedPath('/docs/deployment/', 'en', entries)).toBe('/en-US/deployment/')
        expect(resolveLocalizedPath('/en-US/deployment/', 'zh', entries)).toBe('/docs/deployment/')
        expect(resolveLocalizedPath('/docs/deployment', 'en', entries)).toBe('/en-US/deployment/')
        expect(resolveLocalizedPath('/docs/plan/todo', 'en', entries)).toBe('/en-US/')
        expect(resolveLocalizedPath('/en-US/usage/faq', 'zh', entries)).toBe('/')
        expect(resolveLocalizedPath('/', 'en', entries)).toBe('/en-US/')
        expect(resolveLocalizedPath('/en-US/', 'zh', entries)).toBe('/')
        /* 已处于目标语言时保持当前页，不因「找不到反向映射」回首页 */
        expect(resolveLocalizedPath('/docs/deployment/', 'zh', entries)).toBe('/docs/deployment/')
        expect(resolveLocalizedPath('/en-US/deployment/', 'en', entries)).toBe('/en-US/deployment/')
    })

    it('归一化路径只去掉尾斜杠', () => {
        expect(normalizePageMapPath('/docs/usage/')).toBe('/docs/usage')
        expect(normalizePageMapPath('/')).toBe('/')
        expect(() => normalizePageMapPath('docs/usage')).toThrow('必须以 / 开头')
    })

    it('真实翻译文档：每个英文页都有映射，且映射目标都存在', () => {
        const entries = parsePageMap(readFileSync(TRANSLATION_FILE, 'utf8'))
        const mapped = new Set(entries.map((entry) => normalizePageMapPath(entry.en)))
        const missing = listEnglishPages().filter((route) => !mapped.has(normalizePageMapPath(route)))
        expect(missing, '英文页缺少页面映射').toEqual([])

        for (const entry of entries) {
            for (const target of [entry.zh, entry.en]) {
                const candidates = resolveRouteSources(ROOT, target).map((source) => resolve(ROOT, source))
                expect(
                    candidates.some((candidate) => {
                        try {
                            return statSync(candidate).isFile()
                        } catch {
                            return false
                        }
                    }),
                    `页面映射目标不存在：${target}`,
                ).toBe(true)
            }
        }
    })
})
