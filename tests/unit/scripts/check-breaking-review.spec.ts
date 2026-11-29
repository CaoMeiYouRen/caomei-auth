import { describe, expect, it } from 'vitest'
import { inspectBreakingReview } from '../../../scripts/quality/check-breaking-review.mjs'

const validRecord = 'Breaking-Review: CaoMeiYouRen 2026-11-30 approved'

function codes(message: string): string[] {
    return inspectBreakingReview(message).problems.map((problem) => problem.code)
}

describe('scripts/quality/check-breaking-review', () => {
    it('普通提交不触发', () => {
        expect(inspectBreakingReview('feat(auth): 新增登录方式\n\n- 支持手机号')).toEqual({
            breaking: false,
            headerBang: false,
            hasFooter: false,
            recordCount: 0,
            problems: [],
        })
    })

    it('footer + 合规记录通过', () => {
        const message = [
            'feat(api): 移除 v1 响应包装',
            '',
            validRecord,
            'BREAKING CHANGE: 客户端读取 res 而非 res.data',
        ].join('\n')
        expect(codes(message)).toEqual([])
    })

    it('footer 与记录之间允许一个空行', () => {
        const message = [
            'feat(api): 移除 v1 响应包装',
            '',
            validRecord,
            '',
            'BREAKING CHANGE: 客户端读取 res 而非 res.data',
        ].join('\n')
        expect(codes(message)).toEqual([])
    })

    it('缺记录时给出可操作提示', () => {
        const message = 'feat(api): 移除 v1 响应包装\n\nBREAKING CHANGE: 客户端读取 res'
        expect(codes(message)).toEqual(['missing-record'])
        expect(inspectBreakingReview(message).problems[0]?.message).toContain('Breaking-Review:')
    })

    it('记录格式错误', () => {
        const message = 'feat(api): x\n\nBreaking-Review: CaoMeiYouRen 2026-01-01 通过\nBREAKING CHANGE: y'
        expect(codes(message)).toContain('malformed-record')
    })

    it('记录写在 BREAKING CHANGE 之后', () => {
        const message = ['feat(api): x', '', 'BREAKING CHANGE: y', validRecord].join('\n')
        expect(codes(message)).toContain('record-after-footer')
    })

    it('记录与 footer 间隔超过一个空行', () => {
        const message = ['feat(api): x', '', validRecord, '', '', 'BREAKING CHANGE: y'].join('\n')
        expect(codes(message)).toContain('record-not-adjacent')
    })

    it('! 头部提示改用 footer，并在缺 footer 时额外告警', () => {
        const message = ['feat(api)!: 移除 v1 响应包装', '', validRecord].join('\n')
        expect(codes(message)).toEqual(['bang-header', 'bang-without-footer'])
    })

    it('! 头部 + footer + 记录只提示头部写法', () => {
        const message = ['feat(api)!: x', '', validRecord, 'BREAKING CHANGE: y'].join('\n')
        expect(codes(message)).toEqual(['bang-header'])
    })

    it('多条记录提示 squash 风险', () => {
        const message = [
            'feat(api): x',
            '',
            validRecord,
            'BREAKING CHANGE: y',
            validRecord,
            'BREAKING CHANGE: z',
        ].join('\n')
        expect(codes(message)).toContain('multiple-records')
    })

    it('兼容 CRLF 换行', () => {
        const message = ['feat(api): x', '', validRecord, 'BREAKING CHANGE: y'].join('\r\n')
        expect(inspectBreakingReview(message).problems).toEqual([])
    })
})
