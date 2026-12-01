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
 * - 一个 job 的可匹配名是 job 的**显示名**：写了 `name:` 就用 `name`（GitHub 上报的 check 名），
 *   没写才回落到 job id。把 id 也当成合法名会放过 `check-success=<job id>`——Mergify 永远等不到它；
 * - 只接受 **PR 触发的 workflow**（`pull_request` / `pull_request_target`）：`Release` 这类
 *   只在 schedule / dispatch 跑的 job 不会在 PR 上产生 check，拿它当门禁等于没有门禁；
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
 * 判断 workflow 是否在 PR 上触发（`on: pull_request` / `pull_request_target`）。
 *
 * 只认顶层 `on:` 段：行内写法（`on: [push, pull_request]`、`on: pull_request`）与块写法
 * （`on:` 后缩进的键）都覆盖；`push` / `schedule` / `workflow_dispatch` 不算。
 *
 * @param {string} content
 * @returns {boolean}
 */
export function hasPullRequestTrigger(content) {
    const lines = content.split('\n').map((line) => stripComment(line))
    let inOn = false

    for (const line of lines) {
        if (!inOn) {
            const match = line.match(/^on:\s*(.*)$/u)
            if (!match) {
                continue
            }
            const rest = match[1].trim()
            if (rest) {
                return /pull_request/u.test(rest)
            }
            inOn = true
            continue
        }
        if (!line.trim()) {
            continue
        }
        const indent = line.length - line.trimStart().length
        if (indent === 0) {
            break
        }
        if (/^\s*(?:-\s*)?["']?pull_request(?:_target)?["']?:?/u.test(line)) {
            return true
        }
    }
    return false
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
    const nonPullRequest = new Map()
    for (const workflow of workflows) {
        const isPullRequest = hasPullRequestTrigger(workflow.content)
        for (const job of collectWorkflowJobs(workflow.content)) {
            if (isPullRequest) {
                /* 只收显示名：写了 name 的 job 不会以 id 形式出现在 PR 的 check 列表里 */
                available.set(job.name, workflow.path)
            } else {
                nonPullRequest.set(job.name, workflow.path)
            }
        }
    }
    if (available.size === 0) {
        errors.push('.github/workflows 没有解析到任何 PR 触发的 job；无法校验 mergify 的 check 名，请检查 job 声明与 `on:` 触发条件是否被改写')
        return errors
    }

    const known = [...available.keys()].sort()
    for (const check of checks) {
        if (available.has(check.name)) {
            continue
        }
        const hint = nonPullRequest.has(check.name)
            ? `（该名字只出现在非 PR 触发的 workflow：${nonPullRequest.get(check.name)}，PR 上不会产生这个 check）`
            : ''
        errors.push(`.github/mergify.yml:${check.line} 引用的 check 名「${check.name}」不是任何 PR workflow job 的显示名${hint}；可用值：${known.join('、')}`)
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
