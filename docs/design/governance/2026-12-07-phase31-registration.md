# 2026-12-07 阶段 31 范围登记：认证面安全审计与凭据写回收口

> **状态**：2026-12-07 经用户明确选择立项：阶段 31 采用「认证面 deep 安全审计 + SSO 凭据写回修复 + 安全告警豁免复核」组合；Jenkins / Cloudflare 经用户确认已解决，不再列入待办。
> **阶段编号**：**31**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：4 大条目 / 11 小条目。
> **范围来源**：[backlog §3.1 / §3.2](../../plan/backlog.md)、[AGENTS.md §7.6](../../../AGENTS.md)、[阶段 30 收口](./2026-12-06-phase30-closure.md)、[阶段 25 安全整改复盘](./2026-12-02-phase25-security-retrospective.md)。

## 1. 目标

- 完成认证面全量 `deep` 安全审计，关闭 `lastSecurityAuditStatus=open`；审计范围覆盖登录 / 会话 / 2FA / OAuth / OIDC / SAML / SSO / 管理端 RBAC / 输入校验 / 密钥与日志。
- 修复 SSO 凭据打码值回写覆盖真实密钥的缺陷，落实 D158：编辑留空或打码值 = 保留；显式清除使用独立动作。
- 复核 2026-12-31 到期的 tar high 豁免与 medium 告警，保证发布前 `pnpm security:alerts` 可持续通过，豁免可审计、有到期复核。
- 以审计证据、测试与门禁收口，不引入新功能；Jenkins / Cloudflare 不纳入。

## 2. 决策记录（2026-12-07）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D161 | 阶段范围 | 阶段 31 = 认证面 deep 审计 + SSO 凭据写回 + 告警豁免复核 + 收口 | 用户 2026-12-07 选择 A；关闭 `lastSecurityAuditStatus=open`，清掉 SSO 候选（backlog 原分：重要 3 / 紧急 3）；commitizen glob 为 2/1，tar 豁免为发布门禁项（2026-12-31 到期） |
| D162 | SSO 密钥写回语义 | 编辑时留空或提交 `***` 均视为未修改；显式清除使用独立动作（前端按钮 + 后端显式标志） | 与 D158 一致；避免 GET 打码值被 PUT 回写覆盖 |
| D163 | tar high 豁免 | 2026-12-31 前复核 tar 8 可达性；上游仍无修复则续期 3 个月并记录证据 | 豁免表共 20 条：19 条 Dependabot high（tar `no-fix`，均为 `@vercel/nft → @mapbox/node-pre-gyp` 构建期链路）+ 1 条 code-scanning #20（`false-positive`）；避免到期静默阻塞发布 |
| D164 | Jenkins / Cloudflare | 从待办与候选池移除 | 用户 2026-12-07 告知已解决；不再登记为阶段条目 |

## 3. 现状取证（2026-12-07）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 工作区 | `master` 干净，`f8c4939` 已推送且 CI 全绿 | Test `47672263628`、Publish Docker `47672263618`、VitePress `47672263599`、TODO `47672263624`、Push `47672263475` 均 success |
| 安全审计 | `lastSecurityAuditStatus=open`，`lastSecurityAudit=2026-12-02`，`nextAudit=2026-12-09`；2026-12-02 的复盘是整改记录，不是全量认证面 deep 审计 | `pnpm audit:check`、[阶段 25 复盘](./2026-12-02-phase25-security-retrospective.md) |
| SSO 写回 | 详情 GET 以 `***` 打码；编辑对话框把打码值回填，PUT 直接覆盖实体 | `server/utils/sso-provider-view.ts`、`server/api/admin/sso/providers/[id].put.ts` |
| 安全告警 | Dependabot open：19 high（tar 批次）+ 2 medium（glob #412 / tar #406）；Code scanning open 0；无 open 安全公告 | `pnpm security:alerts`（2026-12-07，GH_TOKEN 经 `gh auth token`）、GH API |
| 豁免到期 | tar 19 high 豁免 expiresAt=2026-12-31 | `.github/security-alert-exemptions.json` |
| 依赖 | `commitizen@4.3.2` 固定 glob 7，glob #412 仅能随 commitizen 5 major 迁移消除 | `pnpm why glob`、backlog §3.1 |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 认证面 deep 安全审计 | 3 | 威胁模型、执行审计与取证、findings 处置与状态更新 |
| M2 | SSO 凭据写回修复 | 3 | 后端语义、前端显式清除、测试与文档 |
| M3 | 安全告警豁免复核 | 3 | tar high 复核、medium 告警处置、发布门禁证据 |
| M4 | 阶段收口 | 2 | 全量门禁与审计证据、归档与状态更新 |

## 5. 容量基线

- **commits 10–14 / files 35–50 / 行 700–1100**（不含生成物与截图）。
- 单个小条目 ≤10 文件 / 800 行；审计报告与证据文件不计入代码行容量。
- 涉及鉴权 / 数据写入的改动 `audit-depth=deep`；审计报告本身 `standard`。

## 6. 执行顺序

M1 → M2 → M3 → M4。

- M1.1 先列认证面清单与信任边界，M1.2 再执行审计；M1.3 的 findings 决定 M2 / M3 是否追加修复。
- M2 在 M1 的认证面结论之后实施，避免审计与修复交叉反复。
- M3 在 M2 完成后复核告警与豁免，保证收口时 `pnpm security:alerts` 通过。
- M4 最后完成门禁、归档与 `AGENTS.md §7.6` 状态更新（该文件修改需用户明确授权）。

## 7. 不做什么

- 不做 Jenkins / Cloudflare 加固（D164，已解决）。
- 不做 Admin 数据表卡片化、日志 userId 过滤、文档国际化、i18n 10 语、依赖 major 迁移。
- 不改 SSO 登录协议与既有 provider 数据模型；不引入新的认证因子。
- 不把未验证的审计结论写成事实；不把 `deferred` 写成 `closed`。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 审计范围过大，结论不可复核 | M1.1 先固定认证面清单与检查表，M1.2 逐项留证据（文件 / 命令 / 响应） |
| SSO 显式清除误删密钥 | 独立动作 + 二次确认 + `clearSecrets` 显式标志；默认留空/打码不修改 |
| tar 豁免续期变成永久豁免 | 每次续期 3 个月并写明上游版本与复核日期；到期未复核即阻塞发布 |
| commitizen 5 迁移扩大范围 | 本阶段只评估与登记，不执行 major 迁移 |
| `AGENTS.md` 状态更新未经授权 | M4 前向用户请求明确授权，未授权不修改该文件 |

## 9. 里程碑与验收

- M1：认证面清单、威胁模型与审计报告落库；findings 全部有 `fixed` / `tracked` / `accepted` 结论，无未归因项。
- M2：打码值 / 空值不覆盖密钥；显式清除可用且有测试；无明文回显。
- M3：tar 豁免复核完成并更新 JSON / 证据；medium 告警有处置；`pnpm security:alerts` 通过。
- M4：全量门禁通过、归档与互链完整；经用户授权后更新 `AGENTS.md §7.6` 的 `lastSecurityAuditStatus` / `lastSecurityAudit` / `lastSecurityAuditEvidence` / `lastAudit` / `nextAudit` / `confirmedBy` / `confirmedAt` 等字段，并保证 `pnpm audit:check` 通过。
- UI 审计独立安排：`lastUiAudit=2026-12-04` + weekly → 最迟 2026-12-11，可与本阶段安全审计并行或合并执行；不因本阶段关闭而顺延。
