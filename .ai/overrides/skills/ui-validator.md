# ui-validator 项目覆盖

> 只写与全局 `ui-validator` 默认值的差异；核心判据与工作流以全局技能为准。
> 审计策略、周期与发版门禁见 `AGENTS.md` §7.6；最近 UI 审计日期、状态与证据见 `docs/design/governance/audit-status.md`；发版前按 `pnpm audit:release` 生成证据（当前为非阻断阶段）。

- 事实源：`docs/design/ui-ux.md`（主题色 / 布局 / 响应式）、`docs/standards/development.md`（caomei-ui 组件约束）、`styles/_theme.scss`（token）、`i18n/config/locale-registry.ts`（语言清单）。
- 断点：768 / 1024；视口矩阵使用 320 / 360 / 390 / 768 / 1024 / 1440 / 1920。
- 语言：17 码目标（`i18n/config/locale-registry.ts`）阶段 40 M4 起全部启用（`zh-CN` / `en-US` / `zh-TW` / `ja-JP` / `ko-KR` / `es-ES` / `de-DE` / `fr-FR` / `ru-RU` / `pt-BR` / `id-ID` / `it-IT` / `nl-NL` / `pl-PL` / `th-TH` / `tr-TR` / `vi-VN`，17 语）。长文案基线用 `en-US`，CJK 宽度用 `ja-JP` / `ko-KR`，罗曼语长词用 `es-ES` / `fr-FR` / `de-DE` / `pt-BR` / `it-IT` / `nl-NL` / `pl-PL`，俄语长词用 `ru-RU`，泰语长词用 `th-TH`；`id-ID` / `tr-TR` / `vi-VN` 已通过 390 / 1440 登录、注册、SSO 与 Admin 三表无横向溢出断言（阶段 38 M5.1，证据见 `docs/design/governance/2026-12-15-phase38-readiness.md`）；`it-IT` / `nl-NL` / `pl-PL` / `th-TH` 同类断言已于阶段 40 M5.1 通过（证据见 `docs/design/governance/2026-12-18-phase40-readiness.md`）。
- 主题：`useColorMode` 把用户选择写成 `html.light` / `html.dark`，规范要求显式选择优先于系统偏好（`styles/_theme.scss` 的 `:root:not(.light)` 模式）。审查必须覆盖「显式 light + 系统 dark」与「显式 dark + 系统 light」。
- 视觉证据：生产构建 + `tests/visual` 固定夹具（`NODE_ENV=test`、`VISUAL_HARNESS=1`、固定时钟）；`pnpm test:visual` / `pnpm test:visual:update` 只回答「相对基线是否漂移」，不能替代设计质量审查。原始截图 / 大 JSON 放 `artifacts/`（gitignored），审计摘要提交到 `docs/design/governance/`。
- 全局副本缺失时：运行 `pnpm setup:ai:check-global` 按提示安装，不在项目内恢复 vendor 副本。
- 组件库：caomei-ui 是唯一组件库；`.caomei-hit-target` 提供 24px 命中区，但 `caomei-password__toggle` 未使用，按 R6 单独复核。
- 对比度 token：`$secondary-light` `#64748b`、`$primary-text` `#d12f3a` 用于浅色面；暗色正文用 `$dark-secondary-light`、暗色链接用 `$primary-light`。`$primary` `#e63946` 只用于图形 / 指示条。`--text-muted` 已在 `_theme.scss` 定义，不再用 `#6b7280` 兜底。
- audit-depth：常规 UI 改动 `standard`；跨布局 / 排版 / i18n / 主题改动 `deep`。
