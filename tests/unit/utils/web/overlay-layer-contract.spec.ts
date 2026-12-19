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
        expect(read('components/theme-toggle.vue')).toMatch(/\.theme-toggle\s*\{[\s\S]*?z-index:\s*1100\b/u)
        expect(read('layouts/default.vue')).toMatch(/\.layout-default__actions\s*\{[\s\S]*?z-index:\s*1100\b/u)
        expect(read('components/base/language-switcher.vue')).toMatch(/\.language-switcher__menu\s*\{[\s\S]*?z-index:\s*1200\b/u)
        expect(read('layouts/admin.vue')).toMatch(/\.admin-sidebar\s*\{[\s\S]*?z-index:\s*100\b/u)
        expect(zIndexes(read('components/feedback-button.vue'))).toEqual([1000, 1000])
        expect(read('components/github-corner.vue')).toMatch(/\.github-corner\s*\{[\s\S]*?z-index:\s*9999\b/u)
    })

    it('全局浮层与显式弹窗 / 自动层的相对关系符合契约', () => {
        /* ThemeToggle / 默认布局 actions 1100 高于显式确认框 1005；Demo GithubCorner 9999 最高 */
        expect(1100).toBeGreaterThan(CONFIRM_DIALOG_Z_INDEX)
        expect(9999).toBeGreaterThan(1201)
        /* FeedbackButton 1000 与基础遮罩同层、低于 Dialog 内容 1001 */
        expect(1000).toBeLessThan(DIALOG_Z_INDEX_SECONDARY)
    })
})
