import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import {
    diffFlatKeys,
    diffPlaceholders,
    formatList,
    loadLocaleMessages,
    loadLocaleRegistry,
    localeModulesPath,
    parseJson,
    provenancePath,
} from './lib/locale-data.mjs'

/**
 * `seo-ready` 单语试点只读预检（阶段 41 M4.2）。
 *
 * 在母语审校（M4.3）之前验证候选语言满足机械前置：已启用、`ui-ready`、不可索引、
 * 台账 `nativeReview=false`、18 模块齐全、键集合与占位符同源、无 TODO。脚本不修改
 * Registry / 台账 / SEO 状态，也不会把语言升级为 `seo-ready`；母语审校与放量仍需
 * 用户明确授权并独立提交（见 docs/design/governance/2026-12-20-seo-ready-pilot.md）。
 */

/**
 * 纯函数：评估单个候选语言是否具备进入 seo-ready 试点的自动化前置。
 *
 * @param {object} options
 * @param {string} options.localeCode 候选语言码
 * @param {readonly { code: string, enabled: boolean, readiness: string, switchable: boolean, indexable: boolean }[]} options.localeDefinitions
 * @param {readonly string[]} options.localeModules 项目 18 模块名称
 * @param {readonly string[]} options.targetModuleNames 候选语言实际存在的模块名
 * @param {unknown} options.provenance 台账对象
 * @param {Map<string, unknown>} options.baseFlat zh-CN 拍平后的键值
 * @param {Map<string, unknown>} options.targetFlat 候选语言拍平后的键值
 * @param {readonly string[]} [options.duplicateKeys] 候选语言 JSON 内部重复键
 * @returns {{ ok: boolean, issues: string[], summary: { locale: string, modules: number, keys: number } }}
 */
export function evaluateSeoReadyPilot({
    localeCode,
    localeDefinitions,
    localeModules,
    targetModuleNames,
    provenance,
    baseFlat,
    targetFlat,
    duplicateKeys = [],
}) {
    const issues = []
    const definition = localeDefinitions.find((item) => item.code === localeCode)
    if (!definition) {
        issues.push(`${localeCode} 未在 Locale Registry 中登记`)
    } else {
        if (definition.enabled !== true) {
            issues.push(`${localeCode} 未启用（enabled=false），不能作为试点`)
        }
        if (definition.readiness !== 'ui-ready') {
            issues.push(`${localeCode} 当前 readiness 为 ${definition.readiness}，试点候选必须为 ui-ready`)
        }
        if (definition.switchable !== true) {
            issues.push(`${localeCode} 当前不可切换（switchable=false）`)
        }
        if (definition.indexable !== false) {
            issues.push(`${localeCode} 当前 indexable=true；ui-ready 候选不得已进入索引，请先核对 Registry`)
        }
    }

    const entry = provenance && typeof provenance === 'object' && !Array.isArray(provenance)
        ? provenance.locales?.[localeCode]
        : undefined
    if (!entry || typeof entry !== 'object') {
        issues.push(`${localeCode} 缺少译文台账条目（非 seo-ready 启用语言必须登记）`)
    } else {
        if (entry.readiness !== 'ui-ready') {
            issues.push(`${localeCode} 台账 readiness 应为 ui-ready，实际为 ${String(entry.readiness)}`)
        }
        if (entry.nativeReview !== false) {
            issues.push(`${localeCode} 仍是机翻候选，台账 nativeReview 应为 false（母语审校尚未完成）`)
        }
    }

    const expectedModules = [...localeModules].sort()
    const actualModules = [...targetModuleNames].sort()
    const missingModules = expectedModules.filter((name) => !actualModules.includes(name))
    const extraModules = actualModules.filter((name) => !expectedModules.includes(name))
    if (missingModules.length > 0 || extraModules.length > 0) {
        issues.push(`${localeCode} 模块集合不完整：缺少 ${missingModules.join(', ') || '无'}；多出 ${extraModules.join(', ') || '无'}`)
    }

    if (duplicateKeys.length > 0) {
        issues.push(`${localeCode} 存在跨模块重复键：${duplicateKeys.join(', ')}`)
    }

    const { missing, extra } = diffFlatKeys(baseFlat, targetFlat)
    if (missing.length > 0) {
        issues.push(`${localeCode} 缺少 ${missing.length} 个键（示例：${missing.slice(0, 5).join(', ')}）`)
    }
    if (extra.length > 0) {
        issues.push(`${localeCode} 多出 ${extra.length} 个键（示例：${extra.slice(0, 5).join(', ')}）`)
    }

    for (const diff of diffPlaceholders(baseFlat, targetFlat)) {
        issues.push(`${localeCode} 占位符不一致：${diff.key}（缺少 ${diff.missing.join(', ') || '无'}；多出 ${diff.extra.join(', ') || '无'}）`)
    }

    const todoKeys = [...targetFlat.entries()]
        .filter(([, value]) => typeof value === 'string' && /^\s*(?:TODO|FIXME|TBD)\b/u.test(value))
        .map(([key]) => key)
    if (todoKeys.length > 0) {
        issues.push(`${localeCode} 仍有 ${todoKeys.length} 个 TODO/FIXME/TBD 占位值（示例：${todoKeys.slice(0, 5).join(', ')}）`)
    }

    return {
        ok: issues.length === 0,
        issues,
        summary: { locale: localeCode, modules: actualModules.length, keys: targetFlat.size },
    }
}

export function parseLocaleArg(argv) {
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index]
        if (arg === '--locale') {
            return argv[index + 1]
        }
        if (arg.startsWith('--locale=')) {
            return arg.slice('--locale='.length)
        }
    }
    return undefined
}

function printUsage(localeRegistry, stream = console.error) {
    const candidates = localeRegistry.filter((locale) => locale.enabled && locale.readiness === 'ui-ready').map((locale) => locale.code)
    stream('用法：pnpm i18n:check-seo-ready-pilot --locale <code>')
    stream(`当前 ui-ready 候选：${candidates.join(', ')}`)
}

async function main() {
    const argv = process.argv.slice(2)
    const { LOCALE_REGISTRY } = await loadLocaleRegistry()
    if (argv.includes('--help') || argv.includes('-h')) {
        printUsage(LOCALE_REGISTRY, console.log)
        return
    }
    const localeCode = parseLocaleArg(argv)
    if (!localeCode) {
        printUsage(LOCALE_REGISTRY)
        process.exitCode = 1
        return
    }
    /* 先确认语言码在 Registry 中登记，再读取语言包，避免未登记代码只报 ENOENT */
    if (!LOCALE_REGISTRY.some((locale) => locale.code === localeCode)) {
        console.error(`[i18n] ${localeCode} 未在 Locale Registry 中登记`)
        process.exitCode = 1
        return
    }

    const { LOCALE_MESSAGE_MODULES } = await import(pathToFileURL(localeModulesPath).href)
    const provenance = parseJson(await readFile(provenancePath, 'utf8'), provenancePath)
    const base = await loadLocaleMessages('zh-CN')
    let target
    try {
        target = await loadLocaleMessages(localeCode)
    } catch (error) {
        console.error(`[i18n] 无法读取 ${localeCode} 语言包：${error instanceof Error ? error.message : String(error)}`)
        process.exitCode = 1
        return
    }

    const result = evaluateSeoReadyPilot({
        localeCode,
        localeDefinitions: LOCALE_REGISTRY,
        localeModules: LOCALE_MESSAGE_MODULES,
        targetModuleNames: target.files.map((file) => file.replace(/\.json$/u, '')),
        provenance,
        baseFlat: base.flat,
        targetFlat: target.flat,
        duplicateKeys: target.duplicates.map((item) => item.key),
    })

    if (result.ok) {
        console.log(`[i18n] ${localeCode} 通过 seo-ready 试点自动化预检：${result.summary.modules} 模块 / ${result.summary.keys} 键；仍待母语审校与 SEO 放量授权`)
        return
    }

    console.error(`[i18n] ${localeCode} 未通过 seo-ready 试点自动化预检（${result.issues.length} 项）：`)
    console.error(formatList(result.issues))
    process.exitCode = 1
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main().catch((error) => {
        console.error(`[i18n] seo-ready 试点预检失败：${error instanceof Error ? error.message : String(error)}`)
        process.exitCode = 1
    })
}
