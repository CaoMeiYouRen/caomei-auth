import { describe, expect, it } from 'vitest'
import {
    evaluateGate,
    EXCLUDED_SUFFIXES,
    GLOBAL_HARD_FLOOR,
    GLOBAL_METRICS,
    isExcludedFile,
    loadCoverage,
    MODULE_THRESHOLDS,
    REQUIRED_IN_DENOMINATOR,
    summarizeCoverage,
    TOLERANCE,
} from '../../../scripts/quality/check-coverage.mjs'

/**
 * 阶段 18 M2.1：覆盖率门禁的纯函数。
 *
 * 重点不是覆盖率数字本身，而是「低于阈值必须非零退出、报告缺失必须报错」这两条不变量。
 */

const globalCovered = { statements: 7000, branches: 4000, functions: 1300, lines: 6800 }

const baseline = {
    version: 2,
    global: { statements: 79.02, branches: 66.16, functions: 72.78, lines: 79.23 },
    covered: globalCovered,
}

function fakeCoverage(entries: Array<{ path: string, statements: number[], lines: number[] }>) {
    const map: Record<string, unknown> = {}
    for (const entry of entries) {
        map[entry.path] = {
            s: Object.fromEntries(entry.statements.map((count, index) => [String(index), count])),
            f: {},
            b: {},
            statementMap: Object.fromEntries(entry.lines.map((line, index) => [String(index), { start: { line } }])),
        }
    }
    return map
}

describe('scripts/quality/check-coverage', () => {
    it('按目录前缀聚合模块覆盖率，并按起始行聚合行覆盖', () => {
        const coverage = fakeCoverage([
            { path: '/app/pages/a.vue', statements: [1, 0], lines: [10, 11] },
            { path: '/app/pages/b.vue', statements: [0, 0], lines: [20, 21] },
            { path: '/app/plugins/x.ts', statements: [1, 1], lines: [30, 30] },
            { path: '/app/server/y.ts', statements: [1, 1], lines: [40, 41] },
        ])

        const summary = summarizeCoverage(coverage, '/app')

        expect(summary.modules.pages).toBe(25)
        expect(summary.files).toEqual(['pages/a.vue', 'pages/b.vue', 'plugins/x.ts', 'server/y.ts'])
        expect(summary.modules.plugins).toBe(100)
        /* 8 条语句里 5 条执行；行覆盖按「文件 + 起始行」去重后 7 行中 4 行覆盖 */
        expect(summary.global.statements).toBe(62.5)
        expect(summary.global.lines).toBe(57.14)
    })

    it('JSON 模块不进入分母（阶段 24 M1 / D106）', () => {
        const coverage = fakeCoverage([
            { path: '/app/pages/a.vue', statements: [1, 0], lines: [10, 11] },
            { path: '/app/i18n/locales/zh-CN/common.json', statements: [1], lines: [1] },
            { path: '/app/scripts/quality/coverage-baseline.json', statements: [1], lines: [1] },
        ])

        const summary = summarizeCoverage(coverage, '/app')

        expect(EXCLUDED_SUFFIXES).toContain('.json')
        expect(isExcludedFile('i18n/locales/zh-CN/common.json')).toBe(true)
        expect(isExcludedFile('pages/a.vue')).toBe(false)
        /* 只剩 Vue 文件的 2 条语句，JSON 的 2 条 100% 覆盖语句既不加分子也不加分母 */
        expect(summary.files).toEqual(['pages/a.vue'])
        expect(summary.global.statements).toBe(50)
        expect(summary.globalCovered.statements).toBe(1)
    })

    const requiredFiles = Object.fromEntries(REQUIRED_IN_DENOMINATOR.map((item) => [item.path, { covered: 12, total: 20 }]))
    const covered = { ...globalCovered }

    it('达标时返回空失败清单', () => {
        const summary = {
            global: { ...baseline.global },
            modules: { pages: 40, plugins: 40 },
            files: REQUIRED_IN_DENOMINATOR.map((item) => item.path),
            requiredFiles,
            globalCovered: covered,
        }
        expect(evaluateGate(summary, baseline)).toEqual([])
    })

    it('关键页面未进入分母时失败并点名（阶段 22 M3.2）', () => {
        const summary = {
            global: { ...baseline.global },
            modules: { pages: 40, plugins: 40 },
            files: [REQUIRED_IN_DENOMINATOR[0]!.path],
            requiredFiles: { [REQUIRED_IN_DENOMINATOR[0]!.path]: { covered: 1, total: 2 } },
            globalCovered: covered,
        }

        const failures = evaluateGate(summary, baseline)

        expect(failures).toHaveLength(1)
        expect(failures[0]).toContain(REQUIRED_IN_DENOMINATOR[1]!.path)
        expect(failures[0]).toContain('未进入覆盖率分母')
    })

    it('关键页面只有占位 0/0 或一条语句都没执行时失败', () => {
        const placeholder = {
            global: { ...baseline.global },
            modules: { pages: 40, plugins: 40 },
            files: REQUIRED_IN_DENOMINATOR.map((item) => item.path),
            requiredFiles: {
                [REQUIRED_IN_DENOMINATOR[0]!.path]: { covered: 0, total: 0 },
                [REQUIRED_IN_DENOMINATOR[1]!.path]: { covered: 0, total: 8 },
            },
            globalCovered: covered,
        }

        const failures = evaluateGate(placeholder, baseline)

        expect(failures).toHaveLength(2)
        expect(failures[0]).toContain('没有可执行语句')
        expect(failures[1]).toContain('0/8')
    })

    it('模块低于下限时失败并点名', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const failures = evaluateGate({ global: { ...baseline.global }, modules: { pages: 39.9, plugins: 50 }, files, requiredFiles, globalCovered: covered }, baseline)
        expect(failures).toHaveLength(1)
        expect(failures[0]).toContain('pages')
        expect(MODULE_THRESHOLDS.map((item) => item.label)).toEqual(['pages', 'plugins'])
    })

    it('全局指标低于基线时失败，容差内不失败', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const dropped = evaluateGate(
            { global: { ...baseline.global, lines: baseline.global.lines - 0.5 }, modules: { pages: 50, plugins: 50 }, files, requiredFiles, globalCovered: covered },
            baseline,
        )
        expect(dropped).toHaveLength(1)
        expect(dropped[0]).toContain('lines')

        const withinTolerance = evaluateGate(
            { global: { ...baseline.global, lines: baseline.global.lines - TOLERANCE }, modules: { pages: 50, plugins: 50 }, files, requiredFiles, globalCovered: covered },
            baseline,
        )
        expect(withinTolerance).toEqual([])
    })

    it('基线缺项时失败而不是静默跳过', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const failures = evaluateGate(
            { global: { statements: 90, branches: 90, functions: 90, lines: 90 }, modules: { pages: 50, plugins: 50 }, files, requiredFiles, globalCovered: covered },
            { global: { statements: 90 } },
        )
        expect(failures).toHaveLength(GLOBAL_METRICS.length - 1)
    })

    it('覆盖绝对数下降时失败，即使百分比在容差内', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const summary = {
            global: { ...baseline.global },
            modules: { pages: 50, plugins: 50 },
            files,
            requiredFiles,
            globalCovered: { ...globalCovered, branches: globalCovered.branches - 1 },
        }

        const failures = evaluateGate(summary, baseline)

        expect(failures).toHaveLength(1)
        expect(failures[0]).toContain('覆盖数')
        expect(failures[0]).toContain('branches')
    })

    it('分母扩大导致百分比回落但覆盖数上升时通过', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const summary = {
            /* 百分比略降（分母变大），覆盖数上升 */
            global: { statements: 78.5, branches: 65.9, functions: 72.0, lines: 78.9 },
            modules: { pages: 50, plugins: 50 },
            files,
            requiredFiles,
            globalCovered: { statements: 7100, branches: 4100, functions: 1320, lines: 6900 },
        }
        const relaxed = { global: { statements: 78.4, branches: 65.8, functions: 71.9, lines: 78.8 }, covered: globalCovered }

        expect(evaluateGate(summary, relaxed)).toEqual([])
    })

    it('v2 基线缺 covered 或报告缺覆盖数时 fail closed', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const summary = {
            global: { ...baseline.global },
            modules: { pages: 50, plugins: 50 },
            files,
            requiredFiles,
            globalCovered: covered,
        }

        const missingBaseline = evaluateGate(summary, { version: 2, global: { ...baseline.global } })
        expect(missingBaseline.filter((failure) => failure.includes('缺少全局') && failure.includes('covered'))).toHaveLength(GLOBAL_METRICS.length)

        const missingSummary = evaluateGate({ ...summary, globalCovered: undefined }, baseline)
        expect(missingSummary.filter((failure) => failure.includes('globalCovered'))).toHaveLength(GLOBAL_METRICS.length)
    })

    it('v1 基线（无 covered）仍可只按百分比判定', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const summary = {
            global: { ...baseline.global },
            modules: { pages: 50, plugins: 50 },
            files,
            requiredFiles,
        }

        expect(evaluateGate(summary, { version: 1, global: { ...baseline.global } })).toEqual([])
    })

    it('rootDir 用反斜杠、报告 key 用正斜杠时仍能归一化', () => {
        const coverage = fakeCoverage([
            { path: 'C:/app/pages/admin/oauth/applications.vue', statements: [1, 0], lines: [1, 2] },
        ])

        const summary = summarizeCoverage(coverage, 'C:\\app')

        expect(summary.files).toEqual(['pages/admin/oauth/applications.vue'])
        expect(summary.requiredFiles['pages/admin/oauth/applications.vue']).toEqual({ covered: 1, total: 2 })
    })

    it('Windows 路径分隔符归一化后仍能匹配模块与关键页面', () => {
        const coverage = fakeCoverage([
            { path: 'C:\\app\\pages\\admin\\users.vue', statements: [1, 1], lines: [1, 2] },
        ])

        const summary = summarizeCoverage(coverage, 'C:\\app')

        expect(summary.files).toEqual(['pages/admin/users.vue'])
        expect(summary.requiredFiles['pages/admin/users.vue']).toEqual({ covered: 2, total: 2 })
        expect(summary.modules.pages).toBe(100)
    })

    it('跌破阶段 6 硬下限时失败（分母扩大不等于放宽口径）', () => {
        const files = REQUIRED_IN_DENOMINATOR.map((item) => item.path)
        const summary = {
            global: { ...baseline.global, statements: GLOBAL_HARD_FLOOR.statements - 1, lines: GLOBAL_HARD_FLOOR.lines - 1 },
            modules: { pages: 50, plugins: 50 },
            files,
            requiredFiles,
            globalCovered: covered,
        }
        /* 基线同步下调也不会放过：硬下限独立于 baseline 文件 */
        const relaxedBaseline = { global: { ...summary.global } }

        const failures = evaluateGate(summary, relaxedBaseline)

        expect(failures.some((failure) => failure.includes('阶段 6 硬下限'))).toBe(true)
        expect(failures.filter((failure) => failure.includes('阶段 6 硬下限'))).toHaveLength(2)
    })

    it('覆盖率报告缺失时报错（fail closed）', () => {
        expect(() => loadCoverage('/tmp', '/tmp/definitely-missing-coverage.json')).toThrow(/覆盖率报告不存在/u)
    })
})
