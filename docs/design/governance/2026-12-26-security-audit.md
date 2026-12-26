# 2026-12-26 安全审计：周级巡检（自 2026-12-20 基线）

> **状态**：已完成，Gate `Pass`（无新增 blocker；无新增告警条目 / 无新增未豁免 high；既有 high 豁免台账有效，本次未改动豁免）。
> **审计深度**：`standard`（周级计划审计；`nextAudit=2026-12-27` 提前一日执行）；定向复核自上次安全审计基线 `5ffa62ed`（2026-12-20）至 HEAD `011051c7` 的敏感变更。
> **触发**：用户 2026-12-26 指示执行周回归 / UI / 安全审计；`check-audit-cadence --weekly` 识别 25 个安全敏感文件变更（`needsSecurityAudit=true`）。
> **事实源**：[安全开发规范](../../standards/security.md) §5.1.3 / §5.1.4、[AGENTS §7.4 / §7.6](../../../AGENTS.md)、[审计状态](./audit-status.md)；告警报告 `artifacts/security-audit/2026-12-26-alert-report.md`（gitignored）。

## 1. 变更面判定（`5ffa62ed..011051c7`）

`node scripts/quality/check-audit-cadence.mjs --weekly` 报告自 2026-12-20 起 25 个安全敏感文件（`errors=[]`、`warnings=[]`、`changeCollectionFailed=false`）。分组复核：

| 分组 / 文件 | 变更性质 | 安全结论 |
| :--- | :--- | :--- |
| `.github/workflows/{docker,docker-publish,release,regression-weekly,docs,test}.yml`、`Dockerfile` | Node `lts/*` → 固定 `26.15.1`（8 处）；Dockerfile 基镜像 `:latest` → `26.15.1-alpine3.23`；`actions/*` SHA 钉定与权限块未改 | 降低运行时 / 基镜像漂移；不改变 secrets、permissions 或发布路径；CI 曾实测拉取构建成功 |
| `.github/workflows/todo.yml`（删除） | 移除 `alstr/todo-to-issue-action`（含 `issues: write`）与对应守卫测试 | 缩减写权限与第三方 action 面；无误触发 issue |
| `.github/mergify.yml` | 新增 dependfix 自动合并规则 | 仅 `base=master` + `dependfix[bot]` + 非 draft + `Test` 与 `Visual Regression` 必需检查全绿才 rebase merge；不放宽现有规则 |
| `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`patches/*`、`.nuxtrc` | caomei-ui 1.8.0→1.9.0、mysql2→3.27.0、parse5 7.3.0 补丁（回移 8.1.1 修复）+ devDep 8.1.1、domutils（htmlparser2@12）4.0.2→4.1.2、es-toolkit→1.54.0、axios override→^1.22.0（解析 1.23.0）、ESLint 10/Vitest 5/@nuxt/test-utils 4.5.0、移除 css-what 8.1.0 override；新增 3 条豁免（#425 / #431 / #432 `hard-fix` 至 2027-03-31） | 均为已登记告警的定向修复 / 工具链现代化；`pnpm install --frozen-lockfile --offline` 与全量测试 / 构建通过；无新增未豁免 high（基线 high 22→25 为 2026-12-22/23 已登记豁免的 parse5 #425、domutils #431/#432）；高风险 ESM override 已回滚并维持跟踪 |
| `lib/auth/sso.ts`、`utils/shared/sso-trust-precondition.ts`、`server/utils/runtime-config-guard.ts`、`server/plugins/00-config-guard.ts` | SF-04：SSO 常量抽到共享模块；启动守卫合并 `trustEmailVerified` 前提检查（`providersLimit=0` 且 `/sso/register` 在 `disabledPaths`） | 角色映射 `getRole` 与默认行为未改；当前配置零违规；省略 `STRICT_RUNTIME_CONFIG` 时仍仅告警（与 SF-05 既有口径一致），strict 模式拒绝启动；无鉴权放宽、无循环依赖 |
| `server/middleware/0-headers.ts` | CSP 追加 `object-src 'none'`、`form-action 'self'`（未设 `default-src` / `script-src` / `style-src`，无全站 nonce） | 收紧点击劫持 / 插件 / 表单外发面；不影响同源 fetch 表单与 OAuth 导航；单测 + 构建产物实测响应头通过 |
| `server/utils/external-timeout.ts`、`server/utils/email/{factory,index}.ts`、`server/utils/sms/providers/{spug,twilio}.ts`、`server/storage/{s3,vercel-blob}.ts`、`utils/shared/env.ts` | SF-13：显式超时（邮件 15s / 短信 15s / 存储 30s，解析限 1..2147483647）；超时错误映射保留 cause、非超时原样抛出；Vercel Blob 以自有 `AbortController` 中止避免库默认 10 次退避重试 | 不改变正常成功路径与返回结构；错误日志仅记录 `message`（不序列化 cause / token）；无外部请求无限等待；定向与真实库测试通过 |
| `.env.example`、`docs/standards/security.md`、阶段 42 契约 / 评估文档（非敏感面） | 超时配置样例、CSP / 外部超时规范、SF-03 / SF-06 契约（未实施默认变更）、SF-10 / SF-07 / SF-08 评估 | 无真实 secret；SF-03 / SF-06 默认安全行为未变 |

未改 `server/utils/client-ip.ts`、`utils/shared/auth-disabled-paths.ts`、`server/middleware/2-auth.ts`、上传 / 2FA / 会话撤销 / 凭据存储逻辑；`git diff 5ffa62ed..HEAD` 未新增 API 端点、数据库实体或权限判定分支。

## 2. 依赖与安全告警

| 检查 | 命令 | 结果 |
| :--- | :--- | :--- |
| 安全告警门禁（weekly） | `GH_TOKEN=… CODE_SCANNING_TOKEN=… node scripts/security/check-alerts.mjs --scope=weekly --report=artifacts/security-audit/2026-12-26-alert-report.md --json=…` | ✅ 通过：`passed=true`，blocking 0；总计 34 = high 25（全部既有豁免）+ medium 9（非阻塞）；critical 0 / low 0。本次未新增 / 删除告警条目或豁免（high 较 2026-12-20 的 22 增加 3 条来自 2026-12-22/23 已登记豁免的 #425/#431/#432） |
| 本地依赖审计（信息性） | `pnpm audit --registry=https://registry.npmjs.org --json` | 退出码 1：high 24 + moderate 8（advisories 32；模块 tar / css-what / parse5 / domutils）；tar 21 high 为 no-fix 豁免项、parse5 high 已由 `patches/parse5@7.3.0.patch` 修复但按版本仍报、domutils 残留为 CJS 链；本地 axios 已升至 1.23.0 不再报 |
| 豁免台账 | `.github/security-alert-exemptions.json` + check-alerts 输出 | 25 条：`no-fix` 21（tar）、`hard-fix` 3（parse5 #425、domutils #431/#432）、`false-positive` 1（Code Scanning #20）；到期 2027-03-31（24 条）/ 2027-05-31（#20）；本次**未新增 / 修改 / 删除豁免** |
| high 25 拆分 | 报告明细 | Dependabot 24（21 tar + parse5 #425 + domutils #431/#432）+ Code Scanning #20（dismissed 误报，密码哈希算法说明）；均仍在有效期 |
| medium 9（非阻塞） | 报告明细 | tar #406、domutils #427–#430、css-what #421–#423（既有跟踪 / `tolerable_risk`）、axios #433（GitHub 新增 medium；本地 `33688986` 已将 override 升至 `^1.22.0`，待 push 后复扫关闭） |
| 近期 CI / 定时任务 | `gh run list` | `origin/master` `8671b098` 上 CodeQL / Security Auto Fix / Weekly Regression 等 success；`Dependabot Updates` failure 为已知 domutils `security_update_not_possible` 噪声；无新 high 引入 |

## 3. 关键控制复核

- **鉴权 / 权限 / 敏感面**：本次未改管理员鉴权中间件、SSO 管理端点禁用列表、OAuth 客户端权限或角色同步；`lib/auth/sso.ts` 仅把常量改为共享引用，`getRole` 行为未变；SF-03 / SF-06 只落契约文档，默认行为未改变（待用户书面裁定）。
- **输入校验与写入**：无新增用户输入入口或数据库写入路径；`env.ts` 仅新增超时数值解析（非正数 / 越界回落默认，避免 `AbortSignal` RangeError）；无库表变更。
- **日志与脱敏**：新增代码仅记录 `error.message`（无 token / 密码 / CA / 连接串）；邮件 / 短信 / 存储超时错误保留 `cause` 但不序列化日志；`.env.example` 仅占位值；本次审计未读取或打印真实 secret / token。
- **外部调用**：新增显式超时与错误映射，保留原错误；Blob 重试已避免；无新增外部依赖或服务。
- **Web 头 / CSP**：全站响应头实测（构建产物启动冒烟）包含新 CSP；未设置 `script-src` / `style-src` / `default-src`；无全站 nonce。
- **供应链**：Actions SHA 钉定检查通过；Dockerfile / CI Node 版本固定；Mergify dependfix 规则保留 Test + Visual Regression 双门禁。

## 4. Findings

| 编号 | 级别 | 结论 |
| :--- | :--- | :--- |
| SEC-01 | warning（既有） | 25 条 high 沿用既有豁免：21 tar `no-fix`（至 2027-03-31，上游 `@mapbox/node-pre-gyp` 未支持 tar 8）、parse5 #425 与 domutils #431/#432 `hard-fix`（至 2027-03-31，CJS 兼容阻塞；parse5 已打补丁）、Code Scanning #20 `false-positive`（至 2027-05-31）。本次审计未新增豁免。 |
| SEC-02 | observation | GitHub 上 axios #433（medium）仍为 open：本地 `33688986` 已升级 override 至 `^1.22.0`（解析 1.23.0），但未 push，GitHub 告警与复扫结果仍对应 `8671b098`；待用户授权推送后复扫关闭，不阻塞发布。 |
| SEC-03 | observation | `origin/master` 落后本地 15 个提交（阶段 42 + axios）；本次审计对本地 HEAD `011051c7` 的完整变更面做了只读复核，但 GitHub 端告警扫描 / CodeQL / CI 的最新证据仍为 `8671b098`；推送后需重新核对一次（可并入下次周审计）。 |
| SEC-04 | observation | SF-03 / SF-06 默认策略、SF-10 最小化、SF-07 / SF-08 实施、全站 CSP nonce 均为已登记待用户裁定 / 后续条目，本次未改变运行时行为；周审计提示 #789（GitHub issue）保持 open（workflow 管理），本次审计未修改 GitHub issue。 |

无新增 blocker；无需要立即修复的认证面 / 权限 / 泄露缺陷。

## 5. Gate 与未覆盖边界

- **Gate：Pass**。告警门禁通过、无新增告警条目 / 无新增未豁免 high、豁免台账有效、敏感 diff 复核无越权 / 凭据泄露 / 鉴权放宽；质量门与测试见 [2026-12-26 周回归记录](./2026-12-26-weekly-regression.md)。
- **未覆盖边界**：未执行线上部署 / 镜像运行时核对；未执行认证面月度 `deep` 审计（上次 2026-12-07，2027-01 到期，优先 SF-07 凭据与 2FA 面）；未做外部渗透 / 黑盒扫描；未推送 / 未触发 GitHub 端新扫描（本地 HEAD 与 `origin/master` 有差异）；未修改 GitHub issue / 告警状态（不 dismiss / 不豁免 / 不放宽阈值）。
- **状态回填**：`lastSecurityAudit` / `lastSecurityAuditStatus` / `lastSecurityAuditEvidence` / `lastSecurityAuditCommit` / `lastAudit` / `nextAudit` 已同步到 [审计状态与证据](./audit-status.md)。
