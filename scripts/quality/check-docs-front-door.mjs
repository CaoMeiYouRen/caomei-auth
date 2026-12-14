import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import process from 'node:process'

/**
 * 文档前门门禁（阶段 37 M4.2）。
 *
 * 覆盖 [文档规范](../../docs/standards/documentation.md) §5 / §6 中可机检的前门合同：
 * 1. README 中英 ≤200 行、快速开始在前 80 行内、H2 不含技术栈 / 详细功能列表 / 开发命令；
 * 2. `docs/index.md` ≤80 行、含部署 / 应用接入 / 登录配置 / 选型参考四个任务入口、不列内部目录；
 * 3. `docs/usage/getting-started.md` ≤160 行、首个代码块 ≤25 行；
 * 4. root 导航为 5 项 + GitHub，「项目」下拉为 7 项维护者入口。
 *
 * 默认 warning-only（发现问题只报告、exit 0）；`--strict` 时发现问题 exit 1。
 * 语义类要求（例如「标题与首段明确是应用接入」）不在此机检，由 Review Gate 人工判断。
 */

export const FRONT_DOOR_LIMITS = {
    readme: 200,
    features: 12,
    home: 80,
    gettingStarted: 160,
    quickStartLine: 80,
    firstCodeBlock: 25,
}

const README_FILES = ['README.md', 'README.en-US.md']
const FORBIDDEN_README_SECTIONS = ['技术栈', 'tech stack', '功能列表', 'feature list', '开发命令', 'development commands']
const FORBIDDEN_HOME_TARGET = /^\.{1,2}\/(?:plan|standards|design|archive)(?:\/|$)|^(?:plan|standards|design|archive)\/|^\/docs\/(?:plan|standards|design|archive)(?:\/|$)|^https:\/\/github\.com\/[^/]+\/[^/]+\/(?:blob|tree)\/[^/]+\/docs\/(?:plan|standards|design|archive)(?:\/|$)/u
const HOME_ENTRIES = [
    { key: 'deployment', pattern: /(?:^|\/)deployment\//u, label: '部署' },
    { key: 'getting-started', pattern: /getting-started/u, label: '应用接入' },
    { key: 'login-config', pattern: /login-config/u, label: '登录配置' },
    { key: 'comparison', pattern: /comparison/u, label: '选型参考' },
]
const ROOT_NAV_LABELS = ['使用文档', '部署指南', '登录配置', '开发', '项目', 'GitHub']
const ROOT_NAV_FORBIDDEN = ['首页', '更多', '项目计划', '开发设计']
const PROJECT_LINKS = [
    '/docs/plan/todo',
    '/docs/plan/roadmap',
    '/docs/standards/development',
    '/docs/design/governance/',
    '/docs/archive/completed-work',
    '/contributing',
    '/security',
]

/** 去掉 Markdown 围栏代码块，返回行数组（保留行号） */
export function stripFencedBlocks(text) {
    const lines = text.split(/\r?\n/u)
    const kept = []
    let fence = null
    for (const line of lines) {
        const match = /^\s*(```|~~~)/u.exec(line)
        if (match) {
            if (fence === null) {
                fence = match[1]
                kept.push('')
                continue
            }
            if (match[1] === fence) {
                fence = null
                kept.push('')
                continue
            }
        }
        kept.push(fence === null ? line : '')
    }
    return kept
}

/** 去掉行内代码片段，避免把「讨论链接语法」的行内示例当成真实链接 */
export function stripInlineCode(text) {
    return text.replace(/`[^`]*`/gu, '')
}

/** 统计 Markdown 行数（与 `wc -l` 对齐，忽略末尾空行） */
export function countLines(text) {
    const lines = text.split(/\r?\n/u)
    if (lines.at(-1) === '') {
        lines.pop()
    }
    return lines.length
}

/** 提取 H2 标题（不含围栏代码块），保留行号 */
export function extractH2Headings(text) {
    const lines = stripFencedBlocks(text)
    const headings = []
    for (const [index, line] of lines.entries()) {
        const match = /^##\s+(.+)$/u.exec(line)
        if (match) {
            headings.push({ text: match[1].trim(), line: index + 1 })
        }
    }
    return headings
}

/** 去掉标题前的 emoji / 符号，便于与禁用章节名比较 */
export function normalizeHeadingText(text) {
    return text.replace(/^[^\p{L}\p{N}]+/u, '').trim()
}

/** 第一个围栏代码块的内容行数；没有代码块返回 null */
export function firstFencedBlockLines(text) {
    const lines = text.split(/\r?\n/u)
    let fence = null
    let count = 0
    for (const line of lines) {
        const match = /^\s*(```|~~~)/u.exec(line)
        if (match) {
            if (fence === null) {
                fence = match[1]
                count = 0
                continue
            }
            if (match[1] === fence) {
                return count
            }
        }
        if (fence !== null) {
            count += 1
        }
    }
    return fence === null ? null : count
}

/** 提取 Markdown 链接目标（不含代码块与行内代码） */
export function extractLinkTargets(text) {
    const stripped = stripInlineCode(stripFencedBlocks(text).join('\n'))
    const targets = []
    const pattern = /\]\(\s*<?([^)\s>]+)>?[^)]*\)/gu
    let match = pattern.exec(stripped)
    while (match) {
        targets.push(match[1])
        match = pattern.exec(stripped)
    }
    return targets
}

/** 截取 `nav: [` 起的平衡括号区间（跳过字符串字面量） */
export function extractNavBlock(source) {
    const start = source.indexOf('nav: [')
    if (start === -1) {
        return null
    }
    const open = source.indexOf('[', start)
    let depth = 0
    let quote = null
    for (let index = open; index < source.length; index += 1) {
        const char = source[index]
        if (quote) {
            if (char === '\\') {
                index += 1
                continue
            }
            if (char === quote) {
                quote = null
            }
            continue
        }
        if (char === '\'' || char === '"' || char === '`') {
            quote = char
            continue
        }
        if (char === '[') {
            depth += 1
            continue
        }
        if (char === ']') {
            depth -= 1
            if (depth === 0) {
                return source.slice(open, index + 1)
            }
        }
    }
    return null
}

/** 统计某个 H2 下的一级列表项数量（用于「特性亮点 ≤12 条」） */
export function countListItemsAfterHeading(text, headingLine) {
    const lines = stripFencedBlocks(text)
    let count = 0
    for (let index = headingLine; index < lines.length; index += 1) {
        if (/^##\s+/u.test(lines[index])) {
            break
        }
        if (/^\s*(?:[-*+]|\d+\.)\s+/u.test(lines[index])) {
            count += 1
        }
    }
    return count
}

/** 读取相对路径文件；不存在返回 null */
function readIfExists(rootDir, relativePath) {
    const absolute = resolve(rootDir, relativePath)
    return existsSync(absolute) ? readFileSync(absolute, 'utf8') : null
}

/**
 * 检查前门合同。
 * @returns {{ issues: Array<{ code: string, file: string, message: string }>, checked: number }}
 */
export function checkDocsFrontDoor(rootDir) {
    const issues = []
    const add = (code, file, message) => issues.push({ code, file, message })

    for (const file of README_FILES) {
        const text = readIfExists(rootDir, file)
        if (text === null) {
            add('readme-missing', file, '文件不存在')
            continue
        }
        const lines = countLines(text)
        if (lines > FRONT_DOOR_LIMITS.readme) {
            add('readme-length', file, `行数 ${lines} 超过 ${FRONT_DOOR_LIMITS.readme}`)
        }
        const headings = extractH2Headings(text)
        for (const heading of headings) {
            const normalized = normalizeHeadingText(heading.text).toLowerCase()
            if (FORBIDDEN_README_SECTIONS.some((keyword) => normalized.includes(keyword))) {
                add('readme-forbidden-section', file, `第 ${heading.line} 行含禁止章节「${normalizeHeadingText(heading.text)}」`)
            }
        }
        const features = headings.find((heading) => /^(?:特性|features)/iu.test(normalizeHeadingText(heading.text)))
        if (features) {
            const count = countListItemsAfterHeading(text, features.line)
            if (count > FRONT_DOOR_LIMITS.features) {
                add('readme-features-count', file, `特性亮点 ${count} 条，超过 ${FRONT_DOOR_LIMITS.features}`)
            }
        }
        const quickStart = headings.find((heading) => heading.text.includes('快速开始') || /^Quick start$/iu.test(normalizeHeadingText(heading.text)))
        if (!quickStart) {
            add('readme-quick-start', file, '缺少「快速开始 / Quick start」H2')
        } else if (quickStart.line > FRONT_DOOR_LIMITS.quickStartLine) {
            add('readme-quick-start-late', file, `快速开始位于第 ${quickStart.line} 行，超过前 ${FRONT_DOOR_LIMITS.quickStartLine} 行`)
        }
    }

    const home = readIfExists(rootDir, 'docs/index.md')
    if (home === null) {
        add('home-missing', 'docs/index.md', '文件不存在')
    } else {
        const lines = countLines(home)
        if (lines > FRONT_DOOR_LIMITS.home) {
            add('home-length', 'docs/index.md', `行数 ${lines} 超过 ${FRONT_DOOR_LIMITS.home}`)
        }
        const targets = extractLinkTargets(home)
        for (const entry of HOME_ENTRIES) {
            if (!targets.some((target) => entry.pattern.test(target))) {
                add('home-entry-missing', 'docs/index.md', `缺少任务入口：${entry.label}`)
            }
        }
        for (const target of targets) {
            if (FORBIDDEN_HOME_TARGET.test(target)) {
                add('home-forbidden-link', 'docs/index.md', `不应直链维护者目录：${target}`)
            }
        }
    }

    const gettingStarted = readIfExists(rootDir, 'docs/usage/getting-started.md')
    if (gettingStarted === null) {
        add('getting-started-missing', 'docs/usage/getting-started.md', '文件不存在')
    } else {
        const lines = countLines(gettingStarted)
        if (lines > FRONT_DOOR_LIMITS.gettingStarted) {
            add('getting-started-length', 'docs/usage/getting-started.md', `行数 ${lines} 超过 ${FRONT_DOOR_LIMITS.gettingStarted}`)
        }
        const blockLines = firstFencedBlockLines(gettingStarted)
        if (blockLines === null) {
            add('getting-started-code-block', 'docs/usage/getting-started.md', '缺少代码块')
        } else if (blockLines > FRONT_DOOR_LIMITS.firstCodeBlock) {
            add('getting-started-code-block', 'docs/usage/getting-started.md', `首个代码块 ${blockLines} 行，超过 ${FRONT_DOOR_LIMITS.firstCodeBlock}`)
        }
    }

    const config = readIfExists(rootDir, '.vitepress/config.ts')
    if (config === null) {
        add('nav-missing', '.vitepress/config.ts', '文件不存在')
    } else {
        const nav = extractNavBlock(config)
        if (!nav) {
            add('nav-parse', '.vitepress/config.ts', '无法解析 root 导航块')
        } else {
            for (const label of ROOT_NAV_LABELS) {
                if (!nav.includes(`text: '${label}'`)) {
                    add('nav-label-missing', '.vitepress/config.ts', `导航缺少「${label}」`)
                }
            }
            for (const label of ROOT_NAV_FORBIDDEN) {
                if (nav.includes(`text: '${label}'`)) {
                    add('nav-label-forbidden', '.vitepress/config.ts', `导航不应包含「${label}」`)
                }
            }
            const projectStart = nav.indexOf('text: \'项目\'')
            const projectBlock = projectStart === -1 ? '' : nav.slice(projectStart)
            for (const link of PROJECT_LINKS) {
                if (!projectBlock.includes(`link: '${link}'`)) {
                    add('nav-project-link-missing', '.vitepress/config.ts', `「项目」下拉缺少 ${link}`)
                }
            }
        }
    }

    return { issues, checked: README_FILES.length + 3 }
}

/** CLI：默认 warning-only，`--strict` 时发现问题 exit 1 */
export function main(argv = process.argv.slice(2), rootDir = process.cwd()) {
    const strict = argv.includes('--strict')
    const { issues, checked } = checkDocsFrontDoor(rootDir)
    for (const issue of issues) {
        console.warn(`[docs:front-door] warning ${issue.file}: ${issue.message}（${issue.code}）`)
    }
    if (issues.length === 0) {
        console.log(`[docs:front-door] 通过（检查 ${checked} 个目标，${strict ? 'strict' : 'warning-only'}）`)
        return 0
    }
    console.log(`[docs:front-door] ${issues.length} 项提示（检查 ${checked} 个目标，${strict ? 'strict' : 'warning-only'}）`)
    return strict ? 1 : 0
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url
if (isMain) {
    process.exitCode = main()
}
