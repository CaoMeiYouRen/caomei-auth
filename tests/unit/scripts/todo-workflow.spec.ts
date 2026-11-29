import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * TODO-to-Issue 忽略范围守卫（阶段 21 M4.3 / issue #750）。
 *
 * action 的完整运行需要 push 到 master 后由 GitHub 触发；这里把工作流里的
 * `IGNORE` 正则按 action 的同口径（逗号分隔、逐条 RegExp）提取出来，锁定
 * 「文档性 TODO 被忽略、真实源码不被忽略」两件事，避免后续改工作流时放宽过头。
 */

const workflow = readFileSync(join(import.meta.dirname, '..', '..', '..', '.github', 'workflows', 'todo.yml'), 'utf8')

function loadIgnorePatterns(): RegExp[] {
    const match = workflow.match(/^\s*IGNORE:\s*"([^"]+)"\s*$/mu)
    expect(match, 'todo.yml 必须配置 IGNORE').toBeTruthy()
    return (match?.[1] ?? '').split(',').map((pattern) => new RegExp(pattern))
}

function isIgnored(path: string): boolean {
    return loadIgnorePatterns().some((pattern) => pattern.test(path))
}

describe('TODO-to-Issue 忽略范围', () => {
    it('忽略 i18n 占位文件与文档性注释来源', () => {
        expect(isIgnored('i18n/locales/ja-JP/app.json')).toBe(true)
        expect(isIgnored('tests/i18n/locale-parity-disabled.spec.ts')).toBe(true)
        expect(isIgnored('scripts/i18n/scaffold-placeholder-locales.mjs')).toBe(true)
    })

    it('真实源码仍会被扫描', () => {
        expect(isIgnored('composables/use-login-flow.ts')).toBe(false)
        expect(isIgnored('server/api/security/change-email.post.ts')).toBe(false)
        expect(isIgnored('components/base/language-switcher.vue')).toBe(false)
    })

    it('保留 issues 写权限与 actions/checkout 的版本钉定', () => {
        expect(workflow).toContain('issues: write')
        expect(workflow).toContain('actions/checkout@v7')
        expect(workflow).toContain('alstr/todo-to-issue-action@v5')
    })
})
