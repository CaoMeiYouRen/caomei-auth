# ui-validator 项目覆盖

> 只写与核心技能默认值的差异；核心判据仍以 [SKILL.md](../../../.github/skills/ui-validator/SKILL.md) 为准。

- 事实源：`docs/design/ui-ux.md`（主题色 / 布局 / 响应式）、`docs/standards/development.md`（caomei-ui 组件约束）、`styles/_theme.scss`（token）、`i18n/config/locale-registry.ts`（语言清单）。
- 断点：768 / 1024；视口矩阵使用 320 / 360 / 390 / 768 / 1024 / 1440 / 1920。
- 语言：启用 `zh-CN` / `en-US` / `zh-TW` / `ja-JP` / `ko-KR`；`de-DE` / `ru-RU` 等为 draft，未启用。长文案基线用 `en-US`，CJK 宽度用 `ja-JP` / `ko-KR`；不要用 `/de-DE/...` 取证据（会 302 回默认语言）。
- 主题：`useColorMode` 把用户选择写成 `html.light` / `html.dark`，规范要求显式选择优先于系统偏好（`styles/_theme.scss` 的 `:root:not(.light)` 模式）。审查必须覆盖「显式 light + 系统 dark」与「显式 dark + 系统 light」。
- 视觉证据：生产构建 + `tests/visual` 固定夹具（`NODE_ENV=test`、`VISUAL_HARNESS=1`、固定时钟）；`pnpm test:visual` / `pnpm test:visual:update` 只回答「相对基线是否漂移」，不能替代设计质量审查。证据放 `artifacts/`（gitignored）。
- 组件库：caomei-ui 是唯一组件库；`.caomei-hit-target` 提供 24px 命中区，但 `caomei-password__toggle` 未使用，按 R6 单独复核。
- 对比度 token：`$secondary-light` `#64748b`、`$primary-text` `#d12f3a` 用于浅色面；暗色正文用 `$dark-secondary-light`、暗色链接用 `$primary-light`。`$primary` `#e63946` 只用于图形 / 指示条。`--text-muted` 已在 `_theme.scss` 定义，不再用 `#6b7280` 兜底。
- audit-depth：常规 UI 改动 `standard`；跨布局 / 排版 / i18n / 主题改动 `deep`。
