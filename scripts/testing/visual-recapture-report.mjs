import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import process from 'node:process'

/**
 * 视觉全量重采记录（阶段 22 M2.2 / D92）。
 *
 * 为什么需要：`test:visual:update` 会把命中用例的基线 PNG 全部重写（阈值内噪声也写回），
 * 阶段 21 实测 47 个失败测试最终重写 140 张。若只带着一批 PNG 提交，后续无法回答
 * 「这批基线采自哪个提交、包含哪些页面、是否混入了增量重采」。
 *
 * 本脚本在重采后从 git 取构建提交号 / 分支 / 工作区状态，再把改动的基线按 spec 分组，
 * 生成可直接粘贴到阶段记录或 PR 描述的 Markdown。增量（单文件）重采不作为验收依据，
 * 因此报告里显式标注「全量 vs 增量」。
 *
 * 用法：
 *   pnpm test:visual:update          # 由 run-visual.mjs 在 copyBack 后自动调用
 *   node scripts/testing/visual-recapture-report.mjs            # 手动补生成
 *   node scripts/testing/visual-recapture-report.mjs --dry-run  # 只打印不落盘
 */

const projectRoot = resolve(import.meta.dirname, '../..')

/**
 * 生成重采记录 Markdown（纯函数，便于单测）。
 *
 * @param {object} input
 * @param {string} input.sha 构建提交号（重采时的 HEAD）
 * @param {string} input.branch 分支名
 * @param {boolean} input.dirty 工作区是否有未提交改动
 * @param {string} input.capturedAt ISO8601 时间
 * @param {Array<{path: string, status: string}>} input.changes 基线改动（相对仓库根）
 * @param {boolean} [input.full] 是否全量重采（false 表示增量，不能作为验收依据）
 * @param {string} [input.note] 补充说明
 * @returns {string}
 */
export function buildRecaptureReport(input) {
    const { sha, branch, dirty, capturedAt, changes, full = true, note } = input
    const groups = new Map()
    for (const change of changes) {
        /* 快照布局：`tests/visual/<layer>/<spec>.ts/<png>`，按 spec 分组才能回答「哪些页面受影响」 */
        const relative = change.path.replace(/^tests\/visual\/(?:__screenshots__|reference)\//u, '')
        const spec = (relative.split('/')[0] ?? relative).replace(/\.spec\.ts$/u, '')
        if (!groups.has(spec)) {
            groups.set(spec, [])
        }
        groups.get(spec).push(change)
    }

    const lines = [
        '# 视觉基线重采记录',
        '',
        `- 构建提交：\`${sha}\``,
        `- 分支：\`${branch}\`${dirty ? '（工作区含未提交改动，基线归属需人工复核）' : ''}`,
        `- 时间：${capturedAt}`,
        `- 重采范围：${full ? '全量（验收依据）' : '增量（**不作为验收依据**）'}`,
        `- 改动基线：${changes.length} 张 / ${groups.size} 个快照主题`,
        '',
        '## 受影响页（按快照分组）',
        '',
    ]

    if (changes.length === 0) {
        lines.push('无基线改动（本次重采与现有基线一致）。', '')
    } else {
        lines.push('| 快照分组 | 张数 | 文件 |', '| :--- | :-: | :--- |')
        for (const [spec, items] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
            lines.push(`| ${spec} | ${items.length} | ${items.map((item) => `\`${item.path.split('/').at(-1)}\``).join('<br>')} |`)
        }
        lines.push('')
    }

    lines.push(
        '## 复核口径',
        '',
        '- 视觉阈值保持 `threshold: 0.2` / `maxDiffPixels: 200`，重采不得借机放宽；',
        '- 逐张差异需归因（上游依赖 / 本次实现 / 已知漂移），无法归因的文件应回退而非提交；',
        '- 色值与关键几何另由 `tests/visual/baseline/token-contract.visual.spec.ts` 断言，重采不覆盖该层。',
        '',
    )

    if (note) {
        lines.push(`> ${note}`, '')
    }

    return lines.join('\n')
}

/** 读取基线改动（相对仓库根的路径 + git 状态字母） */
export function readBaselineChanges(root = projectRoot) {
    const output = execFileSync('git', [
        'status',
        '--porcelain',
        '--',
        'tests/visual/__screenshots__',
        'tests/visual/reference',
    ], { cwd: root, encoding: 'utf8' })

    return output
        .split('\n')
        .filter((line) => line.trim() !== '')
        .map((line) => ({ status: line.slice(0, 2).trim(), path: line.slice(3).trim() }))
}

function gitValue(args, root = projectRoot) {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
}

function main() {
    const dryRun = process.argv.includes('--dry-run')
    const sha = gitValue(['rev-parse', '--short', 'HEAD'])
    const branch = gitValue(['rev-parse', '--abbrev-ref', 'HEAD'])
    const dirty = readBaselineChanges().length === 0
        ? gitValue(['status', '--porcelain']) !== ''
        : true
    const changes = readBaselineChanges()

    const report = buildRecaptureReport({
        sha,
        branch,
        dirty,
        capturedAt: new Date().toISOString(),
        changes,
        full: true,
    })

    process.stdout.write(`${report}\n`)

    if (!dryRun) {
        const dir = join(projectRoot, 'artifacts', 'visual-recapture')
        mkdirSync(dir, { recursive: true })
        const file = join(dir, `${sha}-${Date.now()}.md`)
        writeFileSync(file, report, 'utf8')
        process.stdout.write(`\n[visual] 记录已写入 ${file}\n`)
    }
}

const isDirectRun = Boolean(process.argv[1]) && resolve(process.argv[1]) === resolve(import.meta.filename)

if (isDirectRun) {
    main()
}
