import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import process from 'node:process'

/**
 * 视觉全量重采记录（阶段 22 M2.2 / D92；用途见 docs/design/governance/2026-11-30-visual-drift.md §4）。
 *
 * 为什么需要：`test:visual:update` 会把命中用例的基线 PNG 全部重写（阈值内噪声也写回），
 * 阶段 21 实测 47 个失败测试最终重写 140 张。若只带着一批 PNG 提交，后续无法回答
 * 「这批基线采自哪个提交、包含哪些页面、是否混入了增量重采」。
 *
 * 本脚本在重采后从 git 取构建提交号 / 分支 / 工作区状态，再把改动的基线按 spec 分组，
 * 生成可直接粘贴到阶段记录或 PR 描述的 Markdown。
 *
 * 关键口径（D92）：**过滤式重采（`--grep` / 位置参数）一律标注为增量，不作为验收依据**；
 * 只有不带任何过滤的全量重采才写「全量（验收依据）」。
 *
 * 用法：
 *   pnpm test:visual:update                       # 由 run-visual.mjs 在 copyBack 后自动调用（全量）
 *   pnpm test:visual:update --grep login          # 过滤式重采，自动标注为增量
 *   node scripts/testing/visual-recapture-report.mjs [--partial] [--command "<原始命令>"] [--dry-run]
 */

const projectRoot = resolve(import.meta.dirname, '../..')

/** 基线目录：报告只关心这两处改动 */
const BASELINE_PATHS = ['tests/visual/__screenshots__', 'tests/visual/reference']

/**
 * 生成重采记录 Markdown（纯函数，便于单测）。
 *
 * @param {object} input
 * @param {string} input.sha 构建提交号（重采时的 HEAD）
 * @param {string} input.branch 分支名
 * @param {boolean} input.sourceDirty 除基线外的工作区是否有未提交改动
 * @param {string} input.capturedAt ISO8601 时间
 * @param {Array<{path: string, status: string}>} input.changes 基线改动（相对仓库根）
 * @param {boolean} [input.full] 是否全量重采（false 表示过滤式增量，不能作为验收依据）
 * @param {string} [input.command] 实际执行的重采命令
 * @param {string} [input.note] 补充说明
 * @returns {string}
 */
export function buildRecaptureReport(input) {
    const { sha, branch, sourceDirty, capturedAt, changes, full = true, command, note } = input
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
        `- 分支：\`${branch}\`${sourceDirty ? '（基线外的工作区含未提交改动，基线归属需人工复核）' : ''}`,
        `- 时间：${capturedAt}`,
        `- 重采范围：${full ? '全量（验收依据）' : '增量（**不作为验收依据**）'}`,
        `- 改动基线：${changes.length} 张 / ${groups.size} 个快照分组`,
    ]

    if (command) {
        lines.push(`- 执行命令：\`${command}\``)
    }

    lines.push('', '## 受影响页（按快照分组）', '')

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
        '- 过滤式重采（增量）不能替代全量重采作为验收依据；',
        '- 色值与关键几何另由 `tests/visual/baseline/token-contract.visual.spec.ts` 断言，重采不覆盖该层。',
        '',
    )

    if (note) {
        lines.push(`> ${note}`, '')
    }

    return lines.join('\n')
}

/**
 * 解析 `git status --porcelain -z --no-renames` 输出。
 *
 * `-z` 用 `\0` 分隔、路径不加引号，避免中文 / 空格路径被 C 风格引号包起来；
 * `--no-renames` 避免 `R  old -> new` 的两段式记录。
 *
 * @param {string} raw
 * @param {{ onlyPaths?: string[] }} [options]
 * @returns {Array<{ path: string, status: string }>}
 */
export function parsePorcelain(raw, options = {}) {
    const onlyPaths = options.onlyPaths
    return raw
        .split('\0')
        .filter((entry) => entry.trim() !== '')
        .map((entry) => ({ status: entry.slice(0, 2).trim(), path: entry.slice(3) }))
        .filter((entry) => !onlyPaths || onlyPaths.some((prefix) => entry.path.startsWith(prefix)))
}

/** 读取基线改动（相对仓库根的路径 + git 状态字母） */
export function readBaselineChanges(root = projectRoot) {
    const output = execFileSync('git', ['status', '--porcelain', '-z', '--no-renames', '--', ...BASELINE_PATHS], {
        cwd: root,
        encoding: 'utf8',
    })
    return parsePorcelain(output)
}

/** 基线目录以外是否有未提交改动（报告自身的产物不算） */
export function isSourceDirty(root = projectRoot) {
    const output = execFileSync('git', ['status', '--porcelain', '-z', '--no-renames'], { cwd: root, encoding: 'utf8' })
    const entries = parsePorcelain(output)
    return entries.some((entry) =>
        !BASELINE_PATHS.some((prefix) => entry.path.startsWith(prefix))
        && !entry.path.startsWith('artifacts/')
        && !entry.path.startsWith('test-results/'),
    )
}

/**
 * 由重采命令推导报告参数（供 `run-visual.mjs` 使用，单独可测）。
 *
 * 判断依据是「有没有过滤参数」而不是「有没有 --update」：`pnpm test:visual:update --grep login`
 * 也是 update，但只重写命中用例，属增量，必须标注为不能作为验收依据。
 *
 * @param {string[]} forwarded 转发给 playwright 的过滤参数
 * @param {string} forwardedCommand 已加引号的转发命令片段
 * @returns {string[]}
 */
export function buildReportArgs(forwarded, forwardedCommand) {
    const command = forwarded.length > 0
        ? `pnpm test:visual:update ${forwardedCommand}`.trim()
        : 'pnpm test:visual:update'
    const args = ['scripts/testing/visual-recapture-report.mjs', `--command=${command}`]
    if (forwarded.length > 0) {
        args.push('--partial')
    }
    return args
}

function gitValue(args, root = projectRoot) {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
}

function readOption(argv, name) {
    const prefix = `${name}=`
    const inline = argv.find((arg) => arg.startsWith(prefix))
    if (inline) {
        return inline.slice(prefix.length)
    }
    const index = argv.indexOf(name)
    return index >= 0 ? argv[index + 1] : undefined
}

function main() {
    const argv = process.argv.slice(2)
    const dryRun = argv.includes('--dry-run')
    const partial = argv.includes('--partial')
    const command = readOption(argv, '--command')
    const sha = gitValue(['rev-parse', '--short', 'HEAD'])
    const branch = gitValue(['rev-parse', '--abbrev-ref', 'HEAD'])
    const changes = readBaselineChanges()

    const report = buildRecaptureReport({
        sha,
        branch,
        sourceDirty: isSourceDirty(),
        capturedAt: new Date().toISOString(),
        changes,
        full: !partial,
        command,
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

/** 直接执行判定：大小写不敏感比较，避免 Windows 盘符大小写不一致时静默跳过 */
const isDirectRun = typeof import.meta.main === 'boolean'
    ? import.meta.main
    : Boolean(process.argv[1]) && resolve(process.argv[1]).toLowerCase() === resolve(import.meta.filename).toLowerCase()

if (isDirectRun) {
    main()
} else if (process.argv[1]?.includes('visual-recapture-report')) {
    process.stderr.write('[visual] 未识别为直接执行，已跳过报告生成（请检查入口路径大小写）\n')
}
