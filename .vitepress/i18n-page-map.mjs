/**
 * 文档站中英按页映射（阶段 34 M3.1 / D179）。
 *
 * 映射的唯一事实源是 `docs/i18n/translation.md` 的 `## 7. Page map` 表格：
 * - 表格由 `parsePageMap` 解析，配置在构建期把结果注入 `themeConfig.pageMap`；
 * - 语言切换器据此跳到「当前页的对应语言页」；
 * - 没有映射的页面回退到目标语言首页，不猜测路径（避免 `/en-US/docs/...` 死链）。
 *
 * 本模块保持纯函数、不依赖 `node:fs`，浏览器主题代码与 Node 构建脚本共用。
 */

export const PAGE_MAP_START = '<!-- i18n-page-map:start -->'
export const PAGE_MAP_END = '<!-- i18n-page-map:end -->'

/** 站点首页（语言根） */
export const ZH_HOME = '/'
export const EN_HOME = '/en-US/'

/**
 * @typedef {{ zh: string, en: string }} PageMapEntry
 */

/**
 * 把站点路径归一化为比较用的键：去首尾空白、去重复尾斜杠（根路径保留 `/`）。
 *
 * @param {string} value
 * @returns {string}
 */
export function normalizePageMapPath(value) {
    const trimmed = String(value).trim()
    if (!trimmed.startsWith('/')) {
        throw new Error(`页面映射路径必须以 / 开头：${value}`)
    }
    const withoutTrailing = trimmed.replace(/\/+$/u, '')
    return withoutTrailing || '/'
}

function extractBacktickedPath(cell) {
    const match = /`([^`]+)`/u.exec(cell)
    return match?.[1]?.trim() ?? ''
}

/**
 * 解析 `translation.md` 的页面映射表；表格缺失或为空时抛错，避免切换器静默退化为只回首页。
 *
 * @param {string} markdown
 * @returns {PageMapEntry[]}
 */
export function parsePageMap(markdown) {
    const content = String(markdown)
    const start = content.indexOf(PAGE_MAP_START)
    const end = content.indexOf(PAGE_MAP_END)
    if (start === -1 || end === -1 || end <= start) {
        throw new Error('翻译文档缺少 i18n-page-map 标记，无法解析页面映射')
    }

    const section = content.slice(start + PAGE_MAP_START.length, end)
    /** @type {PageMapEntry[]} */
    const entries = []
    const seenZh = new Set()
    const seenEn = new Set()
    for (const line of section.split(/\r?\n/u)) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('|')) {
            continue
        }
        /* GFM 表格允许省略行尾管道；先剥掉首尾管道再按中间管道切分 */
        const cells = trimmed.replace(/^\|/u, '').replace(/\|$/u, '').split('|')
        if (cells.length < 2) {
            continue
        }
        const zh = extractBacktickedPath(cells[0])
        const en = extractBacktickedPath(cells[1])
        if (!zh || !en) {
            /* 表头与分隔行没有反引号路径，跳过 */
            continue
        }
        /* 保留表里的原始写法（目录页带尾斜杠），查表时再用 normalizePageMapPath 归一 */
        const entry = { zh: zh.trim(), en: en.trim() }
        const zhKey = normalizePageMapPath(entry.zh)
        const enKey = normalizePageMapPath(entry.en)
        if (seenZh.has(zhKey)) {
            throw new Error(`页面映射存在重复的中文页：${entry.zh}`)
        }
        if (seenEn.has(enKey)) {
            throw new Error(`页面映射存在重复的英文页：${entry.en}`)
        }
        seenZh.add(zhKey)
        seenEn.add(enKey)
        entries.push(entry)
    }

    if (entries.length === 0) {
        throw new Error('翻译文档的页面映射表为空')
    }
    return entries
}

/**
 * 由 VitePress 的 `page.relativePath`（含 `.md`，已应用 rewrites）推导站点路径。
 *
 * `docs/deployment/docker.md` → `/docs/deployment/docker`
 * `docs/deployment/index.md` → `/docs/deployment/`
 * `en-US/index.md` → `/en-US/`
 * `index.md` → `/`
 *
 * @param {string} relativePath
 * @returns {string}
 */
export function routeFromRelativePath(relativePath) {
    const segments = String(relativePath).replace(/\.md$/u, '').split('/').filter(Boolean)
    let isIndex = false
    if (segments.at(-1) === 'index') {
        segments.pop()
        isIndex = true
    }
    if (segments.length === 0) {
        return ZH_HOME
    }
    return `/${segments.join('/')}${isIndex ? '/' : ''}`
}

function findEntry(entries, predicate) {
    const normalized = normalizePageMapPath(predicate.path)
    return entries.find((entry) => {
        const value = predicate.locale === 'zh' ? entry.zh : entry.en
        return normalizePageMapPath(value) === normalized
    })
}

/**
 * 当前路径 → 目标语言路径；无映射时回退目标语言首页。
 *
 * 已处于目标语言（例如从英文页切到英文）时保持当前页。
 *
 * @param {string} currentPath
 * @param {'zh' | 'en'} targetLocale
 * @param {PageMapEntry[]} entries
 * @returns {string}
 */
export function resolveLocalizedPath(currentPath, targetLocale, entries) {
    const own = findEntry(entries, { path: currentPath, locale: targetLocale })
    if (own) {
        return targetLocale === 'zh' ? own.zh : own.en
    }
    const counterpart = findEntry(entries, { path: currentPath, locale: targetLocale === 'zh' ? 'en' : 'zh' })
    if (counterpart) {
        return targetLocale === 'zh' ? counterpart.zh : counterpart.en
    }
    return targetLocale === 'zh' ? ZH_HOME : EN_HOME
}
