# 2026-12-30 阶段 42 收口：安全加固与运维韧性

> **状态**：阶段 42「安全加固与运维韧性」8/8 小条目已闭环并归档；2026-12-30 用户指示开始阶段 42 本地归档（不 push、不发布、不触发 release / tag / workflow_dispatch）。
> **范围**：[阶段 42 范围登记](./2026-12-25-phase42-registration.md)（D243–D254，4 大 / 8 小）
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-42.md)｜[里程碑](../../plan/archive/roadmap-phases-42.md)｜[索引](../../plan/todo-archive.md)｜[门禁证据](./2026-12-26-phase42-gates.md)｜[SF-03/06/10 实施记录](./2026-12-28-sf03-sf06-sf10-implementation.md)

## 1. 交付结论

- **M1 身份与 SSO 加固（2/2）**：M1.1 交付 [SF-03 默认策略与开关契约](./2026-12-25-sso-admin-attribute-grant.md)；M1.2 实现 SF-04 `trustEmailVerified` 前提守卫（共享常量 + 启动守卫，当前配置零违规，严格模式拒绝启动）。
- **M2 部署与外部调用（2/2）**：M2.1 交付 [SF-06 数据库 TLS 默认策略与开关契约](./2026-12-25-database-tls-default-policy.md)；M2.2 实现 [SF-13 外部请求显式超时](./2026-12-25-external-request-timeouts.md)（邮件 / 短信 / 存储默认 15s / 15s / 30s，超时保留 cause、不吞异常）。
- **M3 指纹与 CSP（2/2）**：M3.1 完成 [SF-10 指纹暴露评估](./2026-12-26-fingerprint-exposure-assessment.md)；M3.2 完成 [SF-11 CSP 覆盖评估](./2026-12-26-csp-coverage-assessment.md) 并落低风险指令 `object-src 'none'` / `form-action 'self'`，未设 `default-src` / `script-src` / `style-src`、未做全站 nonce / hash。
- **M4 凭据评估与阶段门（2/2）**：M4.1 落 [SF-07 / SF-08 凭据治理评估结论](./2026-12-26-credential-governance-assessment.md)（只评估不实施）；M4.2 完成 [2026-12-26 阶段 42 交付点质量门](./2026-12-26-phase42-gates.md) 与独立 Review Gate 证据记录。
- **2026-12-28 后续裁定实施（不改变阶段 42 8/8 容量）**：按用户 2026-12-28 确认实施 [SF-03 / SF-06 / SF-10](./2026-12-28-sf03-sf06-sf10-implementation.md)：SF-03 默认关闭 SSO 属性直授（`disabled`，`allowlist` 精确白名单 / `legacy` 过渡）；SF-06 曾将未设置 `DATABASE_SSL_REJECT_UNAUTHORIZED` 默认改为 `true`；SF-10 `/api` 默认隐藏版本、匿名 `includeDisabled` 默认忽略（`isAnonymous` 会话视为未登录，显式兼容开关保留）。
- **2026-12-29 回滚 SF-06 默认收紧**：生产自签数据库连接报 `self-signed certificate in certificate chain` 不可用，按用户指示回滚默认行为：未设置 `DATABASE_SSL_REJECT_UNAUTHORIZED` 时恢复 `Boolean(DATABASE_SSL_CA)`（提供 CA 默认校验、未提供 CA 兼容不校验）；显式 `true` / `false`（仅精确 `'false'` 关闭）、共享 TLS helper 与启动非阻断提示保留，见 [SF-06 契约 §7](./2026-12-25-database-tls-default-policy.md#7-2026-12-29-回滚记录当前生效口径) 与回滚 Review Gate（`artifacts/review-gate/2026-12-29-sf06-rollback.md`）。
- **归档动作**：阶段 42 正文迁入 `docs/plan/archive/todo-archive-phases-42.md`，里程碑迁入 `docs/plan/archive/roadmap-phases-42.md`，`todo-archive.md` 追加索引，`todo.md` / `roadmap.md` / `backlog.md` 同步，`.session/` 阶段态更新；`AGENTS.md` 未修改。

## 2. 提交清单

| 条目 | 提交 |
| :--- | :--- |
| 阶段登记 | `bd977d48`（登记）；`ea6b4c4d`、`5976ee51`（进度回填，不归属小条目） |
| M1.1 / M1.2 | `bb569b33` / `1aa21f34`（契约断言修正 `c016dc60`） |
| M2.1 / M2.2 | `f9af7843` / `5fdbd6a6`、`d0e25285`、`244439c5` |
| M3.1 / M3.2 | `3386ae96` / `648f7610` |
| M4.1 / M4.2 | `ae685a4d` / `4a183e4d` |
| 后续 SF-03 实施 | `99ba2e78`、`e8ba07a0` |
| 后续 SF-06 实施 / 回滚 | `5baa41f0`、`79cd925f`、`1fb96f77` / `61433e23` |
| 后续 SF-10 实施 | `9a4b1adf`、`6802b441`、`b25605b8` |
| 治理收尾 | `ac6929b7`、`c5601f6d` |
| 本阶段收口归档 | 本地收口提交（`docs(plan): 归档阶段 42 安全加固与运维韧性`，未 push） |

> 进度表在原 `todo.md` 中保留的旧 SHA（`832fb01c` 等）为 rebase 前对象；归档时按当前 `master` 可达提交校正（经 `git patch-id --stable` 核对同一补丁），其余历史正文与基线数字保持不变。

## 3. 质量门

| 门 | 结果 |
| :--- | :--- |
| 2026-12-26 交付点门禁 | 见 [2026-12-26 阶段 42 门禁证据](./2026-12-26-phase42-gates.md)：typecheck / lint（0 error / 23 既有 warning）/ lint:css / test 287 文件 2186 用例 / build / docs:build / docs:anchors 369 / planning:check / lint:md:check / security:alerts 通过 |
| 2026-12-28 SF 实施后门禁 | 见 [实施记录](./2026-12-28-sf03-sf06-sf10-implementation.md) §5：lint 0 error / 23 既有 warning、lint:css、typecheck、test 294 文件 2223 用例、build（1m23s）、migration:check-budget CSS +7.25%、security:alerts 通过（已豁免 high 25 / 非阻塞 8）、文档门禁通过 |
| 2026-12-29 SF-06 回滚后门禁 | 回滚提交 `61433e23` 对应验证：lint、typecheck、lint:md:check、docs:anchors、planning:check、ai:check、audit:check 通过；全量 test 294 文件 2224 用例、build 通过；security:alerts 通过；push 后 Test / Docker（含 Security alert gate）/ Pages / CodeQL 全部 success（见任务回执） |
| 2026-12-30 收口文档门禁 | `pnpm lint:md:check`、`pnpm docs:anchors`（378 文件）、`pnpm planning:check`、`pnpm ai:check`、`pnpm audit:check`、`pnpm docs:front-door`、`pnpm docs:build`（38.71s）、`git diff --check` 通过 |

**V 跳过：无 UI 影响**（阶段 42 交付均为服务端配置 / 响应头 / 依赖 / 测试 / 文档，无页面、组件、样式或可见交互变更；CSP 低风险指令通过单测与构建产物 HTTP 响应头验证）。

## 4. Review Gate

| 条目 | 轮次与结论 | 工件 |
| :--- | :--- | :--- |
| 阶段登记 | R1 Reject → R2 Pass | `artifacts/review-gate/2026-12-25-phase42-registration.md` |
| M1.1 SF-03 契约 | R1 Reject → R2 Pass | `artifacts/review-gate/2026-12-25-m1-1-sf03-contract.md` |
| M1.2 SF-04 守卫 | R1 Pass | `artifacts/review-gate/2026-12-25-m1-2-sf04-guard.md` |
| M2.1 SF-06 契约 | R1 Reject → R2 Pass | `artifacts/review-gate/2026-12-25-m2-1-sf06-contract.md` |
| M2.2 SF-13 超时 | R1 Reject → R2 Pass | `artifacts/review-gate/2026-12-25-m2-2-sf13-timeouts.md` |
| M3.1 SF-10 评估 | R1 Pass | `artifacts/review-gate/2026-12-26-m3-1-sf10-assessment.md` |
| M3.2 SF-11 CSP | R1 Pass | `artifacts/review-gate/2026-12-26-m3-2-sf11-csp.md` |
| M4.1 SF-07/08 评估 | R1 Pass | `artifacts/review-gate/2026-12-26-m4-1-sf07-sf08-assessment.md` |
| M4.2 门禁与阶段门 | R1 Reject → R2 Pass | `artifacts/review-gate/2026-12-26-m4-2-gates.md` |
| 后续 SF-03 实施 | R1 Reject → R2 Pass | `artifacts/review-gate/2026-12-28-sf03-default-policy.md` |
| 后续 SF-06 实施 | R1 Reject → R2 Reject → R3 Reject → R4 Pass | `artifacts/review-gate/2026-12-28-sf06-db-tls-default.md` |
| 后续 SF-10 实施 | R1 Reject → R2 Reject → R3 Pass → R4 Pass → R5 Pass | `artifacts/review-gate/2026-12-28-sf10-fingerprint-minimization.md` |
| SF 治理收尾 | R1 Reject → R2 Pass | `artifacts/review-gate/2026-12-28-sf03-sf06-sf10-governance.md` |
| SF-06 回滚 | R1 Pass | `artifacts/review-gate/2026-12-29-sf06-rollback.md` |
| 阶段 42 归档收口 | 见收口 Review 记录 | `artifacts/review-gate/2026-12-30-phase42-archive.md` |

## 5. 残余与后续

- **SF-06 残余**：未提供 CA 的部署当前默认不校验证书链（兼容自签 / 内部 CA 部署）；建议部署侧补充 `DATABASE_SSL_CA` 或显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=true`。默认策略若再次收紧需另行评估兼容面与迁移，并保留显式 opt-out 与启动提示。
- **SF-07 / SF-08**：仅完成评估，静态加密 / KMS 与 OAuth 客户端密钥轮换未实施；需用户另行授权与密钥管理 / 数据模型设计。
- **SF-11 全站 CSP**：低风险指令已落；`default-src` / `script-src` / `style-src` nonce / hash 未实施，需构建期改造与独立专项授权。
- **未启动候选**：② 工程质量与 CI 可靠性、③ Admin / 移动端体验收口、④ i18n 单语 `seo-ready` 试点（M4.3 母语审校 / 放量）保留 [backlog](../../plan/backlog.md) 候选；均需用户另行授权 / 输入（试点语言、审校人、预算、术语确认、SEO 放量授权与回退确认人）。
- **非阻塞残余**：`getOptionalUserSession` 静默 catch 未加观测、与中间件重复 session 查询、`/api/social/providers` 未加缓存头；UI-OBS-01（caomei-ui 1.9.1 label 聚焦隐藏原生 select）为 backlog warning；告警豁免（tar / parse5 / domutils / Code Scanning #20）维持既有跟踪至 2027-03-31 / 2027-05-31。
- **未做边界**：未改 `AGENTS.md`；未修改库表结构；未引入 KMS / 轮换端点；未做全站 CSP nonce；未新增依赖；本次收口仅本地提交，未 push / 发布 / 触发 release / tag / workflow_dispatch。
- **复核触发**：下一次周审计（2027-01-02）与月度 `deep` 安全审计（2027-01）；SF-06 默认策略变更已在 [audit-status](./audit-status.md) 列为复核项。
