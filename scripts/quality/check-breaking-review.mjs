#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/**
 * 破坏性提交机检（阶段 21 M3.1，口径见 docs/standards/git.md §3.2）。
 *
 * 两种破坏性写法都要覆盖：
 * - `BREAKING CHANGE:` footer：本仓 changelog parser 认这种；
 * - 头部 `!`：parser 不识别，只给出「改用 footer」的 warning。
 *
 * 默认 warning 模式（始终 exit 0），供 `.husky/commit-msg` 运行一个发布周期；
 * 需要阻断时传 `--strict`（exit 1），供后续收紧或 CI 使用。
 */

export const BREAKING_REVIEW_PATTERN = /^Breaking-Review: (\S+) (\d{4}-\d{2}-\d{2}) (approved|approved-with-migration)$/u

const HEADER_PATTERN = /^(?<type>[a-z]+)(?:\([^)]*\))?(?<bang>!)?:/u
const BREAKING_FOOTER_PATTERN = /^BREAKING[ -]CHANGE:/u

const HINT_AMEND = '提示：amend / rebase / squash 改写后必须重新确认并更新记录。'

/** 记录日期必须是真实日历日：拒绝 2026-02-30 这类格式正确但不存在的时间 */
export function isValidIsoDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) {
        return false
    }
    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(Date.UTC(year, month - 1, day))
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

/**
 * @typedef {{ code: string, message: string }} BreakingReviewProblem
 * @typedef {{ breaking: boolean, headerBang: boolean, hasFooter: boolean, recordCount: number, problems: BreakingReviewProblem[] }} BreakingReviewResult
 */

/**
 * @param {string} message 完整提交消息
 * @returns {BreakingReviewResult}
 */
export function inspectBreakingReview(message) {
    const normalized = message.replaceAll('\r\n', '\n')
    const lines = normalized.split('\n')
    const header = lines[0] ?? ''
    const headerMatch = HEADER_PATTERN.exec(header)
    const headerBang = Boolean(headerMatch?.groups?.bang)
    const footerIndexes = lines.flatMap((line, index) => (BREAKING_FOOTER_PATTERN.test(line) ? [index] : []))
    const footerIndex = footerIndexes[0] ?? -1
    const hasFooter = footerIndex >= 0
    const breaking = headerBang || hasFooter

    /** @type {BreakingReviewProblem[]} */
    const problems = []
    if (!breaking) {
        return { breaking, headerBang, hasFooter, recordCount: 0, problems }
    }

    const recordLines = []
    for (const [index, line] of lines.entries()) {
        if (!line.startsWith('Breaking-Review:')) {
            continue
        }
        /* 允许行尾空白，避免编辑器尾随空格被误判为格式错误 */
        const trimmed = line.trimEnd()
        const match = BREAKING_REVIEW_PATTERN.exec(trimmed)
        recordLines.push({
            index,
            line: trimmed,
            valid: Boolean(match),
            dateValid: match ? isValidIsoDate(match[2]) : false,
        })
    }

    if (headerBang) {
        problems.push({
            code: 'bang-header',
            message: `第 1 行头部含「!」：本仓 changelog parser 不识别「!」头部，破坏性只由 BREAKING CHANGE: footer 表达，请改为标准头部并补 footer。`,
        })
        if (!hasFooter) {
            problems.push({
                code: 'bang-without-footer',
                message: '头部含「!」但没有 BREAKING CHANGE: footer：发布链不会升 major，也不会生成破坏面说明。',
            })
        }
    }

    if (recordLines.length === 0) {
        problems.push({
            code: 'missing-record',
            message: '缺少独立成行的「Breaking-Review: <GitHub 登录名> <YYYY-MM-DD> <approved|approved-with-migration>」；破坏性提交在推送 / 合并前需项目所有者确认并回填（Git 规范 §3.2）。',
        })
    }

    for (const record of recordLines) {
        if (!record.valid) {
            problems.push({
                code: 'malformed-record',
                message: `第 ${record.index + 1} 行「${record.line}」格式不合规：需为「Breaking-Review: <确认人> <YYYY-MM-DD> <approved|approved-with-migration>」，且独立成行。`,
            })
        } else if (!record.dateValid) {
            problems.push({
                code: 'invalid-record-date',
                message: `第 ${record.index + 1} 行的确认日期不是有效日历日期（${record.line.split(' ')[2]}）。`,
            })
        }
    }

    if (recordLines.length > 1) {
        problems.push({
            code: 'multiple-records',
            message: `检测到 ${recordLines.length} 条 Breaking-Review：若来自 squash 合并，请改用 rebase / merge commit，避免后一条记录被并入前一条 BREAKING CHANGE 的 note 文本。`,
        })
    }

    if (footerIndexes.length > 1) {
        problems.push({
            code: 'multiple-footers',
            message: `检测到 ${footerIndexes.length} 条 BREAKING CHANGE: footer：若来自 squash 合并，记录会被并入上一条 note 文本，请改用 rebase / merge commit。`,
        })
    }

    if (hasFooter && recordLines.length > 0) {
        const beforeFooter = recordLines.filter((record) => record.index < footerIndex)
        const afterFooter = recordLines.filter((record) => record.index > footerIndex)
        if (beforeFooter.length === 0) {
            problems.push({
                code: 'record-after-footer',
                message: 'Breaking-Review: 必须放在 BREAKING CHANGE: 之前，写在之后会被发布链并入 note 文本。',
            })
        }
        if (afterFooter.length > 0 && beforeFooter.length > 0) {
            problems.push({
                code: 'record-after-footer',
                message: '存在位于 BREAKING CHANGE: 之后的 Breaking-Review: 记录；每条破坏性提交的记录都必须在其 footer 之前。',
            })
        }
        const nearest = beforeFooter.at(-1)
        if (nearest && footerIndex - nearest.index > 2) {
            problems.push({
                code: 'record-not-adjacent',
                message: 'Breaking-Review: 与 BREAKING CHANGE: 之间最多允许一个空行，请紧贴 footer 放置。',
            })
        }
    }

    return { breaking, headerBang, hasFooter, recordCount: recordLines.length, problems }
}

export function formatProblems(problems) {
    return problems.map((problem) => `[breaking-review] ${problem.message}`)
}

function main(argv = process.argv.slice(2)) {
    const strict = argv.includes('--strict')
    const file = argv.find((arg) => !arg.startsWith('--'))
    if (!file) {
        console.error('[breaking-review] 用法：node scripts/quality/check-breaking-review.mjs <commit-msg-file> [--strict]')
        return 2
    }

    let message
    try {
        message = readFileSync(file, 'utf8')
    } catch (error) {
        console.error(`[breaking-review] 无法读取提交消息文件：${error instanceof Error ? error.message : String(error)}`)
        return 2
    }

    const result = inspectBreakingReview(message)
    if (result.problems.length === 0) {
        return 0
    }

    console.warn(formatProblems(result.problems).join('\n'))
    console.warn(HINT_AMEND)
    if (strict) {
        console.error('[breaking-review] --strict 模式下按未通过处理。')
        return 1
    }
    return 0
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
    process.exitCode = main()
}
