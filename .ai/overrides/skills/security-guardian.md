# security-guardian 项目覆盖

> 只写与全局 `security-guardian` 默认值的差异；核心流程与四类任务路由以全局技能为准。
> 项目政策事实源：`AGENTS.md` §7.4 / §7.6、`docs/standards/security.md`、`SECURITY.md`。

- **等级与暴露面**：`tier=important`，`externalExposure=public-web`。本项目是公网认证平台，涉及登录、会话、OAuth / SSO、2FA 与敏感数据，禁止按“内部系统”或“普通项目”降级。
- **敏感面**：better-auth 登录 / 会话 / 账号恢复、2FA / 恢复码 / 可信设备、OAuth / SSO / 社交登录、管理员角色与权限、密码重置、邮箱 / 短信 / 验证码、文件上传、外部 webhook、加密与密钥、日志脱敏。
- **审计触发**：修改上述敏感面、路径鉴权、Zod 输入校验、数据写入、密钥 / 环境变量、外部请求、安全配置；Dependabot / Code Scanning / 安全公告；外部访问面变化；安全修复落地。
- **周期**：安全每周至少一次轻量巡检 + 本周敏感 diff 定向；每月至少一次 `deep`；发版前按 `AGENTS.md` §7.6 生成审计证据。最近审计日期、状态与证据见 [审计状态与证据](../../../docs/design/governance/audit-status.md)；下一次 `deep` 优先复核 SSO 凭据写回、认证面移交项与告警豁免。
- **发布门禁**：`pnpm security:alerts`（`scripts/security/check-alerts.mjs`）扫描 `open` + `dismissed`；`critical` 不可豁免；`high` 仅按 `no-fix` / `hard-fix` / `false-positive` 且与告警状态匹配时登记；豁免台账 `.github/security-alert-exemptions.json`；扫描失败 fail closed。
- **漏洞研判**：按 `docs/standards/security.md` §5.1.4，公告 / 私下报告只落本地 `.session/security-triage/<YYYY-MM-DD>.md`，不得写入 issue / PR / 评论 / 远端分支；人工批准前不修复、不发布。
- **运行时 CVE**：以线上 / 镜像实际版本为准，不以 `package.json` / lockfile 声明代替；拿不到部署版本时写“需核对部署版本”；版本区间查不到不等于安全。
- **修复复验**：必须有修复前失败用例或等价验证、绕过用例、对称入口、fail-closed 证据；只改触发点不算完成。
- **本项目高风险点**：`server/utils/client-ip.ts` 的 `resolveRequestIp` / `TRUSTED_PROXIES`（禁止裸取 XFF 首段）；路径鉴权先归一化；SSO 凭据打码值不得回写真实密钥；OAuth 回环 / fragment 迁移按阶段 25 手册；2FA 覆盖与账号恢复按 `docs/standards/security.md` §1.3 / §1.4。
- **证据**：审计摘要提交到 `docs/design/governance/`；原始日志 / 大 JSON 放 gitignored `artifacts/`；本地研判放 `.session/security-triage/`。
- **命令**：`pnpm security:alerts`、`pnpm lint`、`pnpm typecheck`、`pnpm test`；涉及路由 / 鉴权时补定向测试与构建。
- **全局副本缺失时**：运行 `pnpm setup:ai:check-global` 按提示安装，不在项目内恢复 vendor 副本。
