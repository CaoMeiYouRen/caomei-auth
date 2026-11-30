import { describe, expect, it } from 'vitest'
import { buildRecaptureReport } from '@/scripts/testing/visual-recapture-report.mjs'

const base = {
    sha: 'abc1234',
    branch: 'master',
    dirty: false,
    capturedAt: '2026-11-30T10:00:00.000Z',
    full: true,
}

describe('buildRecaptureReport', () => {
    it('无基线改动时给出明确结论而不是空表', () => {
        const report = buildRecaptureReport({ ...base, changes: [] })

        expect(report).toContain('构建提交：`abc1234`')
        expect(report).toContain('分支：`master`')
        expect(report).toContain('改动基线：0 张 / 0 个快照主题')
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

        expect(report).toContain('改动基线：3 张 / 2 个快照主题')
        expect(report).toContain('| auth.visual | 2 |')
        expect(report).toContain('| admin.visual | 1 |')
        expect(report).toContain('`login-light.png`')
    })

    it('工作区不干净时标注归属需复核', () => {
        const report = buildRecaptureReport({ ...base, dirty: true, changes: [] })

        expect(report).toContain('工作区含未提交改动，基线归属需人工复核')
    })

    it('增量重采显式标注不能作为验收依据', () => {
        const report = buildRecaptureReport({ ...base, full: false, changes: [] })

        expect(report).toContain('增量（**不作为验收依据**）')
    })

    it('固定写入复核口径（阈值不得放宽 / 逐张归因）', () => {
        const report = buildRecaptureReport({ ...base, changes: [] })

        expect(report).toContain('threshold: 0.2')
        expect(report).toContain('maxDiffPixels: 200')
        expect(report).toContain('无法归因的文件应回退')
    })
})
