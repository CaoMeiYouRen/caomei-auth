# 2026-12-28 SF-03 / SF-06 / SF-10 用户裁定实施记录

> **状态**：**已完成并已推送（2026-12-28 push `c5601f6d`，CI / Docker / Pages / CodeQL 均 success；未触发 release / tag）**。
> **2026-12-29 回滚更新**：SF-06 方案 A 默认收紧导致既有自签数据库部署连接失败（`self-signed certificate in certificate chain`，不可接受），用户指示回滚默认行为 —— `DATABASE_SSL_REJECT_UNAUTHORIZED` 未设置时恢复为 `Boolean(DATABASE_SSL_CA)`（提供 CA 才校验，未提供 CA 兼容不校验）；显式 `true` / `false`（仅精确 `'false'` 关闭）、共享 TLS helper 与启动非阻断提示保留。下文涉及 SF-06「默认 `true`」的描述为 2026-12-28 历史记录，当前口径见 [SF-06 契约 §7](./2026-12-25-database-tls-default-policy.md#7-2026-12-29-回滚记录当前生效口径)。
> **触发**：用户 2026-12-28/29 裁定确认 SF-03、SF-06 默认安全行为，并按 M3.1 建议执行 SF-10 最小化；② 工程质量与 CI、③ Admin / 移动端、④ `seo-ready` 试点暂缓不启动。
> **关联契约**：[SF-03 默认策略与开关契约](./2026-12-25-sso-admin-attribute-grant.md)、[SF-06 数据库 TLS 默认策略](./2026-12-25-database-tls-default-policy.md)、[SF-10 指纹暴露评估](./2026-12-26-fingerprint-exposure-assessment.md)、[阶段 42 交付点门禁](./2026-12-26-phase42-gates.md)。

## 1. 用户裁定与实现映射

| 条目 | 用户裁定（原文定位） | 采纳方案 | 实现摘要 |
| :--- | :--- | :--- | :--- |
| SF-03 | 确认 SF-03 默认安全行为（契约 §3 / §6 推荐方案 A） | 默认 `SSO_ADMIN_ATTRIBUTE_GRANT=disabled`；`allowlist` 显式白名单；`legacy` 仅迁移过渡 | `utils/shared/sso-admin-role.ts` 纯函数解析角色；`lib/auth/sso.ts` `getRole` 接入常量注入；`env.ts` 读取三变量；启动守卫非法取值 strict 拒绝 / legacy 非阻断 warn；非字符串属性 fail-closed；既有管理员不自动降级（文档提示人工复核） |
| SF-06 | 确认 SF-06 默认安全行为（契约 §3 / §6 推荐方案 A，未提供 CA 仅启动提示）；**2026-12-29 用户指示回滚默认收紧** | 2026-12-28 曾默认 `rejectUnauthorized=true`；2026-12-29 回滚为：未显式设置时 `Boolean(DATABASE_SSL_CA)`（提供 CA 默认校验，未提供 CA 兼容不校验），显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` 仍可 opt-out | `utils/shared/database-tls.ts` 解析 / 启动提示 / TLS 选项构造；2026-12-28 曾将 `env.ts` 默认改为 `true`，2026-12-29 回滚为未设置时 `Boolean(DATABASE_SSL_CA)`；启动守卫无 CA 且校验开启记 error、兼容 / 显式关闭记 warn（均不阻断）；主应用与 prune-login-events / audit-oauth-fragment-redirects / revoke-two-factor-sessions 统一使用 helper，移除无条件 `rejectUnauthorized:false` |
| SF-10 | 按 M3.1 最小化建议执行（评估 §3 推荐 A + A/B 组合） | `/api` 默认隐藏版本（`API_EXPOSE_VERSION=true` 恢复）；匿名 `includeDisabled` 默认忽略、仅非匿名有效登录会话生效（`SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED=true` 恢复旧行为） | `utils/shared/api-exposure.ts` 纯函数；`server/api/index.ts` 默认 `data: {}`；`server/api/social/providers.get.ts` 通过 `getOptionalUserSession`（排除 `isAnonymous=true` 匿名插件会话，异常 fail-closed）限制 `includeDisabled`；个人中心登录调用保持原能力 |

**不夹带**：未启动 ② 工程质量 / CI、③ Admin / 移动端、④ `seo-ready` 试点；未实施 SF-07 静态加密 / SF-08 密钥轮换、全站 CSP nonce；未改 `AGENTS.md`、库表或其它安全默认值。

## 2. 提交清单（全部本地，未 push）

| 条目 | 提交 | 说明 |
| :--- | :--- | :--- |
| SF-03 | `99ba2e78` | `feat(security)` 默认关闭 SSO 属性直授（代码 + 测试 8 文件） |
| SF-03 | `e8ba07a0` | `docs(security)` 安全规范 / API 文档中英 / 契约文档 / 实施记录骨架（6 文件） |
| SF-06 | `5baa41f0` | `feat(security)` 默认校验证书链 + 主应用 / 维护 / 安全脚本统一 TLS helper（7 文件） |
| SF-06 | `79cd925f` | `test(security)` 默认校验与脚本入口回归测试（5 文件） |
| SF-06 | `1fb96f77` | `docs(security)` 安全规范 / 部署文档中英 / 翻译台账 / 契约（6 文件） |
| SF-10 | `9a4b1adf` | `feat(security)` `/api` 默认隐藏版本 + `includeDisabled` 会话限制（5 文件） |
| SF-10 | `6802b441` | `test(security)` 指纹最小化与匿名会话回归测试（6 文件） |
| SF-10 | `b25605b8` | `docs(security)` 安全规范 / API 文档中英 / `.env.example` / 翻译台账 / 评估文档（6 文件） |
| 收尾 | 本记录所在提交 | 实施记录完成、backlog / todo / audit-status / 阶段门快照同步 |

## 3. 文件变更概览

- **SF-03**：新增 `utils/shared/sso-admin-role.ts`；修改 `utils/shared/env.ts`、`lib/auth/sso.ts`、`server/utils/runtime-config-guard.ts`、`server/plugins/00-config-guard.ts`、`.env.example`、`docs/standards/security.md`、`docs/api/admin.md` + en-US、契约文档；测试 `tests/unit/utils/shared/sso-admin-role.spec.ts`、`sso-admin-env.spec.ts`、`tests/unit/server/runtime-config-guard.spec.ts`。
- **SF-06**：新增 `utils/shared/database-tls.ts`、`tests/unit/server/utils/database-tls-guard.spec.ts`、`tests/unit/server/config-guard-plugin.spec.ts`；修改 `utils/shared/env.ts`、`server/plugins/00-config-guard.ts`、`server/database/index.ts`、`scripts/maintenance/prune-login-events.mjs`、`scripts/maintenance/audit-oauth-fragment-redirects.mjs`、`scripts/security/revoke-two-factor-sessions.mjs`、相关测试、`.env.example`、`docs/standards/security.md`、`docs/deployment/database.md` + en-US、`docs/i18n/translation.md`、契约文档。
- **SF-10**：新增 `utils/shared/api-exposure.ts`、`tests/unit/utils/shared/api-exposure.spec.ts`、`tests/unit/server/api/index-exposed.spec.ts`、`tests/unit/server/api/social/providers.get.allow-anonymous.spec.ts`；修改 `utils/shared/env.ts`、`server/utils/get-user-session.ts`、`server/api/index.ts`、`server/api/social/providers.get.ts`、`tests/unit/server/api/index.spec.ts`、`social/providers.get.spec.ts`、`tests/unit/server/get-user-session.spec.ts`、`.env.example`、`docs/standards/security.md`、`docs/api/index.md` + en-US、`docs/i18n/translation.md`、评估文档。
- **治理**：`docs/plan/backlog.md`、`docs/plan/todo.md`、`docs/design/governance/audit-status.md`、`docs/design/governance/2026-12-26-phase42-gates.md`、本记录；`docs/api/index.md` 与 `tests/unit/server/api/index.spec.ts` 统一为 LF（仅新增内容，`git diff --check` 通过）。

## 4. Review Gate（独立审查，含 `security-guardian` 视角）

| 批次 | 轮次与结论 | 关键修复 | 工件 |
| :--- | :--- | :--- | :--- |
| SF-03 | R1 Reject → R2 Pass | 补齐安全规范 / API 文档 / 契约状态；补 env 层动态 import 测试；清理告警分支 | `artifacts/review-gate/2026-12-28-sf03-default-policy.md` |
| SF-06 | R1 Reject → R2 Reject → R3 Reject → R4 Pass | 维护 / 安全脚本统一 TLS helper；补启动接线 / strict / 脱敏 / 透传测试；修正无 CA 提示分支与文档口径 | `artifacts/review-gate/2026-12-28-sf06-db-tls-default.md` |
| SF-10 | R1/R2 Reject → R3 Pass → R4 Pass | `getOptionalUserSession` 排除 `isAnonymous=true` 匿名插件会话并修正类型；合并重复测试；评估文档改为已实施口径；恢复 JSON 之外的文档 / 测试换行规范 | `artifacts/review-gate/2026-12-28-sf10-fingerprint-minimization.md` |

## 5. 质量门与验证（2026-12-28 最终树）

| 门 | 结果 |
| :--- | :--- |
| `pnpm lint`（含 `lint:check` 语义） | 通过：0 error / 23 既有 warning |
| `pnpm lint:css` | 通过 |
| `pnpm lint:md:check` / `docs:anchors`（374 文件） / `planning:check` / `ai:check` / `audit:check` | 通过 |
| `pnpm typecheck` | 通过 |
| `pnpm test`（全量） | **294 文件 / 2223 用例通过** |
| `pnpm build` | 通过：1m23s；client 10.19 MB / server 8.82 MB / Nitro 75.00 MB |
| `pnpm migration:check-budget` | 通过：入口 CSS 399733 → 428733 B（+7.25%，上限 +10%）；入口 JS 725600 B（记录） |
| `pnpm security:alerts` | 通过：已豁免 high 25 / 非阻塞 8，无新增 high（2026-12-26 审计快照记 medium 9，现为非阻塞 8，差异来自 GitHub 告警状态随时间变化 / 分类口径，无新增 high） |
| 构建产物冒烟（默认 env） | `GET /api` → `data: {}`（无 `version`）；`GET /api/social/providers?includeDisabled=true`（匿名）→ 仅返回 `github`（已启用），未泄漏禁用渠道 |
| 构建产物冒烟（`API_EXPOSE_VERSION=true` + `SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED=true`） | `GET /api` → `data.version: "1.23.0"`；`GET /api/social/providers?includeDisabled=true` → 12 项含 `google enabled=false`（旧行为恢复） |
| 定向测试 | SF-03（sso-admin-role / env / guard）17 用例；SF-06（database-tls / config-guard-plugin / scripts）含 prune / audit / revoke 共 44+ 用例；SF-10（api-exposure / index / providers / get-user-session / composables）通过 |

> 无可见 UI 变化（仅服务端配置 / API 暴露面 / 脚本 TLS 连接），**V 跳过真实浏览器 UI 验证**；API 行为通过单测 + 构建产物 HTTP 冒烟验证。未修改 / 重新生成视觉基线。

## 6. 未覆盖边界、残余与后续

- **无 blocker**；三批独立 Review Gate 均终态 Pass。
- 既有告警跟踪不变：high 25 豁免（21 tar `no-fix` + parse5 #425 + domutils #431/#432 `hard-fix` 至 2027-03-31；Code Scanning #20 `false-positive` 至 2027-05-31）、medium 非阻塞。未新增 / 修改豁免。
- 待后续 / 待用户另行裁定：SF-07 静态加密、SF-08 OAuth 密钥轮换、全站 CSP nonce；②③④ 暂缓不启动。
- 行为变更发布说明：SF-03 默认不再按 IdP 属性授 admin、SF-10 `/api` 默认不返回版本号与匿名 `includeDisabled` 忽略；SF-06 默认收紧已于 2026-12-29 回滚（恢复提供 CA 才校验，未提供 CA 兼容不校验），仅保留共享 TLS helper 与启动提示——升级需按各契约迁移说明处理。
- 残留优化（非阻塞）：`getOptionalUserSession` 静默 catch 为 fail-closed 未加观测；与中间件存在一次重复会话查询；未新增 `/api/social/providers` 缓存头（后续可评估 `Cache-Control: private, no-store`）。
- 下次周审计（2027-01-02）将复核本次默认策略变更（含 2026-12-29 SF-06 默认收紧回滚）；2026-12-28 提交已于 `c5601f6d` 推送，2026-12-29 回滚提交另行推送触发重新部署。
