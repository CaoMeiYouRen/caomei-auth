# 2026-12-08 阶段 33 范围登记：i18n 回调修复与语言面治理

> **状态**：2026-12-08 经用户选择立项（方向 A）。上一阶段 32 已于 2026-12-08 收口（[归档](../../plan/archive/todo-archive-phases-32.md)、[收口记录](./2026-12-08-phase32-closure.md)）。
> **阶段编号**：**33**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：3 大条目 / 7 小条目。
> **范围来源**：[backlog §3.2](../../plan/backlog.md#32-质量与测试)、[路径前缀 i18n 调研](./2026-12-07-i18n-path-prefix-callback-research.md)。

## 1. 目标

- 修复调研确认的 2 处语言丢失与 1 处待实测项：2FA 覆盖挑战回调、社交登录 / 绑定回调、注册与邮箱验证默认回调（先实测再决定是否改代码）。
- 补齐语言前缀门禁：`locale-paths` 覆盖模板字面量与 `callbackURL` 写法；补「不双前缀」与回调语言回归用例。
- 不改认证端点路径、不改 `trustedOrigins`、不改语言切换机制，确保修复只影响回跳语言。

## 2. 决策记录（2026-12-08）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D170 | 阶段范围 | 只做「回调语言丢失修复 + 门禁 / 回归」；不含 i18n 10 语与母语审校、caomei-ui 17 语言对齐、文档国际化第 2 期 | 10 语与文档翻译依赖人工产能，不能单轮自动完成；语言面代码缺陷可独立闭环 |
| D171 | 语言来源口径 | 服务端优先复用现有 `getRequestLocale`（query → Cookie → Accept-Language）与 `stripLocalePrefix`；客户端统一用 `localePath`，不新增第二套语言判定 | 避免服务端 / 客户端两套规则漂移；`server/utils/i18n.ts` 已是邮件与中间件的共同入口 |
| D172 | 注册默认回调 | 先复现（`detectBrowserLanguage.redirectOn: 'root'` + `localeDetector`）再决定；若已由根路径检测兜住，只补回归断言，不改行为 | 调研标记为「待验证」，不凭假设改代码 |
| D173 | 门禁口径 | 扩展现有 `check-locale-paths.mjs` 覆盖 `callbackURL: \`${...}/profile\`` 一类模板字面量，并补「不双前缀」断言；不新增门禁脚本 | 沿用阶段 20 D73 的站内路径门禁；新增脚本会与现有规则重叠 |
| D174 | 不做 | 不改 `/api/auth/**` 路径、不改 `trustedOrigins`、不做 hreflang / sitemap、不动文档站与中文文档死链 | 调研已证明回调不因前缀失效；其余属其他阶段 / backlog |

## 3. 现状取证（2026-12-08）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| I18N-CB-1 | `server/utils/two-factor-coverage/channels.ts:131-133` | `buildChallengeRedirect` 返回固定 `/login?twoFactor=1...`，不带语言前缀；调用方 `plugin.ts` 直接 `ctx.redirect(...)` | `grep -n buildChallengeRedirect` |
| I18N-CB-2 | `composables/use-login-flow.ts:428`、`composables/use-profile-flow.ts:144` | 社交登录 / 绑定 `callbackURL` 写死 `${window.location.origin}/profile` 与 `${AUTH_BASE_URL}/profile`；SSO 流程已用 `localePath('/profile')` | 同文件行号 |
| I18N-CB-3 | `composables/use-register-flow.ts:148-162` | `signUp.email` 未传 `callbackURL`，默认回 `/`；`detectBrowserLanguage.redirectOn: 'root'` 是否兜住待实测 | `nuxt.config.ts`、`i18n/localeDetector.ts` |
| 门禁缺口 | `scripts/quality/check-locale-paths.mjs` | 已覆盖 `navigateTo` / `window.location.href` / `router.push` 等字面路径，未覆盖 `callbackURL` 模板字面量；无双前缀断言 | 脚本头部口径说明 |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 回调语言修复 | 3 | 2FA 挑战、社交登录 / 绑定、注册默认回调（先实测） |
| M2 | 门禁与回归 | 2 | `locale-paths` 扩展 + 回调语言 / 双前缀用例 |
| M3 | 收口 | 2 | 全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **commits 6–8 / files 12–18 / 代码行 400–650**（含测试与规划载体；生成物、快照与文档翻译不计）。
- **粒度说明**：本阶段只有 7 个小条目，低于 §4 的 10–15 参考区间；原因是三条回调修复各自独立且都能单独验证，强行拆分会产生「同一文件多次提交」的空条目。若实施中发现单条超出 ≤10 文件 / 800 行，再按「实现 / 测试 / 门禁」拆分。
- 单个小条目 ≤10 文件 / 800 行；超限时按「实现 / 测试 / 门禁」拆分。

## 6. 执行顺序

M1 → M2 → M3。M1.3 的实测结论决定 M2.2 的用例范围；M2 的门禁先于 M3 全量门禁。

## 7. 不做什么

- 不启用 es-ES / fr-FR / de-DE / ru-RU / pt-BR 语言包，不做母语审校。
- 不调整 caomei-ui 语言清单，不进入 caomei-ui 上游。
- 不做文档国际化第 2 期（integrations / login-config 翻译）。
- 不重构语言切换 UI，不改默认语言与路由策略（`prefix_except_default` 保持不变）。
- 不清理中文文档死链（属 backlog §3.2 文档遗留项）。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 服务端拿不到当前语言（2FA 中间件非 H3Event） | 复用 `getRequestLocaleFromRequest`（Cookie / Accept-Language）并在缺失时回退默认语言；补 en-US 用例 |
| 加前缀后出现双前缀 | M2.2 增加「不双前缀」断言；`localePath` 对已带前缀路径按路由匹配，不在修复中手工拼前缀 |
| 注册默认回调用例依赖浏览器语言 | 用 `localeDetector` 单测与请求头模拟，不依赖真实浏览器 |
| 修复扩大成语言面重构 | D170 / D174 限定范围；新增需求登记 backlog |

## 9. 里程碑与验收

- **M1**：2FA 覆盖挑战与社交登录 / 绑定回跳保留当前语言；注册默认回调有实测结论（修复或断言）。
- **M2**：`pnpm locale-paths:check` 能拦下 `callbackURL` 模板字面量；新增用例覆盖 2FA、社交、注册三条回调路径与「不双前缀」。
- **M3**：全量门禁与 CI 全绿；阶段归档、索引、roadmap、backlog 与 `.session` 同步；`AGENTS.md` 无需变更。
