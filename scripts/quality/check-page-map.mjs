import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { normalizePageMapPath, parsePageMap } from '../../.vitepress/i18n-page-map.mjs'
import { isFile, resolveRouteSources } from './doc-routes.mjs'

/**
 * 文档站中英按页映射门禁（阶段 34 M3.1 / D179）。
 *
 * `docs/i18n/translation.md` 的页面映射表是语言切换器的唯一事实源；映射目标
 * 若指向不存在的页面，切换器会在线上生成 404，而 `docs:build` 不会校验运行期 href。
 *
 * @param {string} rootDir
 * @param {string} translationPath
 * @returns {{ file: string, line: number, target: string, reason: string }[]}
 */
export function checkPageMapLinks(rootDir, translationPath = 'docs/i18n/translation.md') {
    const file = resolve(rootDir, translationPath)
    if (!existsSync(file)) {
        return [{ file: translationPath, line: 1, target: translationPath, reason: '页面映射源文件不存在' }]
    }
    const content = readFileSync(file, 'utf8')
    const problems = []
    let entries
    try {
        entries = parsePageMap(content)
    } catch (error) {
        return [{
            file: translationPath,
            line: 1,
            target: translationPath,
            reason: error instanceof Error ? error.message : String(error),
        }]
    }
    const sourceLines = content.split(/\r?\n/u)
    const lineOf = (target) => {
        const index = sourceLines.findIndex((line) => line.includes(`\`${target}\``))
        return index === -1 ? 1 : index + 1
    }
    const mappedEnglish = new Set()
    for (const entry of entries) {
        if (entry.zh !== '/' && !entry.zh.startsWith('/docs/')) {
            problems.push({
                file: translationPath,
                line: lineOf(entry.zh),
                target: entry.zh,
                reason: '中文源必须位于 `/` 或 `/docs/**`',
            })
        }
        if (!entry.en.startsWith('/en-US/')) {
            problems.push({
                file: translationPath,
                line: lineOf(entry.en),
                target: entry.en,
                reason: '英文页必须位于 `/en-US/**`',
            })
        }
        if (normalizePageMapPath(entry.zh) === normalizePageMapPath(entry.en)) {
            problems.push({
                file: translationPath,
                line: lineOf(entry.en),
                target: entry.en,
                reason: '中英文页面不能是同一条路径',
            })
        }
        for (const target of [entry.zh, entry.en]) {
            if (/\/index$/u.test(target)) {
                problems.push({
                    file: translationPath,
                    line: lineOf(target),
                    target,
                    reason: '目录页必须写成带尾斜杠的路径',
                })
            }
            const candidates = resolveRouteSources(rootDir, target).map((source) => resolve(rootDir, source))
            if (candidates.some((candidate) => isFile(candidate))) {
                continue
            }
            problems.push({
                file: translationPath,
                line: lineOf(target),
                target,
                reason: '页面映射目标没有对应文档',
            })
        }
        mappedEnglish.add(normalizePageMapPath(entry.en))
    }

    /* 英文页集合必须全部有映射：新增英文页却忘了登记时，切换器会静默回退语言首页 */
    const englishRoot = resolve(rootDir, 'docs/i18n/en-US')
    const englishRoutes = []
    const walk = (directory, prefix) => {
        for (const entry of readdirSync(directory)) {
            const absolute = resolve(directory, entry)
            if (statSync(absolute).isDirectory()) {
                walk(absolute, `${prefix}/${entry}`)
                continue
            }
            if (!entry.endsWith('.md') || entry === 'translation.md') {
                continue
            }
            if (entry === 'index.md') {
                englishRoutes.push(prefix === '/en-US' ? '/en-US/' : `${prefix}/`)
                continue
            }
            englishRoutes.push(`${prefix}/${entry.replace(/\.md$/u, '')}`)
        }
    }
    if (existsSync(englishRoot)) {
        walk(englishRoot, '/en-US')
    }
    for (const route of englishRoutes) {
        if (!mappedEnglish.has(normalizePageMapPath(route))) {
            problems.push({
                file: translationPath,
                line: 1,
                target: route,
                reason: '英文页缺少页面映射',
            })
        }
    }

    return problems
}
