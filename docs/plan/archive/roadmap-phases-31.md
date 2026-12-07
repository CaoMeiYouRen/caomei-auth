# 阶段 31 里程碑：认证面安全审计与凭据写回收口

> 归档日期：2026-12-07；阶段正文见 [todo-archive-phases-31](./todo-archive-phases-31.md)，收口记录见 [2026-12-07-phase31-closure](../../design/governance/2026-12-07-phase31-closure.md)，范围登记见 [2026-12-07-phase31-registration](../../design/governance/2026-12-07-phase31-registration.md)。

- **M1 认证面 deep 安全审计（完成）**：交付 [威胁模型与 85 项检查表](../../design/governance/2026-12-07-auth-surface-threat-model.md) 与 [审计报告](../../design/governance/2026-12-07-auth-surface-security-audit.md)；75 pass / 9 risk（findings 计 2 个 blocker）；SF-03 / 04 / 06 / 07 / 08 / 09 / 10 / 11 / 13 登记 backlog，SF-05 记为 accepted，`lastSecurityAuditStatus` 由 `open` 转 `verified`。
- **M2 SSO 凭据写回修复（完成）**：`***` / 空串视为未修改，`clearSecrets` 显式清除；顶层 `clientSecret` 与 `oidcConfig.clientSecret`、`private_key_jwt` / SAML 私钥双形态同步清除；配置按字段合并；创建拒绝打码值；前端改「已配置 / 留空保留 / 二次确认清除」；安全规范新增 §1.5。
- **M3 安全告警豁免复核（完成）**：`@mapbox/node-pre-gyp@2.0.3` 仍声明 tar `^7.4.0`、tar 8.1.4 不兼容，19 条 high 续期至 2027-03-31；commitizen 最新 6.0.0 已不依赖 glob，仍属 major 迁移；release 门禁实跑通过（critical 0 / high 20 全豁免 / medium 2）。
- **M4 阶段收口（完成）**：全量门禁通过（2016 用例、覆盖率 lines 79.88%）；CI Test（含 Visual Regression）/ Docker / VitePress 全绿；`AGENTS.md §7.6` 状态更新经用户授权，归档与索引同步。
- **后续义务**：backlog 新增认证面审计移交 9 条；SSO 编辑对话框已由 CI Visual Regression 覆盖；下次月度 `deep` 优先复核 SSO 凭据写回与告警豁免；UI 审计 `nextAudit=2026-12-11`。
