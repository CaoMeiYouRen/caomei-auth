# 阶段 31 归档：认证面安全审计与凭据写回收口

> 归档日期：2026-12-07；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-31](./roadmap-phases-31.md)，收口记录见 [2026-12-07-phase31-closure](../../design/governance/2026-12-07-phase31-closure.md)。

- **阶段**：阶段 31「认证面安全审计与凭据写回收口」/ 2026-12-07 经用户选择立项（D161–D164）→ 2026-12-07 收口
- **大条目**：M1 认证面 deep 安全审计（已闭环）/ M2 SSO 凭据写回修复（已闭环）/ M3 安全告警豁免复核（已闭环）/ M4 阶段收口（已闭环）
- **提交清单**：M1 `f4dd1b0`、`31a37b8`、`156f302`；M2 `e4be9e7`、`455e923`、`fd900bd`、`02aca4f`；M3 `8402405`、`fa1e655`、`9dd05cd`；M4 `5013c08`；回填 `8453c97`、`0c3db01`；收口提交单列
- **质量门**：`lint`（0 error / 23 既有 warning）、`lint:css`、`ai:check`、`migration:check-imports`、`i18n:check`、`typecheck`、`build`、`migration:check-budget`（入口 CSS +6.53%，上限 +10%）、`test`（271 文件 / 2016 用例）、`test:coverage`（statements 79.72% / branches 68.27% / functions 72.9% / lines 79.88%）、`lint:duplicate`（3.82% < 5%）、`docs:anchors`、`planning:check`、`audit:check`、`lint:md:check`、`security:alerts` 全部通过；CI Test（含 Visual Regression）/ Publish Docker / VitePress / TODO / Push 全绿
- **Review Gate**：M1.1 R1 Reject → R2 Pass；M1.2 R1 Reject → R2 Pass；M1.3 R1 Reject → R2 Pass；M2.1 R1 Reject（privateKey 写回）→ R2 Pass；M2.2 R1 Pass；M2.3 R1 Pass；M3 R1 Pass（合并审查）；M4.1 R1 Reject → R2 Pass；M4.2 R1 Reject → R2 Pass
- **未覆盖边界**：视觉回归本地因容器 `better-sqlite3` 构建失败未执行（CI Visual Regression success）；M2.2 前端交互无人工浏览器抽查；审计结论基于静态审阅 + 定向单测 + 上游库源码，未做 HTTP 级黑盒验证

---

## 阶段 31：认证面安全审计与凭据写回收口

_目标：完成认证面全量 deep 安全审计并关闭 `lastSecurityAuditStatus=open`；修复 SSO 凭据打码值回写；复核并续期 tar 豁免；以证据与门禁收口。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 认证面 deep 安全审计 | 3/3 | 已闭环 | `f4dd1b0`（M1.1）、`31a37b8`（M1.2）、`156f302`（M1.3） | R1 Reject → R2 Pass（M1.1）；R1 Reject → R2 Pass（M1.2）；R1 Reject → R2 Pass（M1.3） | 3 → 3 |
| M2 SSO 凭据写回修复 | 3/3 | 已闭环 | `e4be9e7`（M2.1）、`455e923`（M2.2）、`fd900bd`（M2.2 i18n）、`02aca4f`（M2.3） | M2.1 R1 Reject → R2 Pass；M2.2 R1 Pass；M2.3 R1 Pass | 3 → 3 |
| M3 安全告警豁免复核 | 3/3 | 已闭环 | `8402405`（M3.1）、`fa1e655`（M3.2）、`9dd05cd`（M3.3） | R1 Pass（M3 合并审查） | 3 → 3 |
| M4 阶段收口 | 2/2 | 已闭环 | `5013c08`（M4.1）、收口提交 | M4.1 R1 Reject → R2 Pass；M4.2 R1 Reject → R2 Pass | 2 → 2 |

- **执行顺序**：M1 → M2 → M3 → M4；M1.3 的 findings 决定是否追加修复。
- **不做范围**：Jenkins / Cloudflare（D164，已解决）、Admin 数据表卡片化、日志 userId 过滤、文档国际化、i18n 10 语、依赖 major 迁移。
- **阶段外**：`AGENTS.md §7.6` 的状态更新已于 2026-12-07 经用户授权在 M4.2 执行。

### M1 认证面 deep 安全审计（P1）

#### M1.1 范围、威胁模型与检查表

- 目标：列出认证面端点 / 数据流 / 信任边界，形成逐项检查表。
- 验收标准：覆盖登录、会话、2FA、OAuth / OIDC / SAML / SSO、管理端 RBAC、输入校验、密钥与日志，并纳入注册准入、限流 / IP 信任、邮件短信配额、上传、安全响应头、2FA 投递隔离、DB TLS、运行时配置守卫、外链协议、数据写入与外部请求；以 2026-11-30 审计与 2026-12-02 整改提交为回归基线；清单可复核。
- 交付物：`docs/design/governance/2026-12-XX-auth-surface-threat-model.md`。
- 依赖：无。

#### M1.2 执行审计与取证

- 目标：按检查表执行静态与定向运行验证，记录证据与严重级别。
- 验收标准：每项有结论与证据（文件 / 命令 / 响应）；不把未验证推断写成事实。
- 交付物：`docs/design/governance/2026-12-XX-auth-surface-security-audit.md`。
- 依赖：M1.1。

#### M1.3 Findings 处置与状态

- 目标：为每条 finding 给出 fixed / tracked / accepted 结论；把新增候选登记 backlog。
- 验收标准：无未归因项；需要代码修复的条目按插队规则进入当前阶段；状态更新待用户授权。
- 交付物：审计报告 §Findings、backlog 更新、`AGENTS.md §7.6` 变更申请（如有）。
- 依赖：M1.2。

### M2 SSO 凭据写回修复（P1）

#### M2.1 后端写回语义

- 目标：`***` 与空字符串视为未修改；显式清除用独立标志（如 `clearSecrets`），不覆盖未提交密钥。
- 验收标准：`clientSecret`、`oidcConfig.clientSecret`、`samlConfig.signingKey` 均不被打码值覆盖；显式清除有单测。
- 交付物：`server/api/admin/sso/providers/[id].put.ts`、`server/api/admin/sso/providers/index.post.ts`（创建路径）、校验 schema、`server/database/index.ts` 注释修正（SF-12）、单测。
- 依赖：M1（认证面结论）。

#### M2.2 前端编辑与显式清除

- 目标：编辑不回填打码值为值；显示“已配置 / 留空保留”；提供独立清除按钮与确认。
- 验收标准：不泄露明文；留空保存不改变密钥；清除动作需二次确认；i18n 文案齐全。
- 交付物：`pages/admin/sso/providers.vue`、`components/admin/sso/*`、语言包与视觉用例（如涉及）。
- 依赖：M2.1。

#### M2.3 测试与文档

- 目标：覆盖打码回写、留空保留、显式清除、无权限与非法输入。
- 验收标准：定向单测与 API 测试通过；安全规范 / 升级记录同步。
- 交付物：测试文件、`docs/standards/security.md` 或治理记录更新。
- 依赖：M2.1、M2.2。

### M3 安全告警豁免复核（P1）

#### M3.1 tar high 豁免复核

- 目标：核对 tar 8 上游可达性；仍不可达则续期 3 个月，更新 `expiresAt` 与证据。
- 验收标准：豁免条目有 `category`、`reason`、`expiresAt`、定位字段（`source` + `alertNumber`，或 `ghsaId` / `ruleId`）、上游版本、调用链、复核日期与 tracking；`pnpm security:alerts` 通过。
- 交付物：`.github/security-alert-exemptions.json`、`docs/design/governance/2026-12-XX-tar-exemption-review.md`。
- 依赖：M2。

#### M3.2 medium 告警与 commitizen 评估

- 目标：处置 glob #412 与 tar #406；评估 commitizen 6 迁移成本，不在本阶段执行 major。
- 验收标准：每条 medium 有修复 / 延期理由与 tracking；不静默忽略。
- 交付物：backlog、豁免表或依赖说明。
- 依赖：M3.1。

#### M3.3 发布门禁证据

- 目标：复核 `security:alerts` 与豁免机检，形成发布前证据；顺带复核 `STRICT_RUNTIME_CONFIG` 部署口径（SF-05）。
- 验收标准：门禁通过；豁免无过期项；异常扫描按未通过处理。
- 交付物：门禁日志 / 收口记录 §质量门。
- 依赖：M3.1、M3.2。

### M4 阶段收口（P0）

#### M4.1 全量门禁与审计证据

- 目标：跑全量门禁，复核审计报告与修复证据。
- 验收标准：lint / lint:css / typecheck / test / coverage / build / budget / i18n / docs / planning / ai / security:alerts / audit:check / lint:md:check / lint:duplicate 全绿（除已登记豁免）。
- 交付物：收口记录、门禁证据。
- 依赖：M1–M3。

#### M4.2 归档与状态更新

> **授权**：2026-12-07 用户回复「开始归档」，确认更新 `AGENTS.md §7.6`；本节随收口提交落地。

- 目标：归档阶段正文、更新索引 / roadmap / backlog；经用户授权更新 `AGENTS.md §7.6`。
- 验收标准：归档块 6 项齐全；`AGENTS.md §7.6` 的 `lastSecurityAudit` / `lastSecurityAuditStatus` / `lastSecurityAuditEvidence` / `lastAudit` / `nextAudit` / `confirmedBy` / `confirmedAt` 更新有用户确认；`lastUiAudit*` 若并行完成 UI 审计则同步更新；`tier` / `externalExposure` / `securityCadence` / `uiCadence` / `evidencePath` 保持不变并由 `audit:check` 校验；`nextAudit` 取安全 / UI 两条 cadence 的较早日期；链接与机检通过。
- 交付物：归档分片、索引、roadmap、收口记录。
- 依赖：M4.1。
