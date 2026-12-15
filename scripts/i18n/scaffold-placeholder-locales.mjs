import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { loadLocaleRegistry } from './lib/locale-data.mjs'

/**
 * 未启用语言的占位骨架生成器（阶段 20 D76）。
 *
 * 目的：让 `i18n/locales/<locale>/` 具备与默认语言**完全同构**的键骨架，便于后续
 * 按语言接入翻译，同时**不产出机器翻译**：所有叶子值统一为 `TODO: ` + en-US 文案，
 * 一眼可辨「未翻译」。
 *
 * 为什么以 en-US 为值来源而不是 zh-CN：占位文件里混入中文会让「未翻译检测」与
 * 非 CJK 语言的审计产生歧义；英文至少可作为临时回退阅读，但仍带 `TODO: ` 前缀，
 * 不会被误当作已翻译内容。
 *
 * 用法：`pnpm i18n:scaffold-placeholders`（或 `node scripts/i18n/scaffold-placeholder-locales.mjs`）
 * - 目标语言从 Locale Registry 读取：默认只处理 `enabled !== true` 的语言；
 * - 已启用的语言默认跳过（避免把真实译文覆盖成占位），确有需要时加 `--force`；
 * - 已存在的文件会被覆盖，键顺序以默认语言为准（输出不含时间戳，可重复执行）；
 * - 不修改 Registry、不登记 provenance、不启用语言。
 */

export const PLACEHOLDER_PREFIX = 'TODO: '

const DEFAULT_LOCALE = 'zh-CN'
const VALUE_SOURCE_LOCALE = 'en-US'

/** 兜底目标语言：Registry 读取失败时使用（阶段 38 M2 起 id-ID 已启用，剩 6 个停用占位语言） */
export const TARGET_LOCALES = ['it-IT', 'nl-NL', 'pl-PL', 'th-TH', 'tr-TR', 'vi-VN']

function readJson(file) {
    return JSON.parse(readFileSync(file, 'utf8'))
}

function isPlainObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * 以默认语言的结构为模板，用 en-US 的值生成占位结构。
 *
 * @param template 默认语言模块（决定键与嵌套结构）
 * @param source 值来源模块（en-US）
 */
export function buildPlaceholder(template, source) {
    if (!isPlainObject(template)) {
        return placeholderValue(template, source)
    }

    const result = {}
    for (const [key, child] of Object.entries(template)) {
        const sourceChild = isPlainObject(source) ? source[key] : undefined
        result[key] = isPlainObject(child)
            ? buildPlaceholder(child, sourceChild)
            : placeholderValue(child, sourceChild)
    }
    return result
}

function placeholderValue(templateValue, sourceValue) {
    const value = typeof sourceValue === 'string' && sourceValue.trim()
        ? sourceValue
        : '(untranslated)'
    /* 占位模板本身若以 `TODO: ` 开头则不再重复前缀 */
    if (typeof value === 'string' && value.startsWith(PLACEHOLDER_PREFIX)) {
        return value
    }
    return `${PLACEHOLDER_PREFIX}${value}`
}

function listModules(localesDir, locale) {
    return readdirSync(resolve(localesDir, locale))
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -'.json'.length))
        .sort()
}

/**
 * 解析目标语言：只取未启用语言；`--force` 才允许覆盖已启用语言（RG-W5）。
 */
export async function resolveTargetLocales(force = false) {
    try {
        const registry = await loadLocaleRegistry()
        const definitions = registry.LOCALE_REGISTRY.map((item) => ({
            code: String(item.code),
            enabled: item.enabled === true,
        }))
        const disabled = definitions.filter((item) => !item.enabled).map((item) => item.code)
        if (force) {
            /* 即使 --force 也不碰默认语言（键模板）与值来源语言（真实译文），否则会把模板/译文覆盖成占位 */
            const protectedCodes = new Set([DEFAULT_LOCALE, VALUE_SOURCE_LOCALE])
            return {
                targets: definitions.map((item) => item.code).filter((code) => !protectedCodes.has(code)),
                skippedEnabled: definitions.filter((item) => item.enabled && protectedCodes.has(item.code)).map((item) => item.code),
            }
        }
        return {
            /* Registry 读取成功时只处理真实停用语言；全部启用时不得回退 TARGET_LOCALES，避免覆盖真实译文 */
            targets: disabled,
            skippedEnabled: definitions.filter((item) => item.enabled).map((item) => item.code),
        }
    } catch (error) {
        console.warn(`[i18n] 无法读取 Locale Registry（${error instanceof Error ? error.message : String(error)}），回退到内置目标语言`)
        return { targets: TARGET_LOCALES, skippedEnabled: [] }
    }
}

async function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const localesDir = resolve(rootDir, 'i18n', 'locales')
    const force = process.argv.includes('--force')
    const { targets, skippedEnabled } = await resolveTargetLocales(force)
    const written = []

    if (skippedEnabled.length > 0) {
        console.log(`[i18n] 跳过已启用语言（避免覆盖真实译文）：${skippedEnabled.join(', ')}；如确需覆盖请加 --force`)
    }

    if (targets.length === 0) {
        console.log('[i18n] 当前没有未启用语言，跳过生成占位骨架')
        return
    }

    for (const locale of targets) {
        const targetDir = resolve(localesDir, locale)
        if (!existsSync(targetDir)) {
            mkdirSync(targetDir, { recursive: true })
        }
        /* 模块清单直接取默认语言目录（与 LOCALE_MESSAGE_MODULES 同源、免维护）：脚本是纯 Node 运行，
         * 不能 import 带 `@` 别名的 TS 常量 */
        for (const moduleName of listModules(localesDir, DEFAULT_LOCALE)) {
            const templatePath = resolve(localesDir, DEFAULT_LOCALE, `${moduleName}.json`)
            const sourcePath = resolve(localesDir, VALUE_SOURCE_LOCALE, `${moduleName}.json`)
            if (!existsSync(templatePath)) {
                throw new Error(`默认语言缺少模块：${templatePath}`)
            }
            const template = readJson(templatePath)
            const source = existsSync(sourcePath) ? readJson(sourcePath) : {}
            const placeholder = buildPlaceholder(template, source)
            writeFileSync(resolve(targetDir, `${moduleName}.json`), `${JSON.stringify(placeholder, null, 4)}\n`, 'utf8')
            written.push(`${locale}/${moduleName}.json`)
        }
    }

    console.log(`[i18n] 已生成占位骨架：${written.length} 个文件（${targets.join(', ')}）`)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    await main()
}
