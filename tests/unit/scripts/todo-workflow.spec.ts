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
    /* action 用 re.match（前缀锚定），本地守卫必须同口径，否则中间命中的正则会漏过测试 */
    return (match?.[1] ?? '').split(',').map((pattern) => new RegExp(`^(?:${pattern})`))
}

function isIgnored(path: string): boolean {
    return loadIgnorePatterns().some((pattern) => pattern.test(path))
}

describe('TODO-to-Issue 忽略范围', () => {
    it('忽略 i18n 占位文件与文档性注释来源', () => {
        expect(isIgnored('i18n/locales/ja-JP/app.json')).toBe(true)
        expect(isIgnored('tests/i18n/locale-parity-disabled.spec.ts')).toBe(true)
        /* 就绪度测试自身含 `TODO` 字样（issue #784），与其它 i18n 测试同口径整体忽略 */
        expect(isIgnored('tests/i18n/locale-readiness.spec.ts')).toBe(true)
        expect(isIgnored('tests/i18n/placeholder-locales.spec.ts')).toBe(true)
        expect(isIgnored('tests/unit/scripts/todo-workflow.spec.ts')).toBe(true)
        /* seo-ready 预检测试的用例字符串含 `TODO: Cancel`，未忽略会误开 issue（issue #787） */
        expect(isIgnored('tests/unit/scripts/check-seo-ready-pilot.spec.ts')).toBe(true)
        expect(isIgnored('scripts/i18n/scaffold-placeholder-locales.mjs')).toBe(true)
        /* 工作流自身的注释也在描述 `TODO:` 标记，未忽略会每次 push 重复开单（issue #752）。
           反过来，一旦注释里不再出现该标记，这条忽略就应随之清理，避免死配置长期滞留。 */
        expect(isIgnored('.github/workflows/todo.yml')).toBe(workflow.includes('TODO:'))
    })

    it('真实源码仍会被扫描', () => {
        expect(isIgnored('composables/use-login-flow.ts')).toBe(false)
        expect(isIgnored('server/api/security/change-email.post.ts')).toBe(false)
        expect(isIgnored('components/base/language-switcher.vue')).toBe(false)
        /* 同目录下未被列入的 i18n 测试不再被整目录忽略 */
        expect(isIgnored('tests/i18n/message-catalog.spec.ts')).toBe(false)
        /* 中间命中不等于前缀命中（与 action 的 re.match 对齐） */
        expect(isIgnored('some/tests/i18n/locale-parity-disabled.spec.ts')).toBe(false)
        /* 只忽略本工作流文件，其它工作流仍可被扫描 */
        expect(isIgnored('.github/workflows/test.yml')).toBe(false)
    })

    it('保留 issues 写权限与 actions 的 commit SHA 钉定', () => {
        expect(workflow).toContain('issues: write')
        /* 阶段 23 M5：写权限 workflow 必须钉 40 位 SHA，并保留版本注释便于升级核对 */
        expect(workflow).toMatch(/actions\/checkout@[0-9a-f]{40}\s+# v7/u)
        expect(workflow).toMatch(/alstr\/todo-to-issue-action@[0-9a-f]{40}\s+# v5/u)
    })
})
