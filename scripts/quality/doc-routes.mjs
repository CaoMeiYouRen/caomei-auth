import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, resolve } from 'node:path'

/**
 * 文档站路由 → 源文件解析（阶段 32 D168 / 阶段 34 M3.1）。
 *
 * 从 `check-doc-anchors.mjs` 拆出，供链接门禁与页面映射门禁共用，避免两份 rewrites 解析漂移。
 */

/** 畸形百分号转义不应让门禁抛堆栈 */
function safeDecode(value) {
    try {
        return decodeURIComponent(value)
    } catch {
        return value
    }
}

/** 从 `.vitepress/config.ts` 读取 rewrites（source → route） */
export function readRouteRewrites(rootDir, configPath = '.vitepress/config.ts') {
    const configFile = resolve(rootDir, configPath)
    if (!existsSync(configFile)) {
        return []
    }
    const content = readFileSync(configFile, 'utf8')
    if (!content.includes('rewrites')) {
        return []
    }
    const block = /rewrites:\s*\{([\s\S]*?)\n\s*\}/u.exec(content)?.[1]
    if (block === undefined) {
        /* 解析失败必须拦截：静默返回空映射会把 `/security`、`/en-US/**` 全判成死链（或漏检） */
        throw new Error('[docs:anchors] 无法解析 .vitepress/config.ts 的 rewrites 块，请检查配置写法')
    }
    /* 注释里可能出现带引号的示例，先剥离再解析 */
    const withoutComments = block
        .replace(/\/\*[\s\S]*?\*\//gu, '')
        .replace(/^\s*\/\/.*$/gmu, '')
    const entries = []
    const pairPattern = /['"]([^'"]+)['"]\s*:\s*['"]([^'"]+)['"]/gu
    for (const match of withoutComments.matchAll(pairPattern)) {
        entries.push({ source: match[1], route: match[2] })
    }
    if (entries.length === 0) {
        throw new Error('[docs:anchors] rewrites 块中没有解析到任何映射，请检查配置写法')
    }
    return entries
}

/** 把 `:name` / `:name*` 形式的 rewrite 模式套到具体路由上，返回参数表或 `null` */
function matchRoutePattern(route, pattern) {
    const names = []
    const regexSource = pattern.split(/(:[a-zA-Z]+\*?)/u).map((part) => {
        if (part.startsWith(':')) {
            names.push(part.slice(1).replace(/\*$/u, ''))
            return part.endsWith('*') ? '(.*)' : '([^/]+)'
        }
        return part.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
    }).join('')
    const match = new RegExp(`^${regexSource}$`, 'u').exec(route)
    if (!match) {
        return null
    }
    return names.map((name, index) => [name, match[index + 1] ?? ''])
}

/**
 * 站点绝对链接是否落到真实源文件：考虑 cleanUrls、目录取 `index.md` 与 `rewrites`。
 *
 * @param {string} rootDir
 * @param {string} pathPart 去掉锚点 / 查询串后的站点绝对路径（如 `/en-US/deployment/`）
 * @param {{ source: string, route: string }[]} [rewrites]
 * @returns {string[]} 源文件相对路径候选
 */
export function resolveRouteSources(rootDir, pathPart, rewrites = readRouteRewrites(rootDir)) {
    const cleaned = safeDecode(pathPart.split('#')[0]?.split('?')[0] ?? '')
    let route = cleaned.replace(/^\//u, '')
    if (route === '' || route.endsWith('/')) {
        route += 'index.md'
    } else if (extname(route) === '') {
        route += '.md'
    }
    const sources = new Set([route])
    /* 目录页必须写成 `/dir/`：站点不会把 `/dir` 当成 `/dir/`（阶段 34 R1 复审 W3） */
    for (const entry of rewrites) {
        const params = matchRoutePattern(route, entry.route)
        if (!params) {
            continue
        }
        const valueOf = (token) => params.find(([name]) => token === `:${name}` || token === `:${name}*`)?.[1]
        sources.add(entry.source.replace(/(:[a-zA-Z]+\*?)/gu, (token) => valueOf(token) ?? token))
    }
    return [...sources]
}

/** 候选路径必须是真实文件：目录（如 `./dir#x`）不能当成命中 */
export function isFile(candidate) {
    try {
        return statSync(candidate).isFile()
    } catch {
        return false
    }
}
