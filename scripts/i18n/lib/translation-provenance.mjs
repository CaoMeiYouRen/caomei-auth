/**
 * 译文台账校验（口径见 docs/standards/i18n.md §5.1）。
 *
 * 台账 `i18n/translation-provenance.json` 记录非 seo-ready 启用语言的译文来源与审校状态；
 * 本模块把「台账条目集合」与「登记字段」同时对齐 Registry / 模块表，供 `pnpm i18n:check` 调用。
 * 阶段 21 M4.1 起 `source` / `reviewLevel` / `updatedAt` 为必填：缺失或格式错会直接失败，
 * 避免台账长期只靠人工自觉。
 */

/**
 * 允许的译文审校档位（阶段 21 M4.1）。新增档位必须同步 docs/standards/i18n.md §5.1 与单测。
 * - `machine`：纯机器翻译 draft；
 * - `machine+glossary`：机器翻译 + 术语表 / 人工术语校订。
 */
export const REVIEW_LEVELS = ['machine', 'machine+glossary']

/**
 * 翻译批次与启用口径（阶段 34 M4.1 / D181）。
 *
 * 台账与文档共用同一份策略常量：`ui-ready` 允许机翻 + 术语表、`nativeReview=false` 启用；
 * `seo-ready` 仍要求母语审校。批次按「语言 × 6 模块」推进，顺序为 core → business → admin。
 */
/**
 * @typedef {object} TranslationPolicy
 * @property {number} batchSize
 * @property {readonly string[]} batchOrder
 * @property {boolean} uiReadyRequiresNativeReview
 * @property {boolean} seoReadyRequiresNativeReview
 * @property {string} glossaryPath
 */

/** @type {TranslationPolicy} */
export const TRANSLATION_POLICY = Object.freeze({
    batchSize: 6,
    batchOrder: Object.freeze(['core', 'business', 'admin']),
    uiReadyRequiresNativeReview: false,
    seoReadyRequiresNativeReview: true,
    glossaryPath: 'docs/i18n/translation.md#8-glossary-for-ui-messages',
})

/**
 * 三批模块清单（阶段 34 M4.1 / §13.2）。
 *
 * 与 `LOCALE_MESSAGE_MODULES` 的并集必须正好覆盖 18 个模块、批次内不重复；
 * 由 `tests/unit/i18n/translation-provenance.spec.ts` 绑定校验，防止文档批次清单与模块注册表漂移。
 */
export const TRANSLATION_BATCH_MODULES = Object.freeze({
    core: Object.freeze(['app', 'common', 'errors', 'validation', 'auth', 'static']),
    business: Object.freeze(['profile', 'security', 'oauth', 'sso', 'demo', 'email']),
    admin: Object.freeze(['admin', 'admin-users', 'admin-oauth', 'admin-sso', 'admin-logs', 'server-only']),
})

/** `updatedAt` 的严格日历校验：拒绝 2026-02-30 这类格式正确但不存在的日期 */
export function isValidIsoDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) {
        return false
    }
    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(Date.UTC(year, month - 1, day))
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

/**
 * @param {object} options
 * @param {unknown} options.provenance 解析后的台账对象
 * @param {readonly string[]} options.localeModules `LOCALE_MESSAGE_MODULES`
 * @param {readonly { code: string, readiness: string, enabled: boolean }[]} options.localeDefinitions Registry 语言定义
 * @param {TranslationPolicy} [options.policy] 覆盖策略（单测用；默认脚本权威常量）
 * @returns {string[]} 错误清单（空表示通过）
 */
export function validateTranslationProvenance({ provenance, localeModules, localeDefinitions, policy = TRANSLATION_POLICY }) {
    if (!provenance || typeof provenance !== 'object' || !provenance.locales || typeof provenance.locales !== 'object') {
        return ['台账缺少 locales 对象']
    }
    if (Array.isArray(provenance.locales)) {
        return ['台账的 locales 必须是对象']
    }
    if (!provenance.policy || typeof provenance.policy !== 'object' || Array.isArray(provenance.policy)) {
        return ['台账缺少 policy 对象（翻译批次与启用口径）']
    }

    const policyErrors = []
    for (const [key, expected] of Object.entries(policy)) {
        const actual = provenance.policy[key]
        const same = Array.isArray(expected)
            ? Array.isArray(actual) && actual.length === expected.length && actual.every((item, index) => item === expected[index])
            : actual === expected
        if (!same) {
            policyErrors.push(`台账 policy.${key} 与策略不一致（应为 ${JSON.stringify(expected)}）`)
        }
    }
    if (policyErrors.length > 0) {
        return policyErrors
    }

    const moduleSet = new Set(localeModules)
    const definitionByCode = new Map(localeDefinitions.map((locale) => [locale.code, locale]))
    const registeredCodes = Object.keys(provenance.locales)
    const errors = []

    /* 条目集合必须与「非 seo-ready 的启用语言」一致：漏登记与多登记都会静默漂移 */
    const expectedCodes = localeDefinitions
        .filter((locale) => locale.enabled === true && locale.readiness !== 'seo-ready')
        .map((locale) => locale.code)
    for (const code of expectedCodes) {
        if (!registeredCodes.includes(code)) {
            errors.push(`${code} 是非 seo-ready 启用语言，必须在台账登记`)
        }
    }
    const skipCodes = new Set()
    for (const code of registeredCodes) {
        const definition = definitionByCode.get(code)
        if (!definition) {
            continue
        }
        if (definition.enabled !== true) {
            errors.push(`${code} 未启用，不应登记在台账`)
            skipCodes.add(code)
        } else if (definition.readiness === 'seo-ready') {
            errors.push(`${code} 已为 seo-ready，不应登记在台账`)
            skipCodes.add(code)
        }
    }

    for (const code of registeredCodes) {
        const definition = definitionByCode.get(code)
        if (!definition) {
            errors.push(`${code} 未在 Locale Registry 中登记`)
            continue
        }
        if (skipCodes.has(code)) {
            continue
        }

        const entry = provenance.locales[code]
        if (!entry || typeof entry !== 'object') {
            errors.push(`${code} 的台账条目不是对象`)
            continue
        }

        if (typeof entry.source !== 'string' || entry.source.trim().length === 0) {
            errors.push(`${code} 的 source 必须为非空字符串`)
        }
        if (!REVIEW_LEVELS.includes(entry.reviewLevel)) {
            errors.push(`${code} 的 reviewLevel 非法（${String(entry.reviewLevel)}）：允许 ${REVIEW_LEVELS.join('、')}`)
        }
        if (!isValidIsoDate(entry.updatedAt)) {
            const shapeValid = typeof entry.updatedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(entry.updatedAt)
            errors.push(shapeValid
                ? `${code} 的 updatedAt 不是有效日期（${String(entry.updatedAt)}）`
                : `${code} 的 updatedAt 必须为 YYYY-MM-DD`)
        }
        if (typeof entry.nativeReview !== 'boolean') {
            errors.push(`${code} 的 nativeReview 必须为布尔值`)
        }
        if (entry.nativeReview === true && Array.isArray(entry.pendingModules) && entry.pendingModules.length > 0) {
            errors.push(`${code} 的 nativeReview=true 要求 pendingModules 为空（待审校模块不应标为已审校）`)
        }
        if (definition.readiness === 'ui-ready'
            && policy.uiReadyRequiresNativeReview === true
            && entry.nativeReview !== true) {
            errors.push(`${code} 的 policy.uiReadyRequiresNativeReview=true 要求 nativeReview=true`)
        }
        if (entry.readiness !== definition.readiness) {
            errors.push(`${code} 的 readiness（${String(entry.readiness)}）与 Registry（${definition.readiness}）不一致`)
        }
        if (!Array.isArray(entry.reviewedModules) || !Array.isArray(entry.pendingModules)) {
            errors.push(`${code} 的 reviewedModules / pendingModules 必须为数组`)
            continue
        }

        const listedModules = [...new Set([...entry.reviewedModules, ...entry.pendingModules])]
        const unknownModules = listedModules.filter((moduleName) => !moduleSet.has(moduleName))
        if (unknownModules.length > 0) {
            errors.push(`${code} 的模块名不在 LOCALE_MESSAGE_MODULES：${unknownModules.join(', ')}`)
        }

        const overlapModules = entry.reviewedModules.filter((moduleName) => entry.pendingModules.includes(moduleName))
        if (overlapModules.length > 0) {
            errors.push(`${code} 的模块同时出现在 reviewedModules 与 pendingModules：${[...new Set(overlapModules)].join(', ')}`)
        }

        const coveredModules = new Set(listedModules)
        const uncoveredModules = localeModules.filter((moduleName) => !coveredModules.has(moduleName))
        if (uncoveredModules.length > 0) {
            errors.push(`${code} 的 reviewedModules ∪ pendingModules 未覆盖：${uncoveredModules.join(', ')}`)
        }
    }

    return errors
}
