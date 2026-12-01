import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

/**
 * 覆盖率门禁（阶段 18 D66）。
 *
 * 背景：`docs/standards/testing.md` 写了 `pages ≥ 40%`、`plugins ≥ 40%` 与「全局不退化」，
 * 但 CI 只上传 Codecov，不阻断；Vitest 4 移除 `coverage.all` 后，覆盖率只统计被测试导入的
 * 文件，模块覆盖率悄悄下滑无人发现。
 *
 * 口径：
 * - 输入为 v8 provider 的 `coverage/coverage-final.json`（istanbul 结构）；
 * - 模块阈值按目录前缀聚合语句覆盖率；
 * - 全局四项指标与 `coverage-baseline.json` 比较，允许 0.05 的舍入误差，只要求「不降低」；
 * - 报告缺失视为未通过（fail closed），不把「没跑覆盖率」当成「没问题」。
 */

export const MODULE_THRESHOLDS = [
    { prefix: 'pages/', label: 'pages', minimum: 40 },
    { prefix: 'plugins/', label: 'plugins', minimum: 40 },
]

export const GLOBAL_METRICS = ['statements', 'branches', 'functions', 'lines']

/**
 * 必须进入覆盖率分母的关键页面（阶段 22 M3.2 / D94）。
 *
 * Vitest 4 移除 `coverage.all` 后只统计被测试导入的文件；`pages` 77% 的分母其实只含 5 个
 * 被页面测试导入的文件。直接配置 `coverage.include: ['pages/**']` 会把 19 个未测页面按 0%
 * 计入，把 40% 下限直接击穿——那是「为了数字改分母」，不是补测。
 *
 * 因此这里反向守卫：**关键页面必须有测试导入**，否则门禁失败并点名，避免它悄悄从分母里消失。
 */
export const REQUIRED_IN_DENOMINATOR = [
    { path: 'pages/admin/users.vue', reason: 'Admin 用户页（阶段 22 M3.1 交互补测）' },
    { path: 'pages/admin/oauth/applications.vue', reason: 'Admin OAuth 应用页（阶段 22 M3.1 交互补测）' },
]

/** 舍入容差：报告保留两位小数，避免 79.019 与 79.02 这类差异误报 */
export const TOLERANCE = 0.05

/**
 * 覆盖率分母排除的后缀（阶段 24 M1 / D106）。
 *
 * JSON 不承载可执行逻辑，且 Vite 8.4 起不再为 JSON 模块生成语句计数：同一套用例在
 * 8.3.8 下为 78.23%，升到 8.4.0 后变成 77.89%，差额全部来自 135 个语言包文件（见
 * `docs/design/governance/2026-12-01-phase23-m4-vite-attribution.md` §3）。
 *
 * `vitest.config.ts` 已在统计侧排除 JSON 模块；这里再按后缀过滤一次，是为了让门禁在
 * 「配置回退」或「旧版报告未排除」时仍按同一口径判分，避免百分比随工具链版本波动。
 */
export const EXCLUDED_SUFFIXES = ['.json']

/** 判断归一化后的相对路径是否不进入覆盖率分母 */
export function isExcludedFile(normalizedPath) {
    return EXCLUDED_SUFFIXES.some((suffix) => normalizedPath.endsWith(suffix))
}


/**
 * 全局硬下限（阶段 6 基线，2026-11-17 记录）。
 *
 * 非回归基线（`coverage-baseline.json`）会随分母扩大而更新；硬下限独立存在，
 * 防止「更新基线」被当成放宽口径：分母变化可以让全局百分比下降，但不能跌破阶段 6 的地板。
 */
export const GLOBAL_HARD_FLOOR = {
    statements: 76.07,
    lines: 76.36,
}

/** istanbul 覆盖率文件的最小结构 */
export function summarizeCoverage(coverageMap, rootDir = '') {
    const totals = {
        statements: { covered: 0, total: 0 },
        branches: { covered: 0, total: 0 },
        functions: { covered: 0, total: 0 },
        lines: { covered: 0, total: 0 },
    }
    const modules = Object.fromEntries(MODULE_THRESHOLDS.map((item) => [item.label, { covered: 0, total: 0 }]))

    const fileStatements = new Map()
    for (const [file, data] of Object.entries(coverageMap)) {
        /* 两侧都归一化再比较：Windows 上 istanbul 可能用正斜杠、rootDir 来自 path.resolve 用反斜杠 */
        const normalizedFile = file.replaceAll('\\', '/')
        const normalizedRoot = (rootDir ?? '').replaceAll('\\', '/')
        const relative = normalizedRoot && normalizedFile.startsWith(normalizedRoot) ? normalizedFile.slice(normalizedRoot.length) : normalizedFile
        const normalized = relative.replace(/^\/+/u, '')
        if (isExcludedFile(normalized)) {
            continue
        }
        const statementCounts = Object.values(data.s ?? {})
        const functionCounts = Object.values(data.f ?? {})
        const branchCounts = Object.values(data.b ?? {}).flat()
        /* 行覆盖按 statementMap 的起始行聚合：同一行有任一语句执行即记为已覆盖 */
        const lineHits = new Map()
        for (const [id, count] of Object.entries(data.s ?? {})) {
            const line = data.statementMap?.[id]?.start?.line
            if (!line) {
                continue
            }
            lineHits.set(line, Math.max(lineHits.get(line) ?? 0, count))
        }
        const lineCounts = [...lineHits.values()]

        const add = (target, counts) => {
            target.total += counts.length
            target.covered += counts.filter((value) => value > 0).length
        }

        add(totals.statements, statementCounts)
        fileStatements.set(normalized, {
            covered: statementCounts.filter((value) => value > 0).length,
            total: statementCounts.length,
        })
        add(totals.functions, functionCounts)
        add(totals.branches, branchCounts)
        add(totals.lines, lineCounts)

        for (const item of MODULE_THRESHOLDS) {
            if (normalized.startsWith(item.prefix)) {
                add(modules[item.label], statementCounts)
            }
        }
    }

    const percent = (target) => (target.total === 0 ? 0 : Number(((target.covered / target.total) * 100).toFixed(2)))

    return {
        /* 已覆盖绝对数：分母扩大时百分比可回落，但覆盖数量必须只增不减 */
        globalCovered: {
            statements: totals.statements.covered,
            branches: totals.branches.covered,
            functions: totals.functions.covered,
            lines: totals.lines.covered,
        },
        /* 进入分母的文件清单（相对路径），供「关键页面必须被导入」守卫使用 */
        files: [...fileStatements.keys()],
        /* 关键页面逐文件的语句执行情况：只有 0/0 的文件是占位，不能算「已进入分母」 */
        requiredFiles: Object.fromEntries(REQUIRED_IN_DENOMINATOR.map((item) => [
            item.path,
            fileStatements.get(item.path) ?? null,
        ])),
        global: {
            statements: percent(totals.statements),
            branches: percent(totals.branches),
            functions: percent(totals.functions),
            lines: percent(totals.lines),
        },
        modules: Object.fromEntries(
            Object.entries(modules).map(([label, target]) => [label, percent(target)]),
        ),
    }
}

/** 逐项判定，返回失败清单（空数组即通过） */
export function evaluateGate(summary, baseline) {
    const failures = []

    for (const item of MODULE_THRESHOLDS) {
        const actual = summary.modules[item.label] ?? 0
        if (actual < item.minimum) {
            failures.push(`${item.label} 语句覆盖率 ${actual}% 低于下限 ${item.minimum}%`)
        }
    }

    const files = new Set(summary.files ?? [])
    for (const item of REQUIRED_IN_DENOMINATOR) {
        const statements = summary.requiredFiles?.[item.path]
        if (!files.has(item.path)) {
            failures.push(`${item.reason} 未进入覆盖率分母（${item.path} 没有被任何测试导入）`)
            continue
        }
        if (!statements || statements.total === 0) {
            failures.push(`${item.reason} 只有占位记录、没有可执行语句（${item.path}）`)
            continue
        }
        if (statements.covered === 0) {
            failures.push(`${item.reason} 的语句一条都没有执行（${item.path} 0/${statements.total}）`)
        }
    }

    for (const [metric, floor] of Object.entries(GLOBAL_HARD_FLOOR)) {
        const actual = summary.global[metric]
        if (typeof actual === 'number' && actual < floor) {
            failures.push(`全局 ${metric} ${actual}% 跌破阶段 6 硬下限 ${floor}%`)
        }
    }

    for (const metric of GLOBAL_METRICS) {
        const actual = summary.global[metric]
        const expected = baseline.global?.[metric]
        if (typeof expected !== 'number') {
            failures.push(`基线缺少全局 ${metric} 记录`)
        } else if (actual + TOLERANCE < expected) {
            failures.push(`全局 ${metric} ${actual}% 低于基线 ${expected}%`)
        }

        /* 绝对数守卫（fail closed）：基线只允许「分母变大、覆盖数不变」的更新；
         * v2 基线缺 covered / 报告缺 globalCovered 都视为未通过，避免「顺手清理基线」废掉守卫。 */
        const requiresCovered = typeof baseline.version === 'number' && baseline.version >= 2
        const expectedCovered = baseline.covered?.[metric]
        const actualCovered = summary.globalCovered?.[metric]
        if (requiresCovered && typeof expectedCovered !== 'number') {
            failures.push(`基线（v${baseline.version}）缺少全局 ${metric} 的 covered 记录`)
        } else if (requiresCovered && typeof actualCovered !== 'number') {
            failures.push(`覆盖率报告缺少全局 ${metric} 的覆盖数（globalCovered）`)
        } else if (typeof expectedCovered === 'number' && typeof actualCovered === 'number' && actualCovered < expectedCovered) {
            failures.push(`全局 ${metric} 覆盖数 ${actualCovered} 低于基线 ${expectedCovered}（分母扩大不等于覆盖变少）`)
        }
    }

    return failures
}

export function loadCoverage(rootDir, coveragePath) {
    if (!existsSync(coveragePath)) {
        throw new Error(`覆盖率报告不存在：${coveragePath}（请先运行 pnpm test:coverage）`)
    }
    const raw = JSON.parse(readFileSync(coveragePath, 'utf8'))
    return summarizeCoverage(raw, rootDir)
}

function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const coveragePath = process.env.COVERAGE_PATH
        ? resolve(process.env.COVERAGE_PATH)
        : resolve(rootDir, 'coverage/coverage-final.json')
    const baselinePath = resolve(rootDir, 'scripts/quality/coverage-baseline.json')

    const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
    const summary = loadCoverage(rootDir, coveragePath)
    const failures = evaluateGate(summary, baseline)

    console.log(`[coverage] 全局：${GLOBAL_METRICS.map((metric) => `${metric} ${summary.global[metric]}%（覆盖 ${summary.globalCovered?.[metric] ?? '?'}）`).join(' / ')}`)
    console.log(`[coverage] 模块：${MODULE_THRESHOLDS.map((item) => `${item.label} ${summary.modules[item.label] ?? 0}%（下限 ${item.minimum}%）`).join(' / ')}`)
    const entered = REQUIRED_IN_DENOMINATOR.filter((item) => {
        const statements = summary.requiredFiles?.[item.path]
        return Boolean(statements && statements.total > 0 && statements.covered > 0)
    })
    console.log(`[coverage] 关键页面分母：${entered.length}/${REQUIRED_IN_DENOMINATOR.length} 已进入并被执行${entered.length < REQUIRED_IN_DENOMINATOR.length ? `（缺 ${REQUIRED_IN_DENOMINATOR.filter((item) => !entered.includes(item)).map((item) => item.path).join('、')}）` : ''}`)

    if (failures.length > 0) {
        console.error('[coverage] 门禁未通过：')
        for (const failure of failures) {
            console.error(`  - ${failure}`)
        }
        process.exit(1)
    }
    console.log('[coverage] 门禁通过')
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main()
}
