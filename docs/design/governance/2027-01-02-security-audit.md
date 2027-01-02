# 2027-01-02 安全审计：周级巡检与发布前复核（自 2026-12-26 基线）

> **状态**：已完成，Gate `Pass`（无新增 blocker / 无新增未豁免 high / critical 0；既有 high 豁免台账有效，本次未改动豁免）。
> **审计深度**：`standard`（周级计划审计 + 发布前复核；`nextAudit=2027-01-02`）；定向复核自上次安全审计基线 `5976ee51` 至 HEAD `d5ea0dfe` 的安全敏感变更。
> **触发**：用户 2027-01-02 指示发布前检查（周回归 / UI 审查 / 安全审查）；`check-audit-cadence --weekly` 识别 14 个安全敏感文件变更（`needsSecurityAudit=true`），UI 变更 1 个文件（见 [UI 审计](./2027-01-02-ui-audit.md)）。
> **事实源**：[安全开发规范](../../standards/security.md) §5.1.3 / §5.1.4、[AGENTS §7.4 / §7.6](../../../AGENTS.md)、[审计状态](./audit-status.md)；告警报告 `artifacts/security-audit/2027-01-02-alert-report.md` / `.json`（gitignored）。

## 1. 变更面复核（`5976ee51..d5ea0dfe`）

`node scripts/quality/check-audit-cadence.mjs --weekly` 识别安全敏感文件：`lib/auth/sso.ts`、`package.json`、`pnpm-lock.yaml`、`scripts/security/revoke-two-factor-sessions.mjs`、`server/api/index.ts`、`server/api/social/providers.get.ts`、`server/database/index.ts`、`server/plugins/00-config-guard.ts`、`server/utils/get-user-session.ts`、`server/utils/runtime-config-guard.ts`、`utils/shared/api-exposure.ts`、`utils/shared/database-tls.ts`、`utils/shared/env.ts`、`utils/shared/sso-admin-role.ts`（`errors=[]`、`changeCollectionFailed=false`）。复核结论：

| 分组 / 文件 | 变更性质 | 安全结论 |
| :--- | :--- | :--- |
| `lib/auth/sso.ts`、`utils/shared/sso-admin-role.ts`、`server/utils/runtime-config-guard.ts`、`server/plugins/00-config-guard.ts`、`utils/shared/env.ts` | SF-03：`getRole` 改为共享 `resolveSsoAdminRole`；默认 `SSO_ADMIN_ATTRIBUTE_GRANT=disabled`（不再按 IdP department / jobTitle 直授 admin）；`allowlist` 仅精确匹配白名单；`legacy` 仅迁移过渡并启动 warn；非字符串属性 fail-closed；非法取值回落 disabled / 严格模式拒绝启动 | 收紧权限边界，无鉴权放宽；现有管理员不自动降级（文档提示人工复核）；单测覆盖默认 / allowlist / legacy / 非法值（`sso-admin-role.spec.ts`、`sso-admin-env.spec.ts`、`runtime-config-guard.spec.ts` 通过） |
| `utils/shared/database-tls.ts`、`server/database/index.ts`、`utils/shared/env.ts`、`scripts/maintenance/prune-login-events.mjs`、`scripts/maintenance/audit-oauth-fragment-redirects.mjs`、`scripts/security/revoke-two-factor-sessions.mjs`、`server/plugins/00-config-guard.ts` | SF-06：主应用与维护 / 安全脚本统一 `buildDatabaseSslOptions` / `buildDatabaseSslOptionsFromEnv`，移除脚本无条件 `rejectUnauthorized: false`；2026-12-29 按用户指示回滚默认收紧：未设置 `DATABASE_SSL_REJECT_UNAUTHORIZED` 时恢复 `Boolean(DATABASE_SSL_CA)`（提供 CA 默认校验、未提供 CA 兼容不校验）；显式值仅精确 `'false'` 关闭校验（fail-closed）；启动期非阻断提示，日志不输出 CA | 回滚为兼容默认，残余风险（无 CA 默认不校验）已登记 backlog 与契约 §7，部署侧建议补 CA 或显式 `true`；脚本与主应用同口径，无硬编码关闭校验；`database-tls-guard.spec.ts` / `config-guard-plugin.spec.ts` / 脚本单测通过 |
| `utils/shared/api-exposure.ts`、`server/api/index.ts`、`server/api/social/providers.get.ts`、`server/utils/get-user-session.ts` | SF-10：`/api` 默认隐藏 `data.version`（`API_EXPOSE_VERSION=true` 恢复）；`/api/social/providers` 匿名 `includeDisabled=true` 默认忽略，仅非匿名有效会话生效（`getOptionalUserSession` 排除 `isAnonymous=true` 匿名插件会话，解析异常 fail-closed），兼容开关 `SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED=true` | 降低接口指纹暴露与匿名枚举；未新增 API 路由 / 实体；身份判定只收紧；单测（`api-exposure.spec.ts`、`api/index.spec.ts`、`api/index-exposed.spec.ts`、`social/providers.get*.spec.ts`、`get-user-session.spec.ts`）通过 |
| `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`patches/parse5@7.3.0.patch` | 依赖治理：node-forge 1.4.4 → 1.5.0（GHSA-9qhm-wq3j-j774 / GHSA-q5xr-2c22-5qfr 等 7 条清零）；js-yaml 4.3.2 → 4.3.3、ws 8.23.1 → 8.23.4（5 条 HIGH 清零）；lru-cache 锁文件重复键修复（`cf745b94`）；Dependabot 小版本升级（Vue 3.5.48、@nuxtjs/i18n 10.8.0、twilio 6.4.1、@sentry/nuxt 11.29.0、@aws-sdk/client-s3、sanitize-html、vue-echarts、lru-cache、sass、commitlint、stylelint-config-cmyr、ua-parser-js、lint-staged）；caomei-ui 1.9.1 → 1.9.2（reka-ui 2.13.1 / vue-table 9.3.8，无无关漂移） | 均为已审计的定向修复 / 小版本更新；`pnpm audit --registry=https://registry.npmjs.org` high 24（全部既有豁免覆盖）、moderate 22 / low 7 非阻塞；无新增未豁免 high；未改无关依赖策略 / 豁免台账 |
| `server/database/index.ts`、`lib/auth/sso.ts` 其他修改 | 仅为 SF-03 / SF-06 / SF-10 接线与类型收窄；无新增数据库实体 / 表结构 / 权限分支；`server/api` 仅修改既有 `/api` 与 `/api/social/providers` 两个 handler，无新增端点 | 输入校验沿用共享 Zod Schema；未引入用户可控 SQL / 命令执行；无敏感信息写入日志 |
| 文档与测试夹具：`docs/design/governance/2026-12-28-sf03-sf06-sf10-implementation.md`、`2026-12-30-phase42-closure.md`、`2026-12-31-js-yaml-ws-alert-fix.md`、`2026-12-29-node-forge-alert-fix.md`、`2027-01-02-caomei-ui-1.9.2-upgrade.md`、`2027-01-02-sf07-envelope-encryption-design.md`、`.env.example`、`docs/standards/security.md`、`509b3ee0` 测试夹具（会话过期时间改为 2099 年） | 文档 / 测试夹具与 `.env.example` 占位注释；SF-07 仅设计方案（应用层信封加密，待用户确认后实施，未改代码 / 库表 / 环境变量）；无真实 secret；`.env.example` 为占位值 | 无凭据泄漏、无安全行为放宽；`git ls-files` 仅 `.env.example`，无 `.env` 入库 |

**未改**：`server/utils/client-ip.ts`、`utils/shared/auth-disabled-paths.ts`、`server/middleware/2-auth.ts`、`server/middleware/0-headers.ts`、上传 / 2FA / 会话撤销逻辑、实体与库表结构（相对审计基线 `5976ee51`）；未改 GitHub Actions 权限 / secrets（SHA 钉定检查通过）。

## 2. 依赖与安全告警

| 检查 | 命令 | 结果 |
| :--- | :--- | :--- |
| 安全告警门禁（weekly） | `GH_TOKEN=… CODE_SCANNING_TOKEN=… node scripts/security/check-alerts.mjs --scope=weekly --report=artifacts/security-audit/2027-01-02-alert-report.md --json=…` | ✅ 通过：`passed=true`，blocking 0；total 54 = high 25（全部既有豁免）+ medium 22（非阻塞）+ low 7（非阻塞）；critical 0；staleExemptions 0 / configErrors 0 |
| Dependabot alerts（open） | `gh api repos/…/dependabot/alerts?state=open` | 24 high（21 tar `no-fix` + parse5 #425 `hard-fix` + domutils #431/#432 `hard-fix`）、22 medium、7 low；high 全部登记且在有效期 |
| Code Scanning alerts | `gh api repos/…/code-scanning/alerts` | open 0；dismissed 1 条（#20 `js/insufficient-password-hash`，`false positive`，2026-11-05 复核结论有效） |
| Secret Scanning alerts | `gh api repos/…/secret-scanning/alerts?state=open` | open 0 |
| 本地依赖审计（信息性） | `pnpm audit --registry=https://registry.npmjs.org --json` | 退出码 1：high 24 + moderate 22 + low 7；模块 tar / domutils / parse5 / css-what / glob / minimatch / @isaacs/nonrecursive-glob-match；与 GitHub 口径一致，无新增未豁免 high |
| 豁免台账 | `.github/security-alert-exemptions.json` + check-alerts 输出 | 25 条：`no-fix` 21（tar）、`hard-fix` 3（parse5 #425、domutils #431/#432）、`false-positive` 1（Code Scanning #20）；到期 2027-03-31（24 条，剩余 88 天）/ 2027-05-31（#20）；本次**未新增 / 修改 / 删除豁免** |

## 3. 关键控制复核

- **鉴权 / 权限 / 敏感面**：本次未改管理员鉴权中间件、SSO 管理端点禁用列表、OAuth 客户端权限或角色同步；SF-03 收紧 SSO 角色映射默认（不再按 IdP 属性直授 admin），SF-10 收紧匿名枚举与版本暴露；无越权 / 鉴权放宽路径。
- **输入校验与写入**：`server/api/index.ts` 与 `server/api/social/providers.get.ts` 为既有端点修改，沿用共享 Zod / 会话校验；`getOptionalUserSession` 解析失败按匿名 fail-closed；无新增写库入口或数据库实体变更。
- **日志与脱敏**：新增日志仅记录错误 message / 计数 / 策略值，不含 secret / CA / token；SF-06 启动提示不输出 CA 内容；本次审计未读取或打印真实 secret / token；`.env` 未入库。
- **外部调用与响应头**：未新增外部调用 / 依赖超时口径回归；CSP 响应头（`object-src 'none'` / `form-action 'self'`）保持 2026-12-26 审计基线，未被本次变更修改。
- **供应链**：`quality:actions-pinning` 通过（写权限 workflow 均 SHA 钉定）；Dockerfile / CI Node 固定 `26.15.1`；`caomei-ui 1.9.2` 仅同步 `reka-ui` / `@tanstack/vue-table` 必要传递依赖；无新增直接运行时依赖。
- **CI / 定时任务**：`HEAD d5ea0dfe` 上 Test（含 Visual Regression）`53287920839`、Publish Docker Image（含 Security alert gate）`53287920797`、Deploy VitePress `53287920782`、CodeQL `53287920197` 全部 success；Dependabot Updates 两个 run success。

## 4. Findings

| 编号 | 级别 | 结论 |
| :--- | :--- | :--- |
| SEC-01 | warning（既有） | 25 条 high 沿用既有豁免：21 tar `no-fix`（至 2027-03-31，上游 `@mapbox/node-pre-gyp` 未支持 tar 8）、parse5 #425 与 domutils #431/#432 `hard-fix`（至 2027-03-31，CJS 兼容阻塞；parse5 已打补丁）、Code Scanning #20 `false-positive`（至 2027-05-31）。本次未新增 / 修改豁免。 |
| SEC-02 | observation | 非阻塞 medium 22 / low 7（tar / domutils / parse5 / css-what / glob / minimatch / @isaacs/nonrecursive-glob-match）；其中 glob / minimatch 既有跟踪，新增部分随 Dependabot / 上游版本变化产生；不阻塞本次发布，后续版本窗口继续处置。 |
| SEC-03 | observation | SF-06 默认策略在 2026-12-29 已按用户指示回滚为 `Boolean(DATABASE_SSL_CA)`（提供 CA 默认校验、未提供 CA 兼容不校验）；残余风险已登记 backlog §3.1，建议部署侧补 `DATABASE_SSL_CA` 或显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=true`。 |
| SEC-04 | observation | SF-07 应用层信封加密方案（2027-01-02 设计）、SF-08 OAuth 密钥轮换与全站 CSP nonce 仍待实施 / 用户裁定；本次未改代码或默认行为。 |
| SEC-05 | observation | GitHub issue #789（周审计提醒）与 #114（讨论帖）保持 open，未修改 / 关闭；下一次周审计按 `audit-status` 为 2027-01-09；2027-01 月度 `deep` 安全审计到期（优先 SF-07 凭据与 2FA 面），建议后续安排。 |

无新增 blocker；无需要立即修复的认证面 / 权限 / 泄露缺陷。

## 5. Gate 与未覆盖边界

- **Gate：Pass**。告警门禁通过、无新增未豁免 high / critical、豁免台账有效、敏感 diff 复核无越权 / 凭据泄露 / 鉴权放宽；质量门与测试见 [2027-01-02 周回归记录](./2027-01-02-weekly-regression.md)。
- **未覆盖边界**：未执行线上部署 / 镜像运行时核对；未执行认证面月度 `deep` 审计（上次 2026-12-07，2027-01 到期，优先 SF-07 凭据与 2FA 面）；未做外部渗透 / 黑盒扫描；未修改 GitHub issue / 告警状态（不 dismiss / 不豁免 / 不放宽阈值）。
- **状态回填**：本次审计完成后已同步 `audit-status`（`lastSecurityAudit=2027-01-02`、`lastSecurityAuditStatus=verified`、`lastSecurityAuditEvidence`、`lastSecurityAuditCommit=d5ea0dfe`、`nextAudit=2027-01-09`）。
