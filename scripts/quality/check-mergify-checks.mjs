import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import process from 'node:process'

/**
 * Mergify 必备 check 名守卫（阶段 24 M6.1 / 阶段 23 M2 复盘）。
 *
 * 背景：`pull_request_rules` 里的 `check-success=<name>` 是**字符串**，不是对 job 的引用。
 * 一旦 workflow 的 job `name` 被改名（例如 `test` → `unit-test`，或显示名从 `Test` 改成
 * `Test (node 24)`），Mergify 会认为该 check 永远不存在，规则静默变成「不满足」而不是报错；
 * 2026-11-30 的事故里视觉任务红着也能进合并队列，正是同类 fail-open。
 *
 * 口径（fail closed）：
 * - 只校验 `check-success` / `check-failure` / `check-neutral` 这类**具体 check 名**；
 *   `check-success~=<regex>` 是正则条件，不是具体名，跳过（由评审保证其不与 job 名脱节）；
 * - 一个 job 的可匹配名是「job id 或 job `name`」，与 GitHub 展示的 check 名一致；
 * - 规则里没有任何 `check-success` 条件同样失败——自动合并失去门禁，比名字写错更危险；
 * - `mergify.yml` 缺失视为失败，避免配置文件被误删后守卫静默通过。
 */

/** 允许出现在 check 条件里的键 */
export const CHECK_KEY_PATTERN = /^check-(?:success|failure|neutral)$/u

/**
 * 剥离 YAML 行注释（本仓库工作流与 mergify 配置不使用含 `#` 的引号值）。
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
 * 去掉行首尾的引号。
 *
 * @param {string} value
 * @returns {string}
 */
function unquote(value) {
    return value.trim().replace(/^["']|["']$/gu, '').trim()
}

/**
 * 解析一个 workflow 文件的 job id 与显示名。
 *
 * @param {string} content
 * @returns {{ id: string, name: string }[]}
 */
export function collectWorkflowJobs(content) {
    const lines = content.split('\n').map((line) => stripComment(line))
    const jobs = []
    let inJobs = false
    let current = null

    for (const line of lines) {
        if (!inJobs) {
            if (/^jobs:\s*$/u.test(line)) {
                inJobs = true
            }
            continue
        }
        if (!line.trim()) {
            continue
        }
        const indent = line.length - line.trimStart().length
        if (indent === 0) {
            /* 回到顶层键，jobs 段结束 */
            break
        }
        if (indent === 2) {
            const match = line.match(/^ {2}([\w-]+):\s*$/u)
            if (match) {
                current = { id: match[1], name: match[1] }
                jobs.push(current)
            }
            continue
        }
        if (current && indent === 4) {
            const match = line.match(/^ {4}name:\s*(.+)$/u)
            if (match) {
                current.name = unquote(match[1])
            }
        }
    }
    return jobs
}

/**
 * 解析 mergify 配置里的具体 check 名条件。
 *
 * 支持 `- check-success=Test`、`- check-success: Test` 与 `- check-success: [A, B]`；
 * `~=` 正则条件与未知键不收集。
 *
 * @param {string} content
 * @returns {{ line: number, key: string, name: string }[]}
 */
export function collectRequiredChecks(content) {
    const lines = content.split('\n').map((line) => stripComment(line))
    const checks = []
    for (const [index, line] of lines.entries()) {
        const match = line.match(/^\s*-\s*([\w-]+)\s*([=:])\s*(.+)$/u)
        if (!match) {
            continue
        }
        const [, key, separator, rawValue] = match
        if (!CHECK_KEY_PATTERN.test(key)) {
            continue
        }
        const value = separator === ':' ? rawValue.trim().replace(/^\[|\]$/gu, '') : rawValue.trim()
        for (const item of value.split(',')) {
            const name = unquote(item)
            if (name) {
                checks.push({ line: index + 1, key, name })
            }
        }
    }
    return checks
}

/**
 * 校验 mergify 必备 check 名与 workflow job 名一一对应。
 *
 * @param {{ mergify: string, workflows: { path: string, content: string }[] }} input
 * @returns {string[]} 失败原因；空数组表示通过
 */
export function evaluateMergifyChecks({ mergify, workflows }) {
    const errors = []
    const checks = collectRequiredChecks(mergify)
    if (checks.length === 0) {
        errors.push('.github/mergify.yml 没有任何具体 check 条件；自动合并失去门禁（正则条件不算，必须补 check-success=<job name>）')
        return errors
    }

    const available = new Map()
    for (const workflow of workflows) {
        for (const job of collectWorkflowJobs(workflow.content)) {
            available.set(job.name, workflow.path)
            available.set(job.id, workflow.path)
        }
    }
    if (available.size === 0) {
        errors.push('.github/workflows 没有解析到任何 job；无法校验 mergify 的 check 名，请检查 job 声明是否被改写')
        return errors
    }

    const known = [...available.keys()].sort()
    for (const check of checks) {
        if (!available.has(check.name)) {
            errors.push(`.github/mergify.yml:${check.line} 引用的 check 名「${check.name}」不是任何 workflow job 的 id 或 name；可用值：${known.join('、')}`)
        }
    }
    return errors
}

/**
 * 读取仓库内的 mergify 配置与全部 workflow 并校验。
 *
 * @param {string} rootDir
 * @returns {string[]} 失败原因
 */
export function checkMergifyConfig(rootDir) {
    const mergifyPath = resolve(rootDir, '.github/mergify.yml')
    if (!existsSync(mergifyPath)) {
        return ['未找到 .github/mergify.yml；自动合并规则缺失时无法校验 check 名，请确认这是有意删除']
    }

    const workflowDir = resolve(rootDir, '.github/workflows')
    const names = readdirSync(workflowDir).filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'))
    const workflows = names.map((name) => ({
        path: relative(rootDir, join(workflowDir, name)),
        content: readFileSync(join(workflowDir, name), 'utf8'),
    }))

    return evaluateMergifyChecks({ mergify: readFileSync(mergifyPath, 'utf8'), workflows })
}

function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const errors = checkMergifyConfig(rootDir)
    if (errors.length > 0) {
        console.error('[mergify-checks] 门禁未通过：')
        for (const error of errors) {
            console.error(`  - ${error}`)
        }
        process.exit(1)
    }
    console.log('[mergify-checks] mergify 必备 check 名与 workflow job 名一致')
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main()
}
