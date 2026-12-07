# 2026-12-07 阶段 31 收口记录：认证面安全审计与凭据写回收口

> **状态**：已收口。阶段 31 于 2026-12-07 立项，同日完成 M1–M4、全量门禁与 CI 复验。
> **范围登记**：[2026-12-07-phase31-registration](./2026-12-07-phase31-registration.md)（D161–D164）。
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-31.md)、[里程碑](../../plan/archive/roadmap-phases-31.md)、[索引](../../plan/todo-archive.md)。
> **审计证据**：[威胁模型与检查表](./2026-12-07-auth-surface-threat-model.md)、[审计报告](./2026-12-07-auth-surface-security-audit.md)、[门禁证据](./2026-12-07-phase31-gate-evidence.md)。

## 1. 交付结论

- 认证面全量 `deep` 审计完成：端点 / 数据流 / 信任边界与 STRIDE 威胁模型落库，A–O 85 项逐项取证（75 pass / 9 risk（findings 计 2 个 blocker，检查表 1 项）），`lastSecurityAuditStatus` 由 `open` 转 `verified`。
- SSO 凭据写回缺陷修复：详情 `***` 不再回填，留空 / 打码值视为未修改，显式清除走 `clearSecrets`；顶层 client secret、OIDC `privateKey`、SAML `signingKey` / `privateKey` 双形态同步清除；配置按字段合并，修复创建 / 编辑丢失 discovery / scopes / mapping 与 SAML 400。
- 安全告警豁免复核：tar 19 条 high `no-fix` 续期至 2027-03-31，中等 `glob #412` / `tar #406` 各有理由与 tracking；release 门禁实跑通过（critical 0 / high 20 全豁免 / medium 2）。
- 全量门禁与本轮 CI 全绿；阶段 31 归档、索引、roadmap、backlog 同步，`AGENTS.md §7.6` 经用户授权更新。

## 2. 大条目交付

| 大条目 | 结果 |
| :--- | :--- |
| M1 认证面 deep 安全审计 | 威胁模型 + 85 项检查表；审计报告 75 pass / 9 risk（findings 计 2 个 blocker，检查表 1 项）（SF-01 打码回写、SF-02 配置 schema 漂移）；SF-03 / 04 / 06 / 07 / 08 / 09 / 10 / 11 / 13 登记 backlog，SF-05 accepted。 |
| M2 SSO 凭据写回修复 | 后端写回语义、schema 对齐与合并、创建路径校验；前端「已配置 / 留空保留 / 二次确认清除」；安全规范新增 §1.5；四类回归单测。 |
| M3 安全告警豁免复核 | tar 19 条 high 续期；commitizen 6 与 medium 告警处置；release 门禁证据。 |
| M4 阶段收口 | 全量门禁（2016 用例 / 覆盖率 lines 79.88%）；CI Test（含 Visual Regression）/ Docker / VitePress 全绿；归档、索引、roadmap、backlog 与 `AGENTS.md §7.6` 更新。 |

## 3. 质量门

- `test` / `test:coverage`：271 文件 / 2016 用例通过；statements 79.72% / branches 68.27% / functions 72.9% / lines 79.88%。
- `lint`（0 error；23 条既有 warning，本次改动文件无新增）、`lint:css`、`ai:check`、`migration:check-imports`、`i18n:check`、`typecheck`、`build`、`migration:check-budget`（入口 CSS +6.53%，上限 +10%）、`lint:duplicate`（3.82% < 5%）、`docs:anchors`、`planning:check`、`audit:check`、`lint:md:check` 全部通过。
- `security:alerts --scope=release`：通过（critical 0 / high 20 全豁免 / medium 2 / low 0），豁免无过期项。
- `test:visual`：CI run `47811014101` 的 `Visual Regression` success；本地容器因 `better-sqlite3` native 构建失败未执行。
- 本轮 CI：Test、Visual Regression、Publish Docker Image、Deploy VitePress、Run TODO to Issue、Push on master、Security Auto Fix 全 success（head `0c3db01`）。

## 4. Review Gate 轮次

| 条目 | 轮次 | 结论 / 处理 |
| :--- | :--- | :--- |
| M1.1 | R1 Reject → R2 Pass | DB TLS 默认口径、表名、审计存储、分组引用与检查项矛盾修正后通过。 |
| M1.2 | R1 Reject → R2 Pass | D-06 补上游库行号、finding 编号改 SF-、pass 结论与证据对齐后通过。 |
| M1.3 | R1 Reject → R2 Pass | 完成态先于 Gate、backlog 复核点、§8 verified 条件修正后通过。 |
| M2.1 | R1 Reject → R2 Pass | 补 `privateKey` 写回保护、证书轮换、OIDC 私钥打码与测试后通过。 |
| M2.2 | R1 Pass | 清除后同步清空输入、SAML 双形态清除与重置标记修复后确认。 |
| M2.3 | R1 Pass | 修正创建字段路径后通过。 |
| M3 | R1 Pass（合并审查） | commitizen 版本口径、medium #406 tracking、证据细节修正后通过。 |
| M4.1 | R1 Reject → R2 Pass | jscpd 阈值、warning 分布、视觉待办登记修正后通过。 |
| M4.2 | R1 Reject → R2 Pass | 归档块 6 项、索引 / roadmap / backlog、`AGENTS.md §7.6` 更新核对通过（本记录随收口提交）。 |

## 5. 提交清单

- M1：`f4dd1b0`、`31a37b8`、`156f302`
- M2：`e4be9e7`、`455e923`、`fd900bd`、`02aca4f`
- M3：`8402405`、`fa1e655`、`9dd05cd`
- M4：`5013c08`
- 回填：`8453c97`、`0c3db01`
- 收口：本提交

## 6. 未覆盖边界与后续

- 审计结论基于静态审阅、定向单测与上游库源码，未做 HTTP 级黑盒验证；发布前冒烟与 CI 兜底。
- M2.2 的 SSO 编辑对话框交互由 CI Visual Regression 覆盖，未做人工浏览器逐项抽查。
- backlog 新增认证面审计移交 9 条（SF-03 / 04 / 06 / 07 / 08 / 09 / 10 / 11 / 13），各自带复核点；SF-05 accepted，M3.3 已复核严格配置口径。
- 下次月度 `deep` 优先复核 SSO 凭据写回与认证面审计移交项；UI 审计 `nextAudit=2026-12-11`。
- `AGENTS.md §7.6` 的 `lastSecurityAuditStatus=verified` 经用户 2026-12-07 明确授权（“开始归档”）后更新；`confirmedAt=2026-12-07`。
