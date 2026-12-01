import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import process from 'node:process'

/**
 * GitHub Actions 供应链钉定守卫（阶段 23 M5）。
 *
 * 背景：持有写权限的 job 一旦引用可变 tag（`actions/checkout@v7`），上游改写该 tag
 * 就等于把 `contents: write` / `issues: write` 能力交给对方。本守卫要求：**只要一个
 * workflow 授予了任何写权限，文件内所有远程 `uses:` 必须钉 40 位 commit SHA，并保留
 * `# vX[.Y[.Z]]` 形式的版本注释**，便于 Dependabot 出升级 PR 与人工核对。
 *
 * 口径（fail closed）：
 * - 权限判定按文件粒度：文件内任意 `permissions:` 段出现 `write` / `write-all` 即视为写权限；
 * - **完全没有 `permissions:` 声明也算写权限**——此时真实授权取决于仓库默认设置，不能假设只读；
 * - 解析前剥离 YAML 行注释，`permissions: write-all  # 注释` 不能绕过；
 * - `uses: ./...` 的本地可复用 workflow 不受约束（被调用的 workflow 自身按同一规则检查）；
 * - 版本注释只要求存在（离线无法校验 tag 与 SHA 的对应关系），由 Dependabot 的 `github-actions` 生态升级。
 */

/** 40 位 commit SHA */
export const SHA_PATTERN = /^[0-9a-f]{40}$/u

/** 版本注释：`# v1` / `# v1.2.3` / `# 1.2.3` */
export const VERSION_COMMENT_PATTERN = /#\s*v?\d+(?:\.\d+)*\s*$/u

/**
 * 剥离 YAML 行注释（保留引号内内容；本仓库工作流不使用含 `#` 的引号值）。
 *
 * @param {string} line
 * @returns {string}
 */
function stripComment(line) {
    const index = line.search(/\s#/u)
    if (index === -1) {
        return line
    }
    return line.slice(0, index)
}

/**
 * 收集 `uses:` 引用（含动作与本地 workflow）。
 *
 * @param {string} content
 */
export function collectUses(content) {
    const entries = []
    const lines = content.split('\n')
    for (const [index, rawLine] of lines.entries()) {
        const line = stripComment(rawLine)
        const match = line.match(/^\s*(?:-\s+)?uses:\s*(["']?)([^\s"'#]+)\1(.*)$/u)
        if (!match) {
            continue
        }
        const spec = match[2]
        const rest = rawLine.slice(rawLine.indexOf(spec) + spec.length)
        const [action, ref] = spec.includes('@') ? spec.split('@') : [spec, '']
        entries.push({
            line: index + 1,
            spec,
            action,
            ref,
            local: spec.startsWith('./'),
            pinned: SHA_PATTERN.test(ref),
            hasVersionComment: VERSION_COMMENT_PATTERN.test(rest),
        })
    }
    return entries
}

/**
 * 判断一个权限值是否代表写权限。
 *
 * @param {string} value
 */
function isWriteValue(value) {
    const normalized = value.trim().replace(/^["']|["']$/gu, '')
    return normalized === 'write' || normalized === 'write-all'
}

/**
 * 解析所有 `permissions:` 声明（块形式、`write-all`、行内映射），返回是否为写权限。
 *
 * @param {string} content
 * @returns {{ declared: boolean, write: boolean }}
 */
export function inspectPermissions(content) {
    const lines = content.split('\n').map((line) => stripComment(line))
    let declared = false
    let write = false
    for (const [index, line] of lines.entries()) {
        const match = line.match(/^(\s*)permissions:\s*(.*)$/u)
        if (!match) {
            continue
        }
        declared = true
        const indent = match[1].length
        const rest = match[2].trim()
        if (rest) {
            if (rest.startsWith('{')) {
                /* 行内映射：permissions: { contents: write } */
                for (const part of rest.replace(/[{}]/gu, '').split(',')) {
                    if (isWriteValue(part.split(':').slice(1).join(':') ?? '')) {
                        write = true
                    }
                }
            } else if (isWriteValue(rest)) {
                write = true
            }
            continue
        }
        /* 块形式：读取缩进更深的后续行 */
        for (let next = index + 1; next < lines.length; next += 1) {
            const child = lines[next]
            if (!child.trim()) {
                continue
            }
            const childIndent = child.length - child.trimStart().length
            if (childIndent <= indent) {
                break
            }
            const childMatch = child.match(/^\s*[a-z-]+:\s*(.+)$/u)
            if (childMatch && isWriteValue(childMatch[1])) {
                write = true
            }
        }
    }
    return { declared, write }
}

/**
 * 判断 workflow 是否授予写权限（文件粒度，fail closed：未声明也算）。
 *
 * @param {string} content
 * @returns {boolean}
 */
export function hasWritePermission(content) {
    const { declared, write } = inspectPermissions(content)
    if (!declared) {
        return true
    }
    return write
}

/**
 * 校验单个 workflow 文件。
 *
 * @param {{ path: string, content: string }} file
 * @returns {string[]} 失败原因；空数组表示通过
 */
export function evaluateActionsPinning({ path, content }) {
    const errors = []
    const { declared } = inspectPermissions(content)
    if (!hasWritePermission(content)) {
        return errors
    }
    if (!declared) {
        errors.push(`${path} 未声明 permissions；默认权限取决于仓库设置，不能假设只读——请显式声明权限`)
    }
    for (const entry of collectUses(content)) {
        if (entry.local) {
            continue
        }
        if (!entry.pinned) {
            errors.push(`${path}:${entry.line} 授予写权限的 workflow 引用了可变引用 ${entry.spec}；必须钉 40 位 commit SHA`)
            continue
        }
        if (!entry.hasVersionComment) {
            errors.push(`${path}:${entry.line} 已钉 SHA 但缺少版本注释（如 \`# v7\`），升级时无法核对对应版本`)
        }
    }
    return errors
}

/**
 * @param {string} rootDir
 * @returns {string[]} 失败原因
 */
export function checkWorkflowDirectory(rootDir) {
    const dir = resolve(rootDir, '.github/workflows')
    const names = readdirSync(dir).filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'))
    const errors = []
    let pinnedFiles = 0
    for (const name of names) {
        const path = relative(rootDir, join(dir, name))
        const content = readFileSync(join(dir, name), 'utf8')
        if (hasWritePermission(content)) {
            pinnedFiles += 1
        }
        errors.push(...evaluateActionsPinning({ path, content }))
    }
    if (names.length > 0 && pinnedFiles === 0) {
        errors.push('.github/workflows 中没有任何授予写权限的 workflow；守卫失去约束目标，请检查权限声明是否被误删')
    }
    return errors
}

function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const errors = checkWorkflowDirectory(rootDir)
    if (errors.length > 0) {
        console.error('[actions-pinning] 门禁未通过：')
        for (const error of errors) {
            console.error(`  - ${error}`)
        }
        process.exit(1)
    }
    console.log('[actions-pinning] 所有授予写权限的 workflow 均已钉 SHA 并保留版本注释')
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main()
}
