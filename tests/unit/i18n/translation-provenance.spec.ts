import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { provenancePath } from '../../../scripts/i18n/lib/locale-data.mjs'
import { TRANSLATION_BATCH_MODULES, TRANSLATION_POLICY, validateTranslationProvenance } from '../../../scripts/i18n/lib/translation-provenance.mjs'
import { LOCALE_MESSAGE_MODULES } from '@/i18n/config/locale-modules'
import { LOCALE_REGISTRY } from '@/i18n/config/locale-registry'

/**
 * 译文台账消费方（阶段 14 M2.1）：台账条目集合、模块名、readiness 与 nativeReview
 * 必须与 Registry 对齐。
 */

const localeModules = ['app', 'common']
type LocaleDefinition = { code: string, readiness: string, enabled: boolean }
type TranslationPolicyFixture = {
    batchSize: number
    batchOrder: readonly string[]
    uiReadyRequiresNativeReview: boolean
    seoReadyRequiresNativeReview: boolean
    glossaryPath: string
}

const jaDefinition: LocaleDefinition[] = [{ code: 'ja-JP', readiness: 'ui-ready', enabled: true }]

function entry(overrides: Record<string, unknown> = {}) {
    return {
        source: '机器翻译 draft',
        reviewLevel: 'machine',
        updatedAt: '2026-11-30',
        nativeReview: false,
        readiness: 'ui-ready',
        reviewedModules: ['app'],
        pendingModules: ['common'],
        ...overrides,
    }
}

function policyFixture(): TranslationPolicyFixture {
    return {
        ...TRANSLATION_POLICY,
        batchOrder: [...TRANSLATION_POLICY.batchOrder],
    }
}

function validate(provenance: unknown, definitions: LocaleDefinition[] = jaDefinition, policy: TranslationPolicyFixture = policyFixture()) {
    /* 每条用例默认带合法 policy，单独用 rawValidate 覆盖 policy 分支 */
    const withPolicy = provenance && typeof provenance === 'object' && !Array.isArray(provenance) && !('policy' in provenance)
        ? { policy: policyFixture(), ...provenance }
        : provenance
    return validateTranslationProvenance({ provenance: withPolicy, localeModules, localeDefinitions: definitions, policy })
}

function rawValidate(provenance: unknown, definitions: LocaleDefinition[] = jaDefinition, policy: TranslationPolicyFixture = policyFixture()) {
    return validateTranslationProvenance({ provenance, localeModules, localeDefinitions: definitions, policy })
}

describe('译文台账校验', () => {
    it('模块名、readiness 与 nativeReview 一致时不报错', () => {
        expect(validate({ locales: { 'ja-JP': entry() } })).toEqual([])
    })

    it('模块名不在 LOCALE_MESSAGE_MODULES 时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ pendingModules: ['common', 'ghost'] }) } })).toEqual([
            'ja-JP 的模块名不在 LOCALE_MESSAGE_MODULES：ghost',
        ])
    })

    it('readiness 与 Registry 不一致时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ readiness: 'seo-ready' }) } })).toEqual([
            'ja-JP 的 readiness（seo-ready）与 Registry（ui-ready）不一致',
        ])
    })

    /* 阶段 21 M4.1：来源 / 审校档位 / 更新时间必须存在且格式合法 */
    it('source 缺失或为空时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ source: undefined }) } })).toEqual([
            'ja-JP 的 source 必须为非空字符串',
        ])
        expect(validate({ locales: { 'ja-JP': entry({ source: '   ' }) } })).toEqual([
            'ja-JP 的 source 必须为非空字符串',
        ])
    })

    it('reviewLevel 不在枚举内时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ reviewLevel: 'draft' }) } })).toEqual([
            'ja-JP 的 reviewLevel 非法（draft）：允许 machine、machine+glossary',
        ])
    })

    it('updatedAt 格式或日历非法时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ updatedAt: '2026/11/30' }) } })).toEqual([
            'ja-JP 的 updatedAt 必须为 YYYY-MM-DD',
        ])
        expect(validate({ locales: { 'ja-JP': entry({ updatedAt: '2026-02-30' }) } })).toEqual([
            'ja-JP 的 updatedAt 不是有效日期（2026-02-30）',
        ])
    })

    it('nativeReview 非布尔时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ nativeReview: 'no' }) } })).toEqual([
            'ja-JP 的 nativeReview 必须为布尔值',
        ])
    })

    it('模块并集未覆盖全集时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ pendingModules: [] }) } })).toEqual([
            'ja-JP 的 reviewedModules ∪ pendingModules 未覆盖：common',
        ])
    })

    it('同一模块同时出现在已审校与待审校时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ pendingModules: ['app', 'common'] }) } })).toEqual([
            'ja-JP 的模块同时出现在 reviewedModules 与 pendingModules：app',
        ])
    })

    it('非 seo-ready 的启用语言漏登记时报错', () => {
        expect(validate({ locales: {} })).toEqual([
            'ja-JP 是非 seo-ready 启用语言，必须在台账登记',
        ])
    })

    it('已 seo-ready 或未启用的语言不应登记', () => {
        const definitions = [
            ...jaDefinition,
            { code: 'zh-CN', readiness: 'seo-ready', enabled: true },
            { code: 'de-DE', readiness: 'draft', enabled: false },
        ]
        const errors = validate({
            locales: {
                'ja-JP': entry(),
                'zh-CN': entry({ readiness: 'seo-ready' }),
                'de-DE': entry({ readiness: 'draft' }),
            },
        }, definitions)

        expect(errors).toEqual([
            'zh-CN 已为 seo-ready，不应登记在台账',
            'de-DE 未启用，不应登记在台账',
        ])
    })

    it('未登记语言与非法条目分别报错', () => {
        expect(validate({ locales: { 'xx-XX': entry() } }, [])).toEqual(['xx-XX 未在 Locale Registry 中登记'])
        expect(validate({ locales: { 'ja-JP': null } })).toEqual(['ja-JP 的台账条目不是对象'])
        expect(validate({ locales: { 'ja-JP': { ...entry(), reviewedModules: 'app' } } })).toEqual([
            'ja-JP 的 reviewedModules / pendingModules 必须为数组',
        ])
    })

    it('缺少 locales 对象或形态非法时报错', () => {
        expect(validate({})).toEqual(['台账缺少 locales 对象'])
        expect(validate(null)).toEqual(['台账缺少 locales 对象'])
        expect(validate({ locales: [] })).toEqual(['台账的 locales 必须是对象'])
    })

    it('缺少 policy 或策略值不一致时报错', () => {
        expect(rawValidate({ locales: {} })).toEqual(['台账缺少 policy 对象（翻译批次与启用口径）'])
        expect(rawValidate({ policy: { ...policyFixture(), batchSize: 4 }, locales: {} })).toEqual([
            '台账 policy.batchSize 与策略不一致（应为 6）',
        ])
        expect(rawValidate({
            policy: { ...policyFixture(), batchOrder: ['core', 'business'] },
            locales: {},
        })).toEqual([
            '台账 policy.batchOrder 与策略不一致（应为 ["core","business","admin"]）',
        ])
        expect(rawValidate({
            policy: { ...policyFixture(), uiReadyRequiresNativeReview: true, seoReadyRequiresNativeReview: false },
            locales: {},
        })).toEqual([
            '台账 policy.uiReadyRequiresNativeReview 与策略不一致（应为 false）',
            '台账 policy.seoReadyRequiresNativeReview 与策略不一致（应为 true）',
        ])
    })

    it('policy 要求 ui-ready 母语审校时，nativeReview=false 必须失败', () => {
        const policy = { ...policyFixture(), uiReadyRequiresNativeReview: true }
        expect(rawValidate({
            policy,
            locales: { 'ja-JP': entry() },
        }, jaDefinition, policy)).toEqual(['ja-JP 的 policy.uiReadyRequiresNativeReview=true 要求 nativeReview=true'])
    })

    it('nativeReview=true 与待审校模块同时存在时报错', () => {
        expect(validate({ locales: { 'ja-JP': entry({ nativeReview: true }) } })).toEqual([
            'ja-JP 的 nativeReview=true 要求 pendingModules 为空（待审校模块不应标为已审校）',
        ])
    })

    it('当前台账与 Registry / 模块表一致', () => {
        const provenance = JSON.parse(readFileSync(provenancePath, 'utf8'))

        expect(validateTranslationProvenance({
            provenance,
            localeModules: LOCALE_MESSAGE_MODULES,
            localeDefinitions: LOCALE_REGISTRY,
        })).toEqual([])
    })
})

describe('翻译策略文档锚点', () => {
    it('policy.glossaryPath 的标题存在于 translation.md', () => {
        const markdown = readFileSync(resolve(__dirname, '../../../docs/i18n/translation.md'), 'utf8')
        expect(markdown).toContain('## 8. Glossary for UI messages')
        expect(TRANSLATION_POLICY.glossaryPath).toContain('#8-glossary-for-ui-messages')
    })
})

describe('翻译批次模块清单', () => {
    it('三批并集覆盖全部模块且每批 6 个、批次内不重复', () => {
        const batches = TRANSLATION_POLICY.batchOrder.map((name) => TRANSLATION_BATCH_MODULES[name as keyof typeof TRANSLATION_BATCH_MODULES])
        const all = batches.flat()

        expect(batches.map((batch) => batch.length)).toEqual([6, 6, 6])
        expect(all).toHaveLength(LOCALE_MESSAGE_MODULES.length)
        expect(new Set(all)).toEqual(new Set(LOCALE_MESSAGE_MODULES))
        for (const batch of batches) {
            expect(new Set(batch).size).toBe(batch.length)
        }
    })
})
