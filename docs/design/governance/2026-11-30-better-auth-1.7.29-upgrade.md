# better-auth 1.7.29 三包升级与认证链路回归记录

> **阶段**：22「依赖升级与可视化质量治理」M1（D89 / D90）。
> **状态**：M1.1 依赖升级、M1.2 定向回归、M1.3 全量门禁均已完成（2026-11-30，Review Gate R1 Reject → R2 Pass）。
> **范围**：`better-auth`、`@better-auth/oauth-provider`、`@better-auth/sso` 同批 1.7.20 → 1.7.29。

## 1. 版本事实

| 包 | 升级前 | 升级后 | `package.json` 声明 | 锁文件解析 |
| :--- | :--- | :--- | :--- | :--- |
| `better-auth` | 1.7.20 | 1.7.29 | `~1.7.29`（保持 patch 范围，避免自动跨到 1.8） | 1.7.29 |
| `@better-auth/oauth-provider` | 1.7.20 | 1.7.29 | `1.7.29`（精确） | 1.7.29 |
| `@better-auth/sso` | 1.7.20 | 1.7.29 | `1.7.29`（精确） | 1.7.29 |

- 传递依赖同步到 1.7.29：`@better-auth/core`、`@better-auth/utils`（0.5.1，未变）、`better-auth-localization@4.0.0` 的 peer 解析全部指向 1.7.29；锁文件内已无 `1.7.20` 残留（`grep -c '1.7.20' pnpm-lock.yaml` → `0`）。
- override 同步：`pnpm-workspace.yaml` 的 `better-auth: ^1.7.14` 已改为 `~1.7.29`；否则该 override 会覆盖 `package.json` 的 `~` 范围，未来可在不告知的情况下装上 1.8。
- 已知偏差：锁文件 `packages:` 段里三包的 `peerDependencies` 元数据仍是旧值（`@better-auth/sso@1.7.29` 的 `better-call: ^1.0.18` 未随 override 收窄，registry manifest 与 `node_modules` 为 `~1.4.5`）；`pnpm install`（含 `--fix-lockfile`、`--frozen-lockfile`）均判为 up to date，解析结果（`better-call@1.4.5` / `kysely@0.28.19`）满足真实范围，故不阻塞；待后续集中重建锁文件时校正（已登记 backlog）。
- 上游发布节奏：`v1.7.21`（2026-11-11）至 `v1.7.29`（2026-11-28），区间内无 `BREAKING CHANGE`；`v1.7.21`、`v1.7.23`、`v1.7.24`、`v1.7.25`、`v1.7.26`、`v1.7.27`、`v1.7.29` 带「Action required」提示，逐条复核见 §3。

## 2. D90 六条链路：changelog 命中判定

| 链路 | 上游修复（版本 / PR） | 本项目命中判定 | 结论 |
| :--- | :--- | :--- | :--- |
| 匿名登录 origin 校验 | 1.7.27 #12809：`/sign-in/anonymous` 校验请求 origin，跨 `trustedOrigins` 的浏览器请求返回 403 | 命中。`trustedOrigins` 只含 `AUTH_BASE_URL`（`lib/auth.ts:149`），前端 `authClient.signIn.anonymous()`（`composables/use-login-flow.ts:396`）同源调用；「无 `Origin` 且无 `Cookie`」的服务端 / 测试调用不受影响，带 `Cookie` 缺 `Origin` 会按 `MISSING_OR_NULL_ORIGIN` 拒绝 | 已有配置满足，无需改动；定向用例见 M1.2。**部署前提**：`AUTH_BASE_URL` 必须为非空域名（`NUXT_PUBLIC_AUTH_BASE_URL` 未设置时会回落空串，届时浏览器请求一律 403） |
| 邮箱 / 手机 OTP 重发 | 1.7.28 #12893：新码替换旧码不再被拒；1.7.29 #12956：错误次数校验期间重发不被旧码覆盖；#12975：`resendStrategy: "reuse"` 发新码 | 命中。`emailOTP` / `phoneNumber` 均开启 `allowedAttempts: 3`，重发走默认策略（未设置 `resendStrategy`） | 行为向预期收敛；M1.2 补「重发后旧码失效、新码可用」回归 |
| 2FA 过期挑战 | 1.7.26 #12626：过期挑战先拒绝，再发 OTP / 计失败次数；1.7.28 #12907：`generateBackupCodes` 改读最新用户状态，拒绝已撤销会话；1.7.29 #12956：错误次数校验期间重发的 2FA OTP 不再被旧码拒绝 | 命中。`twoFactor.otpOptions.sendOTP` 走 `deliverTwoFactorOtp`（`lib/auth.ts:416`），`backupCodeOptions` 已启用（`lib/auth.ts:419`）；备份码参数变更后不再沿用旧会话缓存 | 语义不变、错误路径更早终止；M1.2 覆盖过期挑战 |
| 会话撤销 cookie 过期 | 1.7.22 #12321：撤销当前会话或删除用户时同步过期会话 cookie；1.7.28 #12806：数据库 `after` hook 抛错时不再让已撤销会话留在 `secondaryStorage`；#12858：撤销失败不再谎报成功 | 命中。密码重置撤销全会话（`revokeSessionsOnPasswordReset: true`）、登出、用户删除均走上游端点；本项目启用 Redis 二级存储（`lib/auth.ts:162` / `:564`），#12806 的收益随升级获得 | 前端「登出后仍带 cookie」的潜在残留被上游修掉；无项目侧改动 |
| OAuth 回环 / OAuth provider | 1.7.25 #12603 / #12578：`WWW-Authenticate` 跨域暴露、RP-initiated logout、introspection；1.7.27 #12822：`originBoundFields` 默认收窄 | 未命中本项目代码面：`allowDynamicClientRegistration: false`，客户端由 `server/api/admin/oauth/applications` 直写 `OAuthClient`，不走上游 `/oauth2/register`，故 `client_uri` / `post_logout_redirect_uris` 的原点绑定与错误码变更都不触发；`oauthProviderResourceClient` 未使用 | 不追加 `originBoundFields`（加了也不会生效于本站客户端），记录为「不适用」 |
| SSO OIDC / SAML | 1.7.21 #12395：`genericOAuth` + `discoveryUrl` / `resources` 在 Workers 上挂起；1.7.27：SSO OIDC 恢复 OAuth 授权；1.7.21：SAML SLO 续期 | 命中修复面。SSO provider 的 `oidcConfig` 存库、由 `@better-auth/sso` 取用；未设置 `discoveryHeaders`（1.7.21 的跨域重定向限制只在该选项存在时生效），也未使用 SCIM / MongoDB 适配器 | 无配置改动；M1.2 覆盖 SSO OIDC 登录与 SAML 断言 / 登出路径的既有用例 |

## 3. “Action required” 逐条复核

| 版本 | 上游提示 | 本项目结论 |
| :--- | :--- | :--- |
| 1.7.21 | SCIM 需原生事务适配器 | 不使用 SCIM |
| 1.7.21 | MongoDB 索引构建失败处理 | 使用 TypeORM（MySQL / SQLite），不涉及 |
| 1.7.21 | `update` 多行匹配改用 `updateMany` | 内部 API，项目未直接调用 |
| 1.7.21 | `discoveryHeaders` + 跨域重定向 | 未设置 `discoveryHeaders` |
| 1.7.21 | `invalid_client_metadata` → `invalid_redirect_uri` | DCR 已关闭，项目无该错误码依赖 |
| 1.7.21 | `sendVerificationEmail` 抛错不再阻断注册 | 项目回调只负责投递（`emailService.sendVerificationEmail`），注册拦截由 `databaseHooks.user.create.before` / 注册策略承担 |
| 1.7.21 | passkey `rpID` + 通配 `trustedOrigins` | 未启用 passkey |
| 1.7.23 / 1.7.24 | MCP、DPoP `enforceDpopBinding` | 未使用 MCP / DPoP 资源服务器 |
| 1.7.25 | `oauthProviderResourceClient` 需显式 `jwksUrl` | 未使用该客户端 |
| 1.7.26 | 自定义 `adapter.getJwks` 需自缓存 | 使用内置 `jwt` 插件 + DB JWKS |
| 1.7.27 | `jwks.keyPairConfig.alg` 未固定时 ID token `alg` / `kid` 变化 | 项目显式固定 `alg: 'EdDSA'`、`crv: 'Ed25519'`（`lib/auth.ts`），主算法未变 |
| 1.7.27 | `originBoundFields` 默认收窄为 `["post_logout_redirect_uris"]` | 见 §2 OAuth 行：本站客户端不经上游注册端点，不适用 |
| 1.7.29 | `updateVerificationByIdentifier` / `createVerificationValue` 可能返回 `null` | 项目未直接调用这两个函数（仅在 better-auth 内部与钩子间流转） |

## 4. Nuxt 空 body 415 workaround 复核

D90 风险项「1.7.27 修复 Nuxt `POST` 无 body 415 后，既有 workaround 是否可删」：源码检索 `lib/`、`server/`、`composables/`、`pages/` 无 `415` / `Content-Length` / 空 body 兼容代码（唯一 `415` 命中是注册策略测试里的手机号字符串），故无 workaround 可删，也无回归风险。

## 5. 升级引发的项目侧改动

| 文件 | 改动 | 原因 |
| :--- | :--- | :--- |
| `package.json` | 三包版本更新（`better-auth` 保持 `~` patch 范围） | D89 |
| `pnpm-lock.yaml` | 同批解析到 1.7.29 | D89 |
| `tests/unit/server/better-auth-sso-contract.spec.ts` | 静态契约从「只查主包裸路径」扩展为「主包 + 各子路径逐个校验」 | `@better-auth/sso` 自上游 1.7.21（#12404）起只从 `better-auth/api`、`/cookies`、`/crypto`、`/db`、`/oauth2` 取值；本次升级到 1.7.29 后主包裸路径引用归零，原断言会因「零引用」失去保护效力 |

## 6. 回退方式

- 三包同时回退：`pnpm add better-auth@~1.7.20 @better-auth/oauth-provider@1.7.20 @better-auth/sso@1.7.20`，随后重跑 `pnpm test` 与 `pnpm test:visual`。
- 无数据库迁移：1.7.21–1.7.29 未引入本项目 schema 需要的列变更（`verification` / `session` / `oauthClient` 表结构不变）。
- 回退不影响已签发 JWT：`jwks.keyPairConfig.alg` 固定 `EdDSA`，密钥材料沿用。

## 7. 验证（M1.1 基础门禁）

| 命令 | 结果 | 说明 |
| :--- | :--- | :--- |
| `pnpm typecheck` | 通过 | 无类型错误，`better-auth` 1.7.29 类型面未破坏 |
| `pnpm test` | 228 文件 / 1686 用例通过 | 首次跑暴露 `better-auth-sso-contract` 静态契约失败，按 §5 修正后全绿 |
| `pnpm lint` | 0 error（27 条既有 warning） | 无新增告警 |

## 8. M1.2 定向回归（2026-11-30）

新增 `tests/unit/server/auth/better-auth-1.7.29-regression.spec.ts`（5 条用例 = 4 条行为测量 + 1 条生产配置静态守卫，内存适配器 + 真实 `auth.handler`，不发真实网络请求）：

| 用例 | 测量点 | 1.7.20 实测 | 1.7.29 实测 | 是否区分旧行为 |
| :--- | :--- | :--- | :--- | :--- |
| 匿名登录 origin | 跨域 `Origin` → `/sign-in/anonymous` | 403 | 403 | 否（行为锁定守卫） |
| 邮箱 OTP 重发 | 重发后旧码 / 新码各自 `/sign-in/email-otp` | 旧码 400 `INVALID_OTP`、新码 200 | 同左 | 否（行为锁定守卫） |
| 2FA 过期挑战 | 挑战过期后 `/two-factor/verify-otp` | 400 `OTP_HAS_EXPIRED`，验证记录被消费 | 401 `INVALID_TWO_FACTOR_COOKIE`，不发新码、不计失败次数、验证记录保留 | **是**（1.7.26 #12626） |
| 会话撤销 cookie | `/revoke-session` 后客户端是否仍持会话 cookie | 仍持有（撤销后 cookie 未过期） | cookie 已过期 | **是**（1.7.22 #12321） |

测量方法：同一段请求序列在隔离目录安装 `better-auth@1.7.20` 与仓库内 1.7.29 各跑一遍，再固化为上表用例。探针脚本已入库为 `scripts/testing/probes/better-auth-compat-probe.mjs`：

```bash
# 在任意目录安装目标版本（示例：1.7.20），再把脚本复制进去执行
mkdir -p /tmp/ba-probe && cd /tmp/ba-probe && npm init -y >/dev/null && npm i better-auth@1.7.20
cp /path/to/caomei-auth/scripts/testing/probes/better-auth-compat-probe.mjs .
node better-auth-compat-probe.mjs
```

测试环境差异说明：better-auth 在 `NODE_ENV=test` 下默认跳过 origin 校验（`isTest()` → `skipOriginCheck`），用例显式设置 `advanced: { disableOriginCheck: false }` 以对齐生产口径；未设置时跨域匿名登录在单测里会误显示为 200。

定向套件结果：

| 套件 | 结果 |
| :--- | :--- |
| `tests/unit/server/auth/better-auth-1.7.29-regression.spec.ts`（新增） | 5 通过（4 条行为 + 1 条静态守卫） |
| `tests/unit/server/auth/oauth-registration-contract.spec.ts` | 通过（DCR 关闭契约未受升级影响） |
| `tests/unit/server/auth/sso-management-contract.spec.ts` | 通过 |
| `tests/unit/server/two-factor-coverage-{core,email-phone,factors,social,sso}.spec.ts` | 通过（2FA / OTP / SSO 覆盖面） |
| `tests/unit/server/better-auth-sso-contract.spec.ts` | 通过（子路径契约） |
| 全量 `pnpm test` | 229 文件 / 1690 用例通过 |

## 9. 全量门禁（M1.3）

| 命令 | 结果 | 关键数字 |
| :--- | :--- | :--- |
| `pnpm lint` | 通过 | 0 error（27 条既有 warning） |
| `pnpm lint:css` | 通过 | 无 stylelint 报错 |
| `pnpm lint:md:check` | 通过 | 全仓 markdown 0 error |
| `pnpm ai:check` | 通过 | 问题清单为空 |
| `pnpm migration:check-imports` | 通过 | `useToast` / `useConfirm` 显式 import |
| `pnpm i18n:check` | 通过 | 含 46 条 i18n 单测 |
| `pnpm typecheck` | 通过 | 无类型错误 |
| `pnpm build` | 通过 | Nitro 产物生成，构建 1m45s |
| `pnpm migration:check-budget` | 通过 | 入口 CSS +1.51%（上限 +10%） |
| `pnpm test` | 通过 | 229 文件 / 1690 用例 |
| `pnpm test:coverage` | 通过 | Statements 79.41% / Branches 66.31% / Functions 72.85% / Lines 79.62% |
| `pnpm lint:duplicate` | 通过 | 3.89% / 3.35%（451 clones，含测试文件） |
| `pnpm test:visual` | 通过 | 394 用例（容器渲染，8m20s） |
| `pnpm docs:anchors` | 通过 | 187 个文件锚点 |
| `pnpm planning:check` | 通过 | 规划文档机检 |

视觉门禁环境备注：首次执行时容器内 `pnpm i --frozen-lockfile` 因 better-sqlite3 触发源码编译（容器无 `make`）失败，重试后 prebuild 命中并正常完成；属环境瞬时问题，非本次升级引入。

## 10. 结论

- 三包同批 1.7.29，无破坏性变更命中；项目侧改动为 sso 静态契约测试随上游 bundle 形态调整，以及 `pnpm-workspace.yaml` 的 better-auth override 收敛到 `~1.7.29`。
- D90 六条链路中，2FA 过期挑战与会话撤销 cookie 两条可观测行为发生变化，已由新增用例锁定；其余四条为行为保持。
- 未覆盖边界：真实部署下的匿名登录 origin 行为依赖 `AUTH_BASE_URL` 非空；Redis 二级存储相关的 #12806 修复未做多实例实测（单测覆盖撤销主路径）。
- 回退方式见 §6，回退后需重跑 §9 全部门禁。

