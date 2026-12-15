# 2026-12-15 阶段 38 M5.1 13 语就绪度验收

> **状态**：验收通过（13 语启用；仅 zh-CN / en-US 可索引；4 语保持停用占位）。
> **范围**：阶段 38 M5.1；前置 M2.3（id-ID 启用）、M3.3（vi-VN 启用）、M4.3（tr-TR 启用）。
> **证据**：`pnpm i18n:check`、`tests/i18n/locale-readiness.spec.ts`、`tests/visual/baseline/localized-overflow.visual.spec.ts`、`tests/visual/baseline/localized-core.visual.spec.ts`、`tests/unit/components/language-switcher.spec.ts`。
> **视觉环境**：Playwright 1.65.1 容器（`mcr.microsoft.com/playwright:v1.65.1-noble`），生产构建 + `VISUAL_HARNESS=1` 固定时钟与夹具库。

## 1. 验收项与结果

| 项 | 口径 | 结果 | 证据 |
| :--- | :--- | :--- | :--- |
| 语言清单 | 13 语 `enabled` / `switchable`；4 语（it-IT / nl-NL / pl-PL / th-TH）保持 `draft` 占位 | 通过 | `LOCALE_REGISTRY` / `tests/i18n/locale-readiness.spec.ts` / `tests/unit/i18n/locale-registry.spec.ts` |
| 键与占位符 | 每语 18 模块 / 1810 键；无 `TODO:` / CJK；占位符与 zh-CN 同构 | 通过 | `pnpm i18n:check` / `tests/i18n/locale-readiness.spec.ts` |
| 切换器与 caomei-ui 注册 | 按 Registry 顺序列出 13 语（含 Bahasa Indonesia / Türkçe / Tiếng Việt）；caomei-ui 映射与加载器覆盖全部 17 码，运行期仅注册启用语言 | 通过 | `tests/unit/components/language-switcher.spec.ts` + `tests/unit/composables/use-caomei-locale.spec.ts` + `tests/unit/plugins/caomei-locale.spec.ts` + `localized-core.visual.spec.ts`（14/14） |
| 运行时 loader | 13 语懒加载模块均有 importer，4 语停用语言与 core / server 模块排除 | 通过 | `tests/i18n/runtime-loader.spec.ts` / `tests/unit/i18n/locale-runtime-loader.spec.ts` |
| 邮件 | `EMAIL_MESSAGE_LOCALES` 覆盖 13 语，id-ID / vi-VN / tr-TR 命中各自文案 | 通过 | `tests/unit/server/email-i18n.spec.ts` |
| fallback | 13 语 `fallbackChain` 以自身开头、其余项均指向启用语言；停用语言仍登记 `自身 -> en-US -> zh-CN` | 通过 | `tests/i18n/locale-readiness.spec.ts` / `tests/i18n/locale-parity-disabled.spec.ts` |
| 索引口径 | 仅 zh-CN / en-US 进入 sitemap / hreflang / `og:locale`；其余 `noindex` | 通过 | `tests/unit/utils/shared/seo.spec.ts` + `tests/i18n/locale-readiness.spec.ts` |
| 术语口径 | 2FA 备份码 / 独立恢复码 13 语不混用 | 通过 | `tests/unit/i18n/two-factor-terminology.spec.ts`（26 例） |
| 4 语停用占位门禁 | it-IT / nl-NL / pl-PL / th-TH 18 模块 `TODO:` 占位与键同构、未启用且无结构错误 | 通过 | `tests/i18n/placeholder-locales.spec.ts` / `tests/i18n/locale-parity-disabled.spec.ts` |
| 长文案溢出 | ru / pt / id / vi / tr 在 390 / 1440 的登录、注册、SSO 登录与 Admin 用户 / 应用 / SSO 表格无横向溢出，且 Admin 表格数据行可见 | 通过（60/60） | `tests/visual/baseline/localized-overflow.visual.spec.ts` |
| 质量门 | `pnpm lint` / `pnpm lint:css` / `pnpm typecheck` / `pnpm docs:anchors` / `pnpm planning:check` / `pnpm lint:md:check` | 通过 | 本批本地执行记录 |

## 2. 新增语言验收

- id-ID / vi-VN / tr-TR 在 390 / 1440 视口下覆盖登录、注册、SSO 登录与 Admin 用户 / 应用 / SSO 三张表（每语 6 路由 × 2 视口 = 12 例，共新增 36 例），全部通过；未发现需要新改样式的溢出点。
- 三语同时断言 `html[lang]` 与页面 `meta[name="robots"]` 为 `noindex`，避免 ui-ready 语言误入索引。
- 复用既有 zh-CN / en-US / zh-TW / ja-JP / ko-KR 等像素基线；本批不新增新语像素基线。

## 3. 已知边界

- id-ID / vi-VN / tr-TR 及既有 ui-ready 语言仍为 `machine+glossary`、`nativeReview=false`、`ui-ready`；本次不升级 `seo-ready`，不做母语审校。
- 溢出矩阵覆盖登录 / 注册 / SSO 登录与 Admin 三张表，不含全部 19 页；母语审校或后续批次再扩面。
- 其余 4 语（it-IT / nl-NL / pl-PL / th-TH）保持停用占位骨架，不进入路由 / 切换器 / 索引，待后续批次授权。
