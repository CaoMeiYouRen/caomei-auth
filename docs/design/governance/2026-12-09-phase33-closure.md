# 2026-12-09 阶段 33 收口记录：i18n 回调修复与语言面治理

> **状态**：已收口。阶段 33 于 2026-12-08 立项，2026-12-09 完成 M1–M3 与全量本地门禁。
> **范围登记**：[2026-12-08-phase33-registration](./2026-12-08-phase33-registration.md)（D170–D174）。
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-33.md)、[里程碑](../../plan/archive/roadmap-phases-33.md)、[索引](../../plan/todo-archive.md)。
> **门禁证据**：[本地质量门与实测](./2026-12-09-phase33-gate-evidence.md)。

## 1. 交付结论

- 2FA 覆盖挑战：`buildChallengeRedirect` 按请求语言补前缀，en-US 用户挑战后落到 `/en-US/login`；回跳目标先剥语言前缀，登录页仍用 `localePath` 重建，不产生双前缀。
- 社交登录 / 绑定：`signIn.social` 与 `linkSocial` 的 `callbackURL` 改为 `localePath('/profile')`，与 SSO 流程一致；`AUTH_BASE_URL` 在本文件的临时依赖随之移除。
- 注册 / 邮箱验证：实测默认回调 `/` 由 `detectBrowserLanguage.redirectOn: 'root'` + `localeDetector` 兜住，en-US 下 302 → `/en-US`，语言不丢失；未改行为，只补探测器与配置断言。
- 门禁：`check-locale-paths` 能识别 `callbackURL` 一类字段的模板字面量，嵌套表达式按括号深度剥离；回调字段与跳转别名正则同源生成，避免漂移。
- 阶段收口：归档、索引、roadmap、backlog 与 `.session` 同步；`AGENTS.md` 无需变更。

## 2. 大条目交付

| 大条目 | 结果 |
| :--- | :--- |
| M1 回调语言修复 | 2FA（服务端纯函数 + handler 两层）、社交登录 / 绑定（composable）、注册默认回调（探测器 + 配置）三处落地；en-US / 默认语言 / 双前缀均有断言。 |
| M2 门禁与回归 | `jump-field` 与 `jump-field-template` 两类规则 + `normalizeTemplateLiteral`；补模板字面量、纯表达式、嵌套括号、静态片段剥离用例；全仓 `locale-paths:check` 0 处。 |
| M3 收口 | 本地全量门禁通过（273 文件 / 2043 用例）；证据文档、归档块 6 项、索引倒序、roadmap 指针与 backlog 同步经 `planning:check` 核验；`docs:anchors` / `lint:md:check` / `docs:build` 通过；CI 待推送后回填。 |

## 3. 质量门

- `lint`（0 error；23 条既有 warning）、`lint:css`、`ai:check`、`migration:check-imports`、`i18n:check`、`typecheck`、`build`、`migration:check-budget`（入口 CSS +6.53%）、`test`（273 文件 / 2043 用例）、`test:coverage`（statements 79.9% / branches 68.61% / functions 73.37% / lines 80.05%）、`lint:duplicate`（4.13%）、`locale-paths:check`（171 文件 / 0 处）、`planning:check`、`docs:anchors`（M3.1 时点 271 文件 / 收口后 274 文件，18 链接）、`lint:md:check` 全部通过。
- 默认回调实测：`GET /` + `i18n_locale=en-US` 或 `Accept-Language: en-US` → `302 /en-US`；`GET /en-US` → `302 /en-US/login`。
- CI：收口时本地 ahead 5 未推送，`Test`（含 Visual Regression）/ `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` 待推送后复核并回填。

## 4. Review Gate 轮次

| 条目 | 轮次 | 结论 / 处理 |
| :--- | :--- | :--- |
| M1.1 | R1 Pass → R2 Pass | 2FA 挑战前缀、默认回退与双前缀边界复核通过。 |
| M1.2 | R1 Pass → R2 Pass | 相对 `callbackURL` 经 better-auth origin / relative 校验，严格更安全。 |
| M1.3 | R1 Pass → R2 Pass | 默认回调实测结论与配置断言被采信；W2（补 `redirectOn: 'root'` 配置锁定）在 R2 关闭。 |
| M2.1 | R1 Pass → R2 Pass | 关闭 W1（`normalizeTemplateLiteral` 嵌套表达式漏报，改为括号深度扫描并补用例）。 |
| M2.2 | R1 Pass → R2 Pass | 三路回调与「不双前缀」用例随 M1 提交评审。 |
| M3.1 全量门禁与 CI | R1 Pass | 本地门禁证据通过；CI 待推送后回填。 |
| M3.2 归档与状态同步 | R1 Reject → R2 Pass | R1 指出 `.session` 未同步、Review Gate 压缩、预写 Pass、CI 未运行四点；逐项修正后 R2 通过。 |

## 5. 提交清单

- M1：`c221cf4`（2FA）、`6dc27f6`（社交 / 绑定）、`0fc5d32`（注册实测断言）；M2.2 回归用例并入这三条
- M2：`54b0a9e`（门禁与 M2.1 用例）
- M3.1：`f821690`
- 收口：本提交

## 6. 未覆盖边界与后续

- CI 待推送后回填（收口时本地 ahead 5 未推送）；推送后由 `Test` / `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` 复核。
- 2FA 挑战跳转仍无浏览器 / E2E 实证（现有覆盖为纯函数与 handler 两层），登记为已知边界；可在 dev server 用 `i18n_locale=en-US` 触发一次 SSO / SAML 挑战补证。
- 停用语言前缀（如 `/es-ES/...`）作为 `callbackURL` 时 `stripLocalePrefix` 不剥离，路径原样保留；当前无可达入口，登记为已知边界。
- 回跳语言以请求语言为准：`callbackURL` 自带其它已启用语言前缀时会被改写为请求语言版本，属 D171 既定口径。
- `getRequestLocaleFromRequest` 仍位于邮件模块，认证插件模块图带入 5 份邮件语言包；上移候选已登记 backlog §3.2「Request 级 locale 解析归属」。
- 下一步规划需新阶段授权；当前 `todo.md` 无进行中阶段。
