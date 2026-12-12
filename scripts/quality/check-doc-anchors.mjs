import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, relative, resolve } from 'node:path'
import process from 'node:process'
import { normalizePageMapPath, parsePageMap } from '../../.vitepress/i18n-page-map.mjs'
import { extractHeadingSlugs, githubSlugify } from './doc-slug.mjs'

/**
 * 文档锚点校验（阶段 18 D67 / M3.2）。
 *
 * 背景：`ignoreDeadLinks: true` 让 `docs:build` 不会因为锚点失效而报错，
 * 而站点旧 slug 规则（数字开头补 `_`）与仓库内 GitHub 形式的引用不一致，
 * 30+ 交叉引用在站点上点不到。阶段 18 已把站点 slugify 对齐 GitHub；
 * 本脚本负责证明「仓库里的锚点都能在目标文件里找到对应标题」。
 *
 * 扫描范围：`docs/**\/*.md`、`AGENTS.md`、`README.md`、`README.en-US.md`、`CLAUDE.md`。
 * 支持：同文件 `(#x)`、跨文件 `y.md#x`（相对路径，含 `./` / `../`）。
 * 忽略：外部 URL、纯 anchor 但目标文件不在扫描范围内的引用（如 issue 链接）。
 *
 * 阶段 32 M1.2 追加：英文文档（`docs/en/**`、`README.en-US.md`）的文件级死链，
 * 以及 `.vitepress/config.ts` 里英文 nav / sidebar 条目的目标页面是否存在。
 */

export const SCAN_ROOTS = ['docs', 'AGENTS.md', 'README.md', 'README.en-US.md', 'CLAUDE.md']

/** 收集待扫描的 md 文件 */
export function collectMarkdownFiles(rootDir, entries = SCAN_ROOTS) {
    const files = []
    const walk = (absolute) => {
        if (!existsSync(absolute)) {
            return
        }
        const stat = statSync(absolute)
        if (stat.isDirectory()) {
            for (const child of readdirSync(absolute)) {
                if (child === 'node_modules' || child === '.vitepress' || child === 'public') {
                    continue
                }
                walk(resolve(absolute, child))
            }
            return
        }
        if (extname(absolute) === '.md') {
            files.push(absolute)
        }
    }
    for (const entry of entries) {
        walk(resolve(rootDir, entry))
    }
    return files
}

/**
 * 剥离行内代码片段（阶段 34 R1 复审 S3 / R2 复审 W2-2）。
 *
 * 「讨论链接语法」时会写成行内代码（如说明某段示例是死链），VitePress 不把它们当链接，
 * 门禁剥离后再取目标，避免规范 / 说明类文档被自己写的内容判红。
 *
 * 反引号按 CommonMark 配对：开启串与关闭串长度必须相同，长度不同的反引号串是内容，
 * 不能拿来配对——否则 ``a`b`` 会与相邻的 `[` 错配，把紧随其后的真实链接一起吞掉。
 */
export function stripInlineCode(line) {
    let result = ''
    let index = 0
    while (index < line.length) {
        if (line[index] !== '`') {
            result += line[index]
            index += 1
            continue
        }
        let runLength = 0
        while (line[index + runLength] === '`') {
            runLength += 1
        }
        const fence = '`'.repeat(runLength)
        let searchFrom = index + runLength
        let closeIndex = -1
        while (searchFrom < line.length) {
            const found = line.indexOf(fence, searchFrom)
            if (found === -1) {
                break
            }
            let after = found + runLength
            while (line[after] === '`') {
                after += 1
            }
            /* 关闭串必须正好是同样长度的反引号串，更长的串是内容的一部分 */
            if (after === found + runLength) {
                closeIndex = found
                break
            }
            searchFrom = after
        }
        if (closeIndex === -1) {
            result += fence
            index += runLength
            continue
        }
        index = closeIndex + runLength
    }
    return result
}

/** 从一行里取出所有 markdown 链接目标：`[text](target)` 与 `[text]: target` */
export function extractLinkTargets(line) {
    const targets = []
    const inline = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/gu
    const reference = /^\s*\[[^\]]+\]:\s*(\S+)/u
    let match
    while ((match = inline.exec(line)) !== null) {
        targets.push(match[1])
    }
    const ref = reference.exec(line)
    if (ref) {
        targets.push(ref[1])
    }
    return targets
}

/**
 * 逐行产出「正文行」，跳过围栏代码块（阶段 34 M1.4）。
 *
 * 文档里的示例代码常包含 `<a href="/download">`、`[x](./missing.md)` 这类链接，
 * 它们不是站点链接：VitePress 不校验代码块，门禁也不应把它们判成死链。
 * 行号保持原始行号（`[index, line]`），便于报告定位。
 *
 * 围栏判定覆盖常见形态（阶段 34 R1 复审 W1 / W2，R2 复审 W2-1）：
 * - 列表缩进（4+ 空格）与引用块（`> ```js`）里的围栏同样是代码块，判定前先剥掉引用标记与缩进；
 * - 反引号围栏的 info string 不得再含反引号（CommonMark），否则该行不是围栏，不能让它吞掉后续正文。
 *
 * 已知近似：本实现不建模容器作用域（列表项宽度、引用块结束位置），
 * 「孤立的 4 空格缩进围栏」在 markdown-it 里是单行缩进代码块、不会开启围栏。
 * 为避免这种场景把后续正文静默当成代码处理（门禁是唯一防线，静默失败最危险），
 * 文件末尾仍未闭合时回退为「全部行按正文校验」——宁可显式误报，也要求作者补上闭合围栏。
 *
 * @returns {[number, string][]}
 */
export function splitProseLines(content) {
    const lines = []
    let fenceChar = ''
    let fenceLength = 0
    content.split(/\r?\n/u).forEach((line, index) => {
        /* 引用块前缀与缩进都不影响「这一行是不是围栏」 */
        const normalized = line.replace(/^(?:\s*>)*\s*/u, '')
        if (fenceChar === '') {
            const opening = /^(`{3,}|~{3,})(.*)$/u.exec(normalized)
            const isValidFence = opening !== null && !(opening[1][0] === '`' && opening[2].includes('`'))
            if (opening && isValidFence) {
                fenceChar = opening[1][0]
                fenceLength = opening[1].length
                return
            }
            lines.push([index, line])
            return
        }
        const closing = /^(`{3,}|~{3,})\s*$/u.exec(normalized)
        if (closing && closing[1][0] === fenceChar && closing[1].length >= fenceLength) {
            fenceChar = ''
            fenceLength = 0
        }
    })
    if (fenceChar === '') {
        return lines
    }
    /* 未闭合围栏：把静默漏报转成显式误报（见上面的「已知近似」） */
    return content.split(/\r?\n/u).map((line, index) => [index, line])
}

/**
 * 校验单个文件里的锚点引用。
 *
 * @returns {{ file: string, line: number, target: string, reason: string }[]}
 */
export function checkFile(rootDir, file, cache) {
    const problems = []
    const content = readFileSync(file, 'utf8')
    const fallbackSlugsOf = (absolute) => {
        if (!cache.has(absolute)) {
            cache.set(absolute, extractHeadingSlugs(readFileSync(absolute, 'utf8')))
        }
        return cache.get(absolute)
    }

    splitProseLines(content).forEach(([index, line]) => {
        const prose = stripInlineCode(line)
        for (const target of [...extractLinkTargets(prose), ...extractHtmlLinkTargets(prose)]) {
            if (/^[a-z][a-z0-9+.-]*:/iu.test(target) || target.startsWith('//')) {
                continue
            }
            const [pathPart, rawAnchor] = target.split('#')
            if (!rawAnchor) {
                continue
            }
            const anchor = safeDecode(rawAnchor)
            /* 与文件级链接共用候选解析：cleanUrls 无扩展名、目录 index.md、站点 rewrites */
            const targetFiles = resolveAnchorTargets(rootDir, file, pathPart)
            const targetFile = targetFiles.find((candidate) => isFile(candidate))
            if (!targetFile) {
                /* 文件级死链由 checkFileLinks 负责（仅英文域阻断）；锚点只校验存在的目标 */
                continue
            }
            const slugs = fallbackSlugsOf(targetFile)
            const expected = githubSlugify(anchor)
            /* 引用还可能写成站点生成的完整 slug 或 GitHub 原文，两者同口径后应一致 */
            if (slugs.includes(anchor) || slugs.includes(expected)) {
                continue
            }
            problems.push({
                file: relative(rootDir, file),
                line: index + 1,
                target,
                reason: `目标文件没有匹配的标题（期望 slug: ${expected}）`,
            })
        }
    })

    return problems
}

export function checkAnchors(rootDir, entries = SCAN_ROOTS) {
    const files = collectMarkdownFiles(rootDir, entries)
    const cache = new Map()
    const problems = []
    for (const file of files) {
        problems.push(...checkFile(rootDir, file, cache))
    }
    return { files: files.length, problems }
}

/**
 * 解析 `.vitepress/config.ts` 的 `rewrites`，得到「路由 → 源文件」映射（阶段 32 M1.2）。
 *
 * 站点把 `README.md` 等根文件映射成干净路由，并把英文源目录 `docs/en/**` 映射到 `/en/**`；
 * 校验站点绝对链接时必须走同一套映射，否则 `/security`、`/en/` 会被误判为死链。
 *
 * @returns {{ source: string, route: string }[]}
 */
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
        /* 解析失败必须拦截：静默返回空映射会把 `/security`、`/en/**` 全判成死链（或漏检） */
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
 * @param {string} pathPart 去掉锚点 / 查询串后的站点绝对路径（如 `/en/deployment/`）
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

/** 锚点所在目标文件候选：相对路径按文件目录、站点绝对路径按 rewrites 解析 */
function resolveAnchorTargets(rootDir, file, pathPart) {
    if (!pathPart) {
        return [file]
    }
    return pathPart.startsWith('/')
        ? resolveRouteSources(rootDir, pathPart).map((source) => resolve(rootDir, source))
        : resolveLinkCandidates(dirname(file), pathPart)
}

/** 候选路径必须是真实文件：目录（如 `./dir#x`）不能当成命中 */
function isFile(candidate) {
    try {
        return statSync(candidate).isFile()
    } catch {
        return false
    }
}

/** 畸形百分号转义不应让门禁抛堆栈 */
function safeDecode(value) {
    try {
        return decodeURIComponent(value)
    } catch {
        return value
    }
}

/**
 * 目标文件是否真实存在（阶段 32 M1.2 / D168）。
 *
 * 站点开启 `cleanUrls`，且文档里同时存在 `./x.md`、`./x`、`./x/` 三种写法：
 * 带尾斜杠按目录取 `index.md`，不带尾斜杠按「原样 → 补 `.md`」解析。
 *
 * @param {string} base 链接所在的绝对目录
 * @param {string} pathPart 去掉锚点 / 查询串后的相对链接路径
 * @returns {string[]} 候选绝对路径
 */
export function resolveLinkCandidates(base, pathPart) {
    const decoded = safeDecode(pathPart)
    const target = resolve(base, decoded)
    /* 目录页必须写成 `./dir/`：站点不会把 `./dir` 当成 `./dir/`（阶段 34 R1 复审 W3） */
    if (decoded.endsWith('/')) {
        return [resolve(target, 'index.md')]
    }
    const candidates = [target]
    if (extname(target) === '') {
        candidates.push(`${target}.md`)
    }
    return candidates
}

/**
 * 从一行里取出 HTML 锚点链接的 href（README 的语言切换用 `<a href>` 而不是 markdown 链接）。
 *
 * @returns {string[]}
 */
export function extractHtmlLinkTargets(line) {
    const targets = []
    const pattern = /<a\s[^>]*href=["']([^"']+)["']/giu
    let match
    while ((match = pattern.exec(line)) !== null) {
        targets.push(match[1])
    }
    return targets
}

/**
 * 校验单个文件的相对 / 站点绝对链接是否存在（文件级死链）。
 *
 * 覆盖：markdown 内联 / 引用式链接、HTML `<a href>`。
 * 不覆盖：带空格的 `<path with space>` 写法、单引号 title、跨行链接（已知局限）。
 *
 * @returns {{ file: string, line: number, target: string, reason: string }[]}
 */
export function checkFileLinks(rootDir, file, rewrites = readRouteRewrites(rootDir)) {
    const problems = []
    splitProseLines(readFileSync(file, 'utf8')).forEach(([index, line]) => {
        const prose = stripInlineCode(line)
        const targets = [...extractLinkTargets(prose), ...extractHtmlLinkTargets(prose)]
        for (const target of targets) {
            if (/^[a-z][a-z0-9+.-]*:/iu.test(target) || target.startsWith('//') || target.startsWith('#')) {
                continue
            }
            const pathPart = target.split('#')[0]?.split('?')[0] ?? ''
            if (!pathPart) {
                continue
            }
            /* 站点绝对路径（`/docs/...`、`/en/...`）走 rewrite 映射，相对路径以当前文件所在目录为基准 */
            const candidates = pathPart.startsWith('/')
                ? resolveRouteSources(rootDir, pathPart, rewrites).map((source) => resolve(rootDir, source))
                : resolveLinkCandidates(dirname(file), pathPart)
            if (candidates.some((candidate) => isFile(candidate))) {
                continue
            }
            problems.push({
                file: relative(rootDir, file),
                line: index + 1,
                target,
                reason: '链接目标文件不存在',
            })
        }
    })
    return problems
}

/**
 * 文档链接门禁的扫描入口。
 *
 * 阶段 32 M1.2 只覆盖英文域（中文存量约有 60 处历史死链）；阶段 34 M1.1–M1.3 与 M1.4
 * 的批次 D 清理后，中文域一并纳入阻断，避免「清了又回流」。
 * `README.md` 与 `README.en-US.md` 同属站点源文件，一并校验。
 *
 * 阶段 34 M1.4b 起把 `AGENTS.md`、`CLAUDE.md` 一并纳入（R3 复审 W3-5）：两者都是站点页面，
 * 其「非页面目标」链接已按「外链 + 行内代码」口径改掉，纳入后不再有例外。
 * 锚点扫描本已覆盖这两份文件，此处补齐文件级链接。
 */
export const LINK_CHECK_ROOTS = ['docs', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'README.en-US.md']

/** Prefix of the English locale routes, see `.vitepress/config.ts` locales.en */
export const EN_LOCALE_PREFIX = '/en/'

/**
 * 校验 `.vitepress/config.ts` 里英文 locale 的 nav / sidebar 条目都指向已存在的英文页面
 * （阶段 32 M1.1 验收：英文侧栏无未翻译页面链接）。
 *
 * 配置是 TS，脚本不引入 TS 运行时，因此按文本提取 `/en/...` 形式的 `link` 字面量；
 * 只用于死链守卫，不参与配置生成。
 *
 * @returns {{ file: string, line: number, target: string, reason: string }[]}
 */
export function checkEnglishNavLinks(rootDir, configPath = '.vitepress/config.ts') {
    const configFile = resolve(rootDir, configPath)
    if (!existsSync(configFile)) {
        return []
    }
    const problems = []
    const lines = readFileSync(configFile, 'utf8').split(/\r?\n/u)
    const linkPattern = new RegExp(`link:\\s*['"](${EN_LOCALE_PREFIX}[^'"]*)['"]`, 'u')
    lines.forEach((line, index) => {
        const match = linkPattern.exec(line)
        if (!match?.[1]) {
            return
        }
        const target = match[1]
        const candidates = resolveRouteSources(rootDir, target).map((source) => resolve(rootDir, source))
        if (candidates.some((candidate) => isFile(candidate))) {
            return
        }
        problems.push({
            file: relative(rootDir, configFile),
            line: index + 1,
            target,
            reason: '英文导航 / 侧栏条目没有对应的英文页面',
        })
    })
    return problems
}

/**
 * 文档站中英按页映射门禁（阶段 34 M3.1 / D179）。
 *
 * `docs/en/translation.md` 的页面映射表是语言切换器的唯一事实源；映射目标
 * 若指向不存在的页面，切换器会在线上生成 404，而 `docs:build` 不会校验运行期 href。
 *
 * @param {string} rootDir
 * @param {string} translationPath
 * @returns {{ file: string, line: number, target: string, reason: string }[]}
 */
export function checkPageMapLinks(rootDir, translationPath = 'docs/en/translation.md') {
    const file = resolve(rootDir, translationPath)
    if (!existsSync(file)) {
        return [{ file: translationPath, line: 1, target: translationPath, reason: '页面映射源文件不存在' }]
    }
    const problems = []
    let entries
    try {
        entries = parsePageMap(readFileSync(file, 'utf8'))
    } catch (error) {
        return [{
            file: translationPath,
            line: 1,
            target: translationPath,
            reason: error instanceof Error ? error.message : String(error),
        }]
    }
    const sourceLines = readFileSync(file, 'utf8').split(/\r?\n/u)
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
        if (!entry.en.startsWith('/en/')) {
            problems.push({
                file: translationPath,
                line: lineOf(entry.en),
                target: entry.en,
                reason: '英文页必须位于 `/en/**`',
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
    const englishRoot = resolve(rootDir, 'docs/en')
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
                englishRoutes.push(prefix === '/en' ? '/en/' : `${prefix}/`)
                continue
            }
            englishRoutes.push(`${prefix}/${entry.replace(/\.md$/u, '')}`)
        }
    }
    if (existsSync(englishRoot)) {
        walk(englishRoot, '/en')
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

/** 英文文档链接门禁：文件级死链 + 英文导航 / 侧栏条目（阶段 32 M1.2） */
export function checkLinks(rootDir, entries = LINK_CHECK_ROOTS) {
    /* 缺失入口不能让链接门禁静默空转（例如 README.en-US.md 被误删后仍全绿） */
    for (const entry of entries) {
        if (!existsSync(resolve(rootDir, entry))) {
            throw new Error(`[docs:anchors] 链接门禁入口不存在：${entry}`)
        }
    }
    const files = collectMarkdownFiles(rootDir, entries)
    const rewrites = readRouteRewrites(rootDir)
    const problems = []
    for (const file of files) {
        problems.push(...checkFileLinks(rootDir, file, rewrites))
    }
    const navProblems = checkEnglishNavLinks(rootDir)
    const pageMapProblems = checkPageMapLinks(rootDir)
    return { files: files.length, problems: [...problems, ...navProblems, ...pageMapProblems] }
}

function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const { files, problems } = checkAnchors(rootDir)
    const links = checkLinks(rootDir)
    const failures = [...problems, ...links.problems]

    if (failures.length > 0) {
        console.error(`[docs:anchors] ${failures.length} 个文档链接失效（锚点扫描 ${files} 个文件，链接扫描 ${links.files} 个文件）：`)
        for (const problem of failures) {
            console.error(`  - ${problem.file}:${problem.line} → ${problem.target}：${problem.reason}`)
        }
        process.exit(1)
    }

    console.log(`[docs:anchors] 锚点与文档链接校验通过（锚点扫描 ${files} 个文件，链接扫描 ${links.files} 个文件）`)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main()
}
