import { describe, expect, it } from 'vitest'
import { evaluateSeoReadyPilot, parseLocaleArg } from '../../../scripts/i18n/check-seo-ready-pilot.mjs'

/**
 * seo-ready 单语试点预检（阶段 41 M4.2）。
 *
 * 纯函数覆盖：合法 ui-ready 候选通过；未启用 / 非 ui-ready / 已索引 / 缺少台账 /
 * nativeReview=true / 模块缺失 / 重复键 / 键集合或占位符漂移 / TODO 占位值均被拒。
 */
const MODULES = ['app', 'common']

function baseArgs(overrides: Record<string, unknown> = {}) {
    const baseFlat = new Map<string, unknown>([
        ['app.title', '草梅 Auth'],
        ['app.greeting', '你好，{name}'],
        ['common.cancel', '取消'],
    ])
    const targetFlat = new Map<string, unknown>([
        ['app.title', 'Caomei Auth'],
        ['app.greeting', 'Hello, {name}'],
        ['common.cancel', 'Cancel'],
    ])
    return {
        localeCode: 'ja-JP',
        localeDefinitions: [{
            code: 'ja-JP',
            enabled: true,
            readiness: 'ui-ready',
            switchable: true,
            indexable: false,
        }],
        localeModules: MODULES,
        targetModuleNames: [...MODULES],
        provenance: {
            locales: {
                'ja-JP': { readiness: 'ui-ready', nativeReview: false },
            },
        },
        baseFlat,
        targetFlat,
        duplicateKeys: [],
        ...overrides,
    }
}

describe('evaluateSeoReadyPilot', () => {
    it('合法 ui-ready 候选通过并返回模块 / 键统计', () => {
        const result = evaluateSeoReadyPilot(baseArgs())
        expect(result.ok).toBe(true)
        expect(result.issues).toEqual([])
        expect(result.summary).toEqual({ locale: 'ja-JP', modules: 2, keys: 3 })
    })

    it('拒绝未登记 / 未启用 / 非 ui-ready / 已索引 / 不可切换的候选', () => {
        expect(evaluateSeoReadyPilot(baseArgs({ localeDefinitions: [] })).issues).toContain('ja-JP 未在 Locale Registry 中登记')

        expect(evaluateSeoReadyPilot(baseArgs({
            localeDefinitions: [{ code: 'ja-JP', enabled: false, readiness: 'ui-ready', switchable: true, indexable: false }],
        })).issues).toContain('ja-JP 未启用（enabled=false），不能作为试点')

        const seoReady = evaluateSeoReadyPilot(baseArgs({
            localeDefinitions: [{ code: 'ja-JP', enabled: true, readiness: 'seo-ready', switchable: true, indexable: false }],
        }))
        expect(seoReady.ok).toBe(false)
        expect(seoReady.issues.some((issue) => issue.includes('试点候选必须为 ui-ready'))).toBe(true)

        const indexed = evaluateSeoReadyPilot(baseArgs({
            localeDefinitions: [{ code: 'ja-JP', enabled: true, readiness: 'ui-ready', switchable: true, indexable: true }],
        }))
        expect(indexed.issues.some((issue) => issue.includes('indexable=true'))).toBe(true)

        const notSwitchable = evaluateSeoReadyPilot(baseArgs({
            localeDefinitions: [{ code: 'ja-JP', enabled: true, readiness: 'ui-ready', switchable: false, indexable: false }],
        }))
        expect(notSwitchable.issues.some((issue) => issue.includes('switchable=false'))).toBe(true)
    })

    it('拒绝缺少台账 / nativeReview=true 的候选', () => {
        expect(evaluateSeoReadyPilot(baseArgs({ provenance: { locales: {} } })).issues)
            .toContain('ja-JP 缺少译文台账条目（非 seo-ready 启用语言必须登记）')

        const reviewed = evaluateSeoReadyPilot(baseArgs({
            provenance: { locales: { 'ja-JP': { readiness: 'ui-ready', nativeReview: true } } },
        }))
        expect(reviewed.ok).toBe(false)
        expect(reviewed.issues.some((issue) => issue.includes('nativeReview 应为 false'))).toBe(true)
    })

    it('拒绝台账 readiness 不一致与模块多出', () => {
        const wrongReadiness = evaluateSeoReadyPilot(baseArgs({
            provenance: { locales: { 'ja-JP': { readiness: 'draft', nativeReview: false } } },
        }))
        expect(wrongReadiness.ok).toBe(false)
        expect(wrongReadiness.issues.some((issue) => issue.includes('台账 readiness 应为 ui-ready，实际为 draft'))).toBe(true)

        const extraModule = evaluateSeoReadyPilot(baseArgs({ targetModuleNames: [...MODULES, 'extra'] }))
        expect(extraModule.issues.some((issue) => issue.includes('多出 extra'))).toBe(true)
    })

    it('拒绝模块缺失 / 跨模块重复键 / 键缺失或多出', () => {
        const missingModule = evaluateSeoReadyPilot(baseArgs({ targetModuleNames: ['app'] }))
        expect(missingModule.issues.some((issue) => issue.includes('缺少 common'))).toBe(true)

        const duplicate = evaluateSeoReadyPilot(baseArgs({ duplicateKeys: ['app.title'] }))
        expect(duplicate.issues).toContain('ja-JP 存在跨模块重复键：app.title')

        const missingKey = evaluateSeoReadyPilot(baseArgs({
            targetFlat: new Map([['app.title', 'Caomei Auth'], ['app.greeting', 'Hello, {name}']]),
        }))
        expect(missingKey.issues.some((issue) => issue.includes('缺少 1 个键（示例：common.cancel）'))).toBe(true)

        const extraKey = evaluateSeoReadyPilot(baseArgs({
            targetFlat: new Map([
                ['app.title', 'Caomei Auth'],
                ['app.greeting', 'Hello, {name}'],
                ['common.cancel', 'Cancel'],
                ['common.extra', 'Extra'],
            ]),
        }))
        expect(extraKey.issues.some((issue) => issue.includes('多出 1 个键（示例：common.extra）'))).toBe(true)
    })

    it('拒绝占位符漂移与 TODO 占位值', () => {
        const placeholder = evaluateSeoReadyPilot(baseArgs({
            targetFlat: new Map([
                ['app.title', 'Caomei Auth'],
                ['app.greeting', 'Hello, {user}'],
                ['common.cancel', 'Cancel'],
            ]),
        }))
        expect(placeholder.issues.some((issue) => issue.includes('占位符不一致：app.greeting'))).toBe(true)

        const todo = evaluateSeoReadyPilot(baseArgs({
            targetFlat: new Map([
                ['app.title', 'Caomei Auth'],
                ['app.greeting', 'Hello, {name}'],
                ['common.cancel', 'TODO: Cancel'],
            ]),
        }))
        expect(todo.issues.some((issue) => issue.includes('仍有 1 个 TODO/FIXME/TBD 占位值'))).toBe(true)
    })
})

describe('parseLocaleArg', () => {
    it('支持 --locale <code> 与 --locale=<code> 两种写法', () => {
        expect(parseLocaleArg(['--locale', 'ja-JP'])).toBe('ja-JP')
        expect(parseLocaleArg(['--locale=zh-TW'])).toBe('zh-TW')
        expect(parseLocaleArg(['--locale', 'ja-JP', '--locale=zh-TW'])).toBe('ja-JP')
        expect(parseLocaleArg(['--help'])).toBeUndefined()
        expect(parseLocaleArg([])).toBeUndefined()
    })
})
