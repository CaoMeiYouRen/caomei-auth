import { describe, expect, it } from 'vitest'
import { buildRecaptureReport, buildReportArgs, parsePorcelain } from '@/scripts/testing/visual-recapture-report.mjs'

const base = {
    sha: 'abc1234',
    branch: 'master',
    sourceDirty: false,
    capturedAt: '2026-11-30T10:00:00.000Z',
    full: true,
}

describe('buildRecaptureReport', () => {
    it('无基线改动时给出明确结论而不是空表', () => {
        const report = buildRecaptureReport({ ...base, changes: [] })

        expect(report).toContain('构建提交：`abc1234`')
        expect(report).toContain('分支：`master`')
        expect(report).toContain('改动基线：0 张 / 0 个快照分组')
        expect(report).toContain('无基线改动')
        expect(report).not.toContain('| 快照分组 |')
    })

    it('按快照分组并统计张数', () => {
        const report = buildRecaptureReport({
            ...base,
            changes: [
                { status: 'M', path: 'tests/visual/__screenshots__/auth.visual.spec.ts/login-light.png' },
                { status: 'M', path: 'tests/visual/__screenshots__/auth.visual.spec.ts/login-dark.png' },
                { status: 'M', path: 'tests/visual/__screenshots__/admin.visual.spec.ts/users-light.png' },
            ],
        })

        expect(report).toContain('改动基线：3 张 / 2 个快照分组')
        expect(report).toContain('| auth.visual | 2 |')
        expect(report).toContain('| admin.visual | 1 |')
        expect(report).toContain('`login-light.png`')
    })

    it('基线外工作区不干净时标注归属需复核', () => {
        const report = buildRecaptureReport({ ...base, sourceDirty: true, changes: [] })

        expect(report).toContain('基线外的工作区含未提交改动，基线归属需人工复核')
    })

    it('增量重采显式标注不能作为验收依据', () => {
        const report = buildRecaptureReport({ ...base, full: false, changes: [] })

        expect(report).toContain('增量（**不作为验收依据**）')
    })

    it('记录实际执行命令，便于回溯', () => {
        const report = buildRecaptureReport({ ...base, changes: [], command: 'pnpm test:visual:update --grep login' })

        expect(report).toContain('执行命令：`pnpm test:visual:update --grep login`')
    })

    it('固定写入复核口径（阈值不得放宽 / 逐张归因 / 增量不能替代全量）', () => {
        const report = buildRecaptureReport({ ...base, changes: [] })

        expect(report).toContain('threshold: 0.2')
        expect(report).toContain('maxDiffPixels: 200')
        expect(report).toContain('无法归因的文件应回退')
        expect(report).toContain('过滤式重采（增量）不能替代全量重采作为验收依据')
    })
})

describe('buildReportArgs', () => {
    it('全量重采不加 --partial', () => {
        const args = buildReportArgs([], '')

        expect(args).toContain('--command=pnpm test:visual:update')
        expect(args).not.toContain('--partial')
    })

    it('过滤式重采（--grep / 位置参数）标记为增量', () => {
        const grep = buildReportArgs(['--grep', 'login'], '\'--grep\' \'login\'')
        expect(grep).toContain('--partial')
        expect(grep).toContain('--command=pnpm test:visual:update \'--grep\' \'login\'')

        const positional = buildReportArgs(['token-contract'], '\'token-contract\'')
        expect(positional).toContain('--partial')
    })
})

describe('parsePorcelain', () => {
    it('按 NUL 切分，保留含空格 / 中文的路径', () => {
        const raw = 'M  tests/visual/__screenshots__/auth.visual.spec.ts/登录-浅色.png\0?? tests/visual/reference/admin.visual.spec.ts/x y.png\0'

        const entries = parsePorcelain(raw)

        expect(entries).toEqual([
            { status: 'M', path: 'tests/visual/__screenshots__/auth.visual.spec.ts/登录-浅色.png' },
            { status: '??', path: 'tests/visual/reference/admin.visual.spec.ts/x y.png' },
        ])
    })

    it('按前缀过滤只保留基线目录', () => {
        const raw = 'M  tests/visual/__screenshots__/auth.visual.spec.ts/a.png\0 M src/app.vue\0'

        const entries = parsePorcelain(raw, { onlyPaths: ['tests/visual/__screenshots__'] })

        expect(entries.map((entry) => entry.path)).toEqual(['tests/visual/__screenshots__/auth.visual.spec.ts/a.png'])
    })
})
