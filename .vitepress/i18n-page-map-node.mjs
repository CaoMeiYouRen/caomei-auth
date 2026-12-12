/**
 * 构建期页面映射加载器（阶段 34 M3.1）。
 *
 * 单独放在 `.mjs` 中，避免 `config.ts` 直接依赖 Node 类型（VitePress 配置不进入
 * Nuxt 的 typecheck 程序）；浏览器侧只使用纯函数模块 `i18n-page-map.mjs`。
 */
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parsePageMap } from './i18n-page-map.mjs'

const TRANSLATION_FILE = resolve(dirname(fileURLToPath(import.meta.url)), '../docs/i18n/translation.md')

/**
 * 读取并解析 `docs/i18n/translation.md` 的页面映射表。
 *
 * 解析失败时直接抛出，让 `docs:build` 在构建期失败，而不是把错误留到运行期。
 *
 * @returns {Array<{zh: string, en: string}>}
 */
export function loadPageMap() {
    return parsePageMap(readFileSync(TRANSLATION_FILE, 'utf8'))
}
