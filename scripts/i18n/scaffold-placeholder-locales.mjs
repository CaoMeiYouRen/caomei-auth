import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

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
 * 用法：`node scripts/i18n/scaffold-placeholder-locales.mjs`
 * - 只写入 `enabled=false` 的语言（由调用方传入或默认五个目标语言）；
 * - 已存在的文件会被覆盖，键顺序以默认语言为准；
 * - 不修改 Registry、不登记 provenance、不启用语言。
 */

export const PLACEHOLDER_PREFIX = 'TODO: '

const DEFAULT_LOCALE = 'zh-CN'
const VALUE_SOURCE_LOCALE = 'en-US'

export const TARGET_LOCALES = ['es-ES', 'fr-FR', 'de-DE', 'ru-RU', 'pt-BR']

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

function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const localesDir = resolve(rootDir, 'i18n', 'locales')
    const written = []

    for (const locale of TARGET_LOCALES) {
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

    console.log(`[i18n] 已生成占位骨架：${written.length} 个文件（${TARGET_LOCALES.join(', ')}）`)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main()
}
