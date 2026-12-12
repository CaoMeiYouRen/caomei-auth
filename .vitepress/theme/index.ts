import type { Theme } from 'vitepress'
import defaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'

/**
 * VitePress 主题配置扩展：`pageMap` 由 `.vitepress/config.ts` 从
 * `docs/i18n/translation.md` 解析后注入，供自定义语言切换器使用（阶段 34 M3.1）。
 *
 * VitePress 公开的增强点就是 `DefaultTheme.Config` 命名空间；ESLint 的
 * `no-namespace` 不适用于这种第三方类型契约。
 */
/* eslint-disable @typescript-eslint/no-namespace -- VitePress 的公开类型增强点 */
declare module 'vitepress' {
    namespace DefaultTheme {
        interface Config {
            pageMap?: { zh: string, en: string }[]
        }
    }
}
/* eslint-enable @typescript-eslint/no-namespace */

export default {
    extends: defaultTheme,
    Layout,
} satisfies Theme
