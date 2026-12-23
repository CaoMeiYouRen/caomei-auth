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
| lastAudit | `2026-12-20` |
| lastSecurityAudit | `2026-12-20` |
| lastSecurityAuditStatus | `verified` |
| lastSecurityAuditEvidence | `docs/design/governance/2026-12-20-security-audit.md` |
| lastSecurityAuditCommit | `5ffa62ed` |
| lastUiAudit | `2026-12-20` |
| lastUiAuditStatus | `verified` |
| lastUiAuditEvidence | `docs/design/governance/2026-12-20-ui-audit.md` |
| lastUiAuditCommit | `5ffa62ed` |
| nextAudit | `2026-12-27` |
| confirmedBy | `CaoMeiYouRen` |
| confirmedAt | `2026-12-20` |
| evidencePath | `docs/design/governance/` |

## 当前状态

- **安全（2026-12-20 审计快照；最新告警状态见下方 2026-12-22 条目）**：2026-12-20 `standard` 周级审计通过（补做 #786）；告警门禁通过（critical 0 / high 22 全部豁免（21 tar + Code Scanning #20 误报）/ medium 5 非阻塞），Code Scanning 0 open；`css-what` override 8.1.0 因生产 `ERR_REQUIRE_ESM` 事故（见 [事故记录](./2026-12-20-css-what-esm-production-incident.md)）已回滚，`css-what` 恢复 6.2.2 / 7.0.0，#421–423 medium 告警已按 [研判记录](./2026-12-20-css-what-advisory-triage.md) 以 `tolerable_risk` dismiss（不阻塞发布，附复核条件）；21 high + 1 moderate tar 与 glob 继续按上游阻塞口径跟踪。最近一次认证面 `deep` 审计为 2026-12-07，下一次月度 `deep` 优先复核 SSO 凭据与 2FA 面（2027-01 到期）。
- **UI**：2026-12-20 `standard` 定向周审计通过；浮层 1003/1005 命中、label 点击聚焦、Admin 三页 + SSO 创建对话框 390 无横向溢出经定向浏览器验证；阶段 36–40 复用 2026-12-18 全量视觉 550 passed。UI-03（`CaomeiSelect` 必填 `aria-required=false`）已于 2026-12-21 随 caomei-ui 1.9.0 修复并复验关闭（真实浏览器 `aria-required=true` + 隐藏原生 `<select required>` + validity/提交拦截通过），见 [1.9.0 升级与复测](./2026-12-21-caomei-ui-1.9.0-upgrade.md)。
- **周回归**：周审计提醒 #786（2026-12-18 生成）已由本次补审处理并于 2026-12-20 关闭；完整周回归证据以最近一次 `Weekly Regression` workflow 与 [2026-12-20 审计摘要](./2026-12-20-security-audit.md) 为准。
- **依赖告警复核（2026-12-21）**：21 tar high `no-fix` 豁免维持至 2027-03-31；tar #406 与 glob #412 medium 因上游 / commitizen 4 兼容阻塞延后（不阻塞发布）；详见 [2026-12-21 依赖告警复核](./2026-12-21-dependency-alert-review.md)。
- **依赖告警修复（2026-12-22）**：`mysql2` 升级至 3.27.0、`parse5` 7.3.0 回移上游 8.1.1 修复补丁并补回归测试；首次 push 后生成 Dependabot #425（parse5 open high），已按 `hard-fix` 登记豁免至 2027-03-31；`check-alerts --scope=release` 复测通过（critical 0 / high 23 全部豁免：21 tar + parse5 #425 + Code Scanning #20 误报 / medium 4：tar #406 + css-what #421–423，原 glob #412 已被 GitHub withdrawn）；`pnpm audit` 仍因版本号报告 parse5 high（已打补丁）；详见 [2026-12-22 依赖安全告警修复](./2026-12-22-dependency-security-fix.md)。
- **依赖告警部分修复（2026-12-23）**：`htmlparser2@12>domutils: 4.1.2` 修复 `sanitize-html` 生产/dev 链的 `domutils@4.0.2 → 4.1.2`；`mjml` CJS 链残留 `domutils@3.2.2`/`2.8.0` 仍在受影响范围（domutils 2 high + 4 moderate，因上游无 CJS 兼容修复未全局 override），对应 Dependabot #431/#432 已按 `hard-fix` 登记豁免至 2027-03-31；同轮 CI 阻塞的 dev `es-toolkit` #426 经 1.53.0 → 1.54.0 修复；better-auth 1.7.29 已高于修复 1.7.16，无告警；详见 [2026-12-23 domutils 告警修复](./2026-12-23-domutils-alert-fix.md)。
- **补审触发**：审计逾期、敏感面变更、安全告警变化或发版前门禁不满足时，按 `AGENTS.md` §7.6 尽快补审，不以“本周无变更”替代。
