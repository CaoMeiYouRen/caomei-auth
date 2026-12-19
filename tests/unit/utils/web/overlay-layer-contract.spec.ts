import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { CONFIRM_DIALOG_Z_INDEX, DIALOG_Z_INDEX_SECONDARY } from '@/utils/web/dialog-layers'

/**
 * 浮层层级契约守卫（阶段 41 M3.2；契约见 docs/design/governance/2026-12-20-floating-layer-contract.md）。
 *
 * 本阶段决定保留 dialog-layers 显式层级（1003 / 1005）而不退役；同时锁定全局浮动控件源值，
 * 避免后续顺手改层级造成弹窗 / Toast / 全局控件相对顺序漂移。任何调整须先改契约文档并另立授权。
 */
function read(file: string): string {
    return fs.readFileSync(path.join(process.cwd(), file), 'utf8')
}

function zIndexes(source: string): number[] {
    return [...source.matchAll(/z-index:\s*(\d+)/gu)].map((match) => Number(match[1]))
}

/** 读取指定选择器块内的字面量 z-index；缺失时返回 undefined 由用例报错 */
function classZIndex(file: string, selector: string): number | undefined {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
    const match = read(file).match(new RegExp(`${escaped}\\s*\\{[\\s\\S]*?z-index:\\s*(\\d+)`, 'u'))
    return match ? Number(match[1]) : undefined
}

describe('浮层层级契约（阶段 41 M3）', () => {
    it('显式弹窗层级：二级 1003 / 确认框 1005，高于基础内容 1001 且低于全局浮层 1100', () => {
        expect(DIALOG_Z_INDEX_SECONDARY).toBe(1003)
        expect(CONFIRM_DIALOG_Z_INDEX).toBe(1005)
        expect(DIALOG_Z_INDEX_SECONDARY).toBeGreaterThan(1001)
        expect(CONFIRM_DIALOG_Z_INDEX).toBeGreaterThan(DIALOG_Z_INDEX_SECONDARY)
        expect(CONFIRM_DIALOG_Z_INDEX).toBeLessThan(1100)
    })

    it('dialog-layers 注释指向最终层级契约文档', () => {
        expect(read('utils/web/dialog-layers.ts')).toContain('2026-12-20-floating-layer-contract.md')
    })

    it('全局浮层源值与契约一致', () => {
        expect(classZIndex('components/theme-toggle.vue', '.theme-toggle')).toBe(1100)
        expect(classZIndex('layouts/default.vue', '.layout-default__actions')).toBe(1100)
        expect(classZIndex('components/base/language-switcher.vue', '.language-switcher__menu')).toBe(1200)
        expect(classZIndex('layouts/admin.vue', '.admin-sidebar')).toBe(100)
        const feedback = zIndexes(read('components/feedback-button.vue'))
        expect(feedback.length).toBeGreaterThan(0)
        expect(feedback.every((value) => value === 1000)).toBe(true)
        expect(classZIndex('components/github-corner.vue', '.github-corner')).toBe(9999)
    })

    it('全局浮层与显式弹窗 / 自动层的相对关系符合契约', () => {
        const themeToggle = classZIndex('components/theme-toggle.vue', '.theme-toggle') ?? 0
        const githubCorner = classZIndex('components/github-corner.vue', '.github-corner') ?? 0
        const feedback = zIndexes(read('components/feedback-button.vue'))
        /* ThemeToggle / 默认布局 actions 1100 高于显式确认框 1005；Demo GithubCorner 9999 最高 */
        expect(themeToggle).toBeGreaterThan(CONFIRM_DIALOG_Z_INDEX)
        expect(githubCorner).toBeGreaterThan(1201)
        /* FeedbackButton 1000 与基础遮罩同层、低于 Dialog 内容 1001 */
        expect(Math.min(...feedback)).toBeLessThan(DIALOG_Z_INDEX_SECONDARY)
    })
})
