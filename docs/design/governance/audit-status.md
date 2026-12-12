# 审计状态与证据

> 本文件是项目审计参数、最近审计日期、状态、证据路径与下一次审计日期的唯一事实源。
> `AGENTS.md` §7.6 只保留安全 / UI 审计的触发、节奏、发版门禁与闭环策略；`scripts/quality/check-audit-cadence.mjs` 读取本文件并机检字段、证据文件与逾期状态。
> `lastAudit` 是 `lastSecurityAudit` / `lastUiAudit` 的派生快照（取较晚者）；`nextAudit` 是两者按各自 cadence 推算的最早日期。
> `lastSecurityAuditCommit` / `lastUiAuditCommit` 是可选基线：存在时按 `commit..HEAD` 采集待审变更，用于精确排除已审提交；缺省时回退到 `--since=<lastAudit>`。

## 审计策略参数

| 项 | 值 |
| :--- | :--- |
| tier | `important` |
| externalExposure | `public-web` |
| securityCadence | `weekly` |
| uiCadence | `weekly + release` |
| lastAudit | `2026-12-12` |
| lastSecurityAudit | `2026-12-12` |
| lastSecurityAuditStatus | `verified` |
| lastSecurityAuditEvidence | `docs/design/governance/2026-12-12-security-audit.md` |
| lastSecurityAuditCommit | `3a344e76` |
| lastUiAudit | `2026-12-12` |
| lastUiAuditStatus | `verified` |
| lastUiAuditEvidence | `docs/design/governance/2026-12-12-ui-audit.md` |
| lastUiAuditCommit | `d18aa2d7` |
| nextAudit | `2026-12-19` |
| confirmedBy | `CaoMeiYouRen` |
| confirmedAt | `2026-12-12` |
| evidencePath | `docs/design/governance/` |

## 当前状态

- **安全**：2026-12-12 `standard` 周级审计通过；告警门禁通过，Code Scanning 0 open；21 high tar 与 4 moderate 继续按上游阻塞口径跟踪。最近一次认证面 `deep` 审计为 2026-12-07，下一次月度 `deep` 优先复核 SSO 凭据写回、认证面移交项与告警豁免。
- **UI**：2026-12-12 `deep` 审计通过；修复 es-ES / fr-FR 桌面登录方式 Tab 横向溢出 blocker，受影响矩阵已复验。
- **周回归**：2026-12-12 `Weekly Regression` #48989761610 通过（Release-equivalent Regression / Weekly Audit Reminder / Security Alert Gate）。
- **补审触发**：审计逾期、敏感面变更、安全告警变化或发版前门禁不满足时，按 `AGENTS.md` §7.6 尽快补审，不以“本周无变更”替代。
