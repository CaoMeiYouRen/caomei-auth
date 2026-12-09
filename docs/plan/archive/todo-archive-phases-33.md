# 阶段 33 归档：i18n 回调修复与语言面治理

> 归档日期：2026-12-09；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-33](./roadmap-phases-33.md)，收口记录见 [2026-12-09-phase33-closure](../../design/governance/2026-12-09-phase33-closure.md)，范围登记见 [2026-12-08-phase33-registration](../../design/governance/2026-12-08-phase33-registration.md)。

- **阶段**：阶段 33「i18n 回调修复与语言面治理」/ 2026-12-08 经用户选择立项（D170–D174）→ 2026-12-09 收口
- **大条目**：M1 回调语言修复（已闭环）/ M2 门禁与回归（已闭环）/ M3 收口（已闭环）
- **提交清单**：M1 `c221cf4`、`6dc27f6`、`0fc5d32`（M2.2 用例并入这三条）；M2 `54b0a9e`（M2.1）；M3.1 `f821690`；M3.2 收口提交单列
- **质量门**：`lint`（0 error / 23 条既有 warning）、`lint:css`、`ai:check`、`migration:check-imports`、`i18n:check`、`typecheck`、`build`、`migration:check-budget`、`test`（273 文件 / 2043 用例）、`test:coverage`（statements 79.9% / branches 68.61% / functions 73.37% / lines 80.05%）、`lint:duplicate`（4.13%）、`locale-paths:check`（171 文件 / 0 处）、`planning:check`、`docs:anchors`（M3.1 时点 271 文件 / 收口后 274 文件，18 链接）、`lint:md:check`、`docs:build` 全部通过。**CI 未运行**：收口时本地 ahead 5 未推送，`Test` / `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` 待推送后回填（见收口记录 §3）。
- **Review Gate**：M1.1 R1 Pass → R2 Pass；M1.2 R1 Pass → R2 Pass；M1.3 R1 Pass → R2 Pass；M2.1 R1 Pass → R2 Pass；M2.2 R1 Pass → R2 Pass（回归用例随 M1 提交评审）；M3.1 R1 Pass（门禁证据；CI 待回填）；M3.2 R1 Reject → R2 Pass
- **未覆盖边界**：CI 待推送后回填；2FA 挑战跳转无浏览器 / E2E 实证（单测覆盖纯函数与 handler 两层）；停用语言前缀作为 `callbackURL` 时原样保留；回跳语言以请求语言为准，`callbackURL` 自带其它语言前缀会被改写

---

## 阶段 33：i18n 回调修复与语言面治理

_目标：修复调研确认的 3 处语言丢失（2FA 覆盖挑战、社交登录 / 绑定、注册默认回调），补齐语言前缀门禁与回调回归用例；不改认证端点、`trustedOrigins` 与路由策略。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 回调语言修复 | 3/3 | 已闭环 | `c221cf4`、`6dc27f6`、`0fc5d32` | R1 Pass → R2 Pass | 3 → 3 |
| M2 门禁与回归 | 2/2 | 已闭环 | `54b0a9e`（M2.1）；M2.2 用例并入 `c221cf4` | M2.1 R1 Pass → R2 Pass；M2.2 R1 Pass → R2 Pass | 2 → 1 |
| M3 收口 | 2/2 | 已闭环 | `f821690`（M3.1）、收口提交（M3.2） | M3.1 R1 Pass；M3.2 R1 Reject → R2 Pass | 2 → 2 |

- **执行顺序**：M1 → M2 → M3；M1.3 的实测结论决定 M2.2 用例范围。
- **不做范围**：i18n 10 语与母语审校、caomei-ui 17 语言对齐、文档国际化第 2 期、语言切换 UI 重构、中文文档死链清理。
- **阶段外**：`AGENTS.md` 无需变更；安全 / UI 周审计（`nextAudit=2026-12-11`）按 §7.6 节奏在阶段内照常执行，不单列条目。

### M1 回调语言修复（P0）

#### M1.1 2FA 覆盖挑战回调保留语言

- 目标：`buildChallengeRedirect` 返回的回跳路径带当前语言前缀，`en-US` 用户挑战后回到 `/<locale>/login`。
- 验收标准：服务端单测覆盖 en-US 与默认语言；缺失语言信息时回退默认语言且不产生双前缀。
- 交付物：`server/utils/two-factor-coverage/channels.ts`（含调用方 `plugin.ts`）、`tests/unit/server/two-factor-coverage-core.spec.ts`。
- 依赖：无。

#### M1.2 社交登录 / 绑定回调使用 localePath

- 目标：`signIn.social` 与 `linkSocial` 的 `callbackURL` 走 `localePath('/profile')`，与 SSO 流程口径一致。
- 验收标准：en-US 下回调地址带语言前缀；单测断言两个 composable 的 callbackURL 生成。
- 交付物：`composables/use-login-flow.ts`、`composables/use-profile-flow.ts`、对应单测。
- 依赖：无。

#### M1.3 注册 / 邮箱验证默认回调实测

- 目标：复现 `redirectOn: 'root'` 与 `localeDetector` 对默认回调 `/` 的处理，确认是否丢失语言；丢失则显式传本地化回调，否则只补断言。
- 验收标准：给出实测结论（带用例）；若改行为，en-US 注册验证后仍停留 en-US。
- 交付物：`tests/unit/i18n/locale-detector.spec.ts`（实测后只补断言，未改注册行为）。
- 依赖：无。
- **实测结论（2026-12-09）**：不丢失语言，未改行为。dev server 上 `GET /` 带 `i18n_locale=en-US` 或 `Accept-Language: en-US` 均 302 → `/en-US`，随后 `/en-US` → `/en-US/login`；断言含 `redirectOn: 'root'` 配置锁定。

### M2 门禁与回归（P1）

#### M2.1 locale-paths 覆盖 callbackURL 与模板字面量

- 目标：`check-locale-paths.mjs` 能识别 `callbackURL` 的模板字面量写法（如 `` `${origin}/path` ``）及同类写法，并维持既有白名单口径。
- 验收标准：新增单测覆盖命中与放行两类写法；`pnpm locale-paths:check` 在全仓通过。
- 交付物：`scripts/quality/check-locale-paths.mjs`、`tests/unit/scripts/locale-paths.spec.ts`。
- 依赖：M1（门禁规则以修复后的写法为准）。

#### M2.2 回调语言与不双前缀回归用例

- 目标：覆盖 2FA、社交、注册三条回调路径的语言保持，以及「已带前缀的路径不再重复加前缀」。
- 验收标准：用例在默认语言与 en-US 下均通过；失败信息可定位到具体回调。
- 交付物：回调相关单测（服务端 / composable / i18n 路由）。
- 依赖：M1、M2.1。

### M3 收口（P0）

#### M3.1 全量门禁与 CI

- 目标：跑全量门禁与 CI，复核回调语言修复未影响认证流程。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` 全绿；CI 全绿。
- 交付物：门禁证据、必要修正。
- 证据：[2026-12-09 阶段 33 质量门证据](../../design/governance/2026-12-09-phase33-gate-evidence.md)。
- 依赖：M1、M2。

#### M3.2 归档与状态同步

- 目标：归档阶段正文、更新索引 / roadmap / backlog；确认 `AGENTS.md` 无需变更。
- 验收标准：归档块 6 项齐全；索引 / roadmap / backlog 指针一致；阶段状态可发布。
- 交付物：归档分片、索引、roadmap、收口记录。
- 依赖：M3.1。
