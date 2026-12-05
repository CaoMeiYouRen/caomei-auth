# 2026-12-05 审计节奏与全局技能去重落地记录

> **关联**：[#779](https://github.com/CaoMeiYouRen/caomei-auth/issues/779)、[#780](https://github.com/CaoMeiYouRen/caomei-auth/issues/780)；上游提案 [审计节奏与触发](https://github.com/CaoMeiYouRen/cmyr-skills-agents/blob/master/docs/proposals/2026-12-05-audit-cadence.md)、[全局技能去重](https://github.com/CaoMeiYouRen/cmyr-skills-agents/blob/master/docs/proposals/2026-12-05-global-skill-dedup.md)。
> **状态**：已落地（审计门禁阶段一：先证据、后硬阻断）。

## 1. 决策

- **审计等级**：`tier=important`，`externalExposure=public-web`。本项目是公网认证平台，涉及登录、会话、OAuth / SSO、2FA 与敏感数据，不降级。
- **节奏**：安全每周、UI 每周 + 发版；每周为轻量巡检 + 本周变更定向，每月至少一次 `deep`。
- **发版门禁**：blocker 必须修复并 `verified`；当前 `release.yml` 只生成审计证据报告，非阻断；下一阶段切换为 `--strict` 硬阻断。
- **证据路径**：审计摘要提交到 `docs/design/governance/`，原始截图 / 大 JSON 放 gitignored `artifacts/`。
- **全局技能**：`security-guardian` / `ui-validator` 使用上游 canonical 技能；项目删除本地 vendor 副本，只保留 `.ai/overrides/skills/<name>.md`。全局缺失时运行 `pnpm setup:ai:check-global` 按提示安装，不恢复本地副本。

## 2. 落地内容

- `AGENTS.md` §7.6 增加审计策略表、触发条件、分阶段发版门禁与闭环要求；§6.2 增加全局 canonical 技能去重规则。
- 新增 `.ai/overrides/skills/security-guardian.md`；更新 `.ai/overrides/skills/ui-validator.md`。
- 更新 `full-stack-master` / `ui-validator` agent 与 2026-12-04 UI 审计文档的技能引用。
- 新增 `scripts/quality/check-audit-cadence.mjs`（CLI）、`audit-cadence-lib.mjs`（解析 / 校验 / 变更采集）与 `audit-cadence-reports.mjs`（周报 / 发版报告），入口为 `pnpm audit:check` / `pnpm audit:release`。
- 新增 `scripts/setup/check-global-skills.mjs`（`pnpm setup:ai:check-global`）。
- 新增 `scripts/ai/check-global-skill-vendoring.mjs`，由 `pnpm ai:check` 串联执行“不得 vendor 全局 canonical 技能 / override 必须存在”的机检。
- `regression-weekly.yml` 增加周审计追踪 Issue；`release.yml` 增加发版审计证据报告。
- 修正 `docs/standards/security.md` 的周回归时间漂移（周五 20:00 UTC+8）。

## 3. 验证与证据

- `pnpm ai:check`
- `pnpm audit:check`
- `pnpm lint:md:check`
- `pnpm docs:anchors`
- `pnpm setup:ai:check-global`
- 单元测试：`tests/unit/scripts/check-audit-cadence.spec.ts`、`check-global-skill-vendoring.spec.ts`、`check-global-skills.spec.ts`

## 4. 后续

- `nextAudit`: 2026-12-09（安全 12-02 + weekly 与 UI 12-04 + weekly 的最早到期日）；下一次月度 `deep` 优先补认证面安全审计（最近一次安全记录是 2026-12-02 的整改复盘，不是全量安全审计；安全状态保持 `open` 直到 deep 完成）。
- 审计证据与 blocker 修复在 `docs/design/governance/` 与 `todo.md` / `backlog.md` 之间同步。
- 观察一个发布周期后，将 `release.yml` 的 `pnpm audit:release` 切换为 `--strict`。
- 上游全局技能的 `audit-cadence` 相对链接在全局目录缺失 `standards/` 时会断链；项目以 `AGENTS.md` §7.6 为事实源，并向上游反馈。
