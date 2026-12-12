# 2026-12-12 阶段 35 M4 证据：8 语就绪度验收

> **状态**：fr-FR / de-DE 已按 `ui-ready` 启用，与既有 6 语组成 8 语；ru-RU / pt-BR 仍为 `draft`。
> **范围**：切换器、运行时 loader、邮件消息表、fallback、noindex 与 SEO 过滤口径。
> **决策**：[D186 / D187 / D188](./2026-12-12-phase35-registration.md#2-决策记录2026-12-12)。

## 1. 语言矩阵

| 语言 | enabled | readiness | switchable | indexable | fallback | reviewLevel | nativeReview |
| :--- | :-: | :--- | :-: | :-: | :--- | :--- | :-: |
| zh-CN | ✅ | `seo-ready` | ✅ | ✅ | zh-CN | —（不登记台账） | — |
| en-US | ✅ | `seo-ready` | ✅ | ✅ | en-US → zh-CN | —（不登记台账） | — |
| zh-TW | ✅ | `ui-ready` | ✅ | ❌ | zh-TW → zh-CN → en-US | `machine+glossary` | false |
| ja-JP | ✅ | `ui-ready` | ✅ | ❌ | ja-JP → en-US → zh-CN | `machine` | false |
| ko-KR | ✅ | `ui-ready` | ✅ | ❌ | ko-KR → en-US → zh-CN | `machine` | false |
| es-ES | ✅ | `ui-ready` | ✅ | ❌ | es-ES → en-US → zh-CN | `machine+glossary` | false |
| fr-FR | ✅ | `ui-ready` | ✅ | ❌ | fr-FR → en-US → zh-CN | `machine+glossary` | false |
| de-DE | ✅ | `ui-ready` | ✅ | ❌ | de-DE → en-US → zh-CN | `machine+glossary` | false |
| ru-RU | ❌ | `draft` | ❌ | ❌ | ru-RU → en-US → zh-CN | —（未登记） | — |
| pt-BR | ❌ | `draft` | ❌ | ❌ | pt-BR → en-US → zh-CN | —（未登记） | — |

> 台账字段以 `i18n/translation-provenance.json` 为准：ui-ready 语言 18 模块均在 `pendingModules`，`reviewedModules=[]`。

## 2. 验证项

| 项 | 结果 |
| :--- | :--- |
| Registry | `ENABLED_LOCALE_CODES` 8 项；`LOCALE_CODES` 仍 10 项 |
| 切换器 | 视觉用例列出 8 项（简体中文 / English / 繁體中文 / 日本語 / 한국어 / Español / Deutsch / Français）；es-ES / fr-FR / de-DE 切换后保持 noindex |
| 运行时 loader | `localeModuleImporters` 覆盖 8 语；`isEnabledLocaleModulePath` 放行 es-ES / fr-FR / de-DE |
| 邮件 | `EMAIL_MESSAGE_LOCALES` 覆盖 8 语；fr-FR `Bonjour !`、de-DE `Hallo!` 命中，不回退中文 |
| fallback | 8 语识别；ru-RU / pt-BR 仍按未识别回退默认语言（测试改用 ru-RU 作为未启用样本） |
| SEO | 仅 zh-CN / en-US 的 `hreflang` / sitemap / `og:locale` 放行；6 个 `ui-ready` 语言不进入 |
| i18n 门禁 | `pnpm i18n:check` 通过（8 语启用 / 10 目录 / 每语 1810 键） |
| message catalog | 启用语言不得残留 `TODO:`；8 语全部通过 |
| 单测 | locale-registry / use-caomei-locale / caomei-locale / runtime-loader / email / seo / locale-parity 定向通过 |

## 3. 后续启用清单（ru-RU / pt-BR）

启用下一语言时必须同步：① `tests/i18n/placeholder-locales.spec.ts` 与 `scripts/i18n/scaffold-placeholder-locales.mjs`；② `tests/unit/server/i18n-request-locale.spec.ts` / `oauth-entry.spec.ts` 的未启用样本（已改为从 Registry 派生，无需手改）；③ 切换器 / loader / 邮件 / SEO / caomei locale 测试；④ `i18n/translation-provenance.json` 条目；⑤ `docs/standards/i18n.md` 与 `ui-validator` 语言清单；⑥ 视觉长度补验。

## 4. 已知边界

- **视觉长度**：fr-FR / de-DE 复合词明显长于英语；未新增专属截图基线。发版前应至少人工核对 375px / 1440px 的登录、注册、2FA、Admin 表格与语言切换器；CI 的 `localized-core` 仅覆盖切换器列表与 noindex。`playwright test --list` 已确认 spec 可解析（14 用例，含 8 语切换器）。
- **母语审校**：fr-FR / de-DE 仍为 `machine+glossary`、`nativeReview=false`，不得升级 `seo-ready`。
- **ru-RU / pt-BR**：保持 `TODO:` 占位与 `draft`，阶段 36 处理。
