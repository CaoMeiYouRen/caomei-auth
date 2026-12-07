# 2026-12-07 阶段 31 M1.2：认证面安全审计与取证

> **状态**：M1.2 交付物，2026-12-07 执行。
> **范围与检查表基线**：[M1.1 威胁模型与检查表](./2026-12-07-auth-surface-threat-model.md)（A–O 共 85 项）。
> **回归基线**：2026-11-30 安全审计、`8addaad`……`0d0a6ba` 整改批次、[阶段 25 整改复盘](./2026-12-02-phase25-security-retrospective.md)。
> **结论口径**：`pass` 有证据；`accepted` 为已知缺口但按既定信任边界接受（计入 pass 合计）；`risk` 控制存在缺口或依赖未验证前提；`blocker` 需在本阶段修复；`n/a` 无该攻击面。未取证项不写 `pass`。

## 1. 方法与环境

| 项 | 内容 |
| :--- | :--- |
| 静态审阅 | `server/`、`lib/auth/`、`utils/shared/`、`server/middleware/`、`server/plugins/`、`server/storage/` |
| 上游默认值核对 | `node_modules/better-auth`、`@better-auth/oauth-provider`、`@better-auth/sso` 的实现与类型 |
| 定向运行验证 | `pnpm vitest run` 10 个安全契约文件，86 项通过（见 §2） |
| 全量门禁 | `pnpm typecheck`、`pnpm i18n:check` 通过；全量 lint / test / build 在 M4.1 复跑 |
| 未执行 | 未启动完整服务做 HTTP 级验证（无生产数据库与 SMTP / SMS 凭据）；Cookie 属性与上游路由行为按库源码核对，不按运行时响应 |

**定向测试清单（86 项通过）**

`session-revoke-consistency`、`oauth-registration-contract`、`sso-management-contract`、`oauth-insecure-redirect-contract`、`runtime-config-guard`、`0-headers`、`client-ip`、`registration-guard`、`security-endpoints`、`upload.post`。

## 2. 结论汇总

| 结论 | 数量 | 说明 |
| :--- | :--- | :--- |
| pass | 75（含 2 项 accepted） | 控制存在且有代码 / 单测 / 库源码证据；D-07 / N-05 为 accepted，计入 pass 合计 |
| risk | 9 | 见 §3 Findings，均有跟踪建议 |
| blocker | 1（findings 计 2） | §4 的 G-05 对应 SF-01；SF-02 配置 schema 漂移是本次新发现，不在 85 项既有条目内，同样按 blocker 由 M2 承接 |
| n/a | 0 | 无完全不适用的检查项 |

> 合计 85 项，与 M1.1 检查表一一对应。

> §3 的 finding 与 §4 的检查项不一一对应：SF-01 对应 G-05，SF-02 为新增发现，O-04 以 SF-13 跟踪。

## 3. Findings

| 编号 | 级别 | 状态 | 结论 | 证据 | 处置 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| SF-01 | blocker | open | SSO 详情以 `***` 打码，编辑对话框把打码值回填并随 PUT 提交，`[id].put.ts` 直接写入实体，真实密钥被覆盖 | `server/utils/sso-provider-view.ts`、`server/api/admin/sso/providers/[id].put.ts:70-96`、`composables/admin/use-sso-provider-form.ts:241-260,286-289` | M2.1 / M2.2 修复；M2.3 覆盖测试 |
| SF-02 | blocker | open | 服务端 SSO schema 与前端表单字段漂移，创建与编辑两条路径都受影响：`oidcConfig` 只接受 clientId / clientSecret / authorizationUrl / tokenUrl / userInfoUrl，前端提交的 discoveryEndpoint、tokenEndpoint、jwksEndpoint、scopes、pkce、mapping 被 Zod 丢弃；SAML 前端提交 `certificate` / `signingKey`，服务端 `samlConfig.cert` 必填（浅层 `.partial()` 不放开内层），只发 `certificate` 会直接 400，`signingKey` 永远无法落库 | `utils/shared/schemas.ts:221-268`（HEAD）、`server/api/admin/sso/providers/index.post.ts:78-95`、`server/api/admin/sso/providers/[id].put.ts`、`composables/admin/use-sso-provider-form.ts:52-66,278-317` | M2.1 对齐 schema 与合并语义（含创建路径用例）；M2.2 表单适配 |
| SF-03 | risk | open | SSO 属性 `department` / `jobTitle` 命中即映射 `admin`，属性由 IdP / 租户管理，普通员工可能被误提权 | `lib/auth/sso.ts:31-44` | 拟登记 backlog（M1.3），需产品决策（改人工确认或白名单）；不插队理由：默认配置下无 IdP 属性可控证据，需先确认租户模型再改，避免误伤既有企业登录 |
| SF-04 | risk | open | `trustEmailVerified: true` 与 `disableImplicitSignUp: false` 仅在「上游自助注册端点已关闭」前提下成立，属于隐式前提 | `lib/auth/sso.ts:59-63`、`utils/shared/auth-disabled-paths.ts` | 拟登记 backlog（M1.3），要求后续放开端点时同步改配置 |
| SF-05 | risk | accepted | 生产运行时配置守卫默认只告警，需 `STRICT_RUNTIME_CONFIG=true` 才拒绝启动 | `server/plugins/00-config-guard.ts:24-29` | accepted（接受人 CaoMeiYouRen，2026-12-07；Vercel 全量路由 500 的既定取舍，见 `2e4fc44`）；复核条件：部署文档要求显式开启严格模式，M3 复核 |
| SF-06 | risk | open | 数据库 TLS 未提供 `DATABASE_SSL_CA` 时 `rejectUnauthorized` 默认 false，既有部署可能静默不校验证书 | `utils/shared/env.ts:113-122`、`docs/standards/security.md:98` | 拟登记 backlog（M1.3，部署加固），M3 复核 |
| SF-07 | risk | open | SSO 凭据（`clientSecret`、`oidcConfig.clientSecret`、SAML 私钥）以明文 JSON 入库；只有 OAuth 客户端密钥做了哈希 | `server/entities/sso-provider.ts:36-43,118`、`server/api/admin/oauth/applications/index.post.ts:85`（`hashClientSecret`） | 拟登记 backlog（M1.3，静态加密 / KMS），需部署决策 |
| SF-08 | risk | open | OAuth 客户端密钥永不过期且无轮换端点（`client_secret_expires_at: 0`） | `server/api/admin/oauth/applications/index.post.ts` 响应字段 | 拟登记 backlog（M1.3，轮换能力），非阻塞 |
| SF-09 | suggest | open | 上传对象 key 用 `Math.random()` 生成随机段，非密码学随机 | `server/api/file/upload.post.ts:202-203` | 拟登记 backlog（M1.3，改用 `crypto.randomUUID()`） |
| SF-10 | suggest | open | `/api` 返回版本号；`/api/social/providers?includeDisabled=1` 允许匿名枚举未启用渠道 | `server/api/index.ts`、`server/api/social/providers.get.ts` | 拟登记 backlog（M1.3），低优先级 |
| SF-11 | suggest | open | 全站 CSP 只含 `frame-ancestors` / `base-uri`，无 script / style 限制 | `server/middleware/0-headers.ts:17-22` | 已在注释登记为后续项；拟登记 backlog（M1.3），M4 不阻塞 |
| SF-12 | info | open | `server/database/index.ts:42-43` 注释称「默认校验证书链」，与 env 实际默认值不一致 | `server/database/index.ts:40-53` | M2.1 修正注释（同一事实源） |
| SF-13 | risk | open | 邮件 / 短信 / 存储 SDK 未显式设置超时，依赖库默认值；长挂起会占用请求 | `server/utils/email/*`、`server/utils/sms/*`、`server/storage/*` | 拟登记 backlog（M1.3，补显式超时） |

**未构成 finding 的核对结果**

- `validateEmail` 拒绝 `<` 与 `"`，邮件模板插入 `newEmail` 不构成 HTML 注入（实测 `validator` 行为）。
- `additionalConfig: z.any()` 透传 JSON，`JSON.parse` + 展开不会污染原型；未见合并进全局对象的路径。
- 19 个 `readBody` 处理器全部调用 `safeParse` / `parse`，无裸读请求体写库。

## 4. 逐项结论

### A 登录与会话

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| A-01 | pass | `lib/auth/base-options.ts` `customRules` `/sign-in/*` 3/60；`rateLimit` 按可信 IP 计数，`client-ip.spec` 通过 |
| A-02 | pass | 上游统一 `INVALID_EMAIL_OR_PASSWORD`；项目未在登录 / 找回链路追加存在性分支 |
| A-03 | pass（偏差说明） | `better-auth/dist/cookies/index.mjs:20-45`：`httpOnly: true`、`sameSite: 'lax'`、`path: '/'`，HTTPS 用 `__Secure-` 而非 `__Host-`；未启用 `crossSubDomainCookies`，Cookie 不带 `Domain` |
| A-04 | pass | 会话固定不可利用：令牌由服务端生成且不可预测（`sign-in.mjs:355-360`）；旧会话不因新登录失效属多设备设计行为 |
| A-05 | pass | `revokeSessionsOnPasswordReset: true`；`session-revoke-consistency.spec` 通过；`/api/admin/sessions/[id]/revoke` 走 `checkAdmin` |
| A-06 | pass | `recovery-guards.spec` 覆盖 `assertPasswordResetCompleted`；`lib/auth/hooks.ts` `session.create.before` 调用 |
| A-07 | pass | 匿名会话无密码，2FA / 密码 / 恢复码端点均要求 `requireAccountPassword` 或新鲜会话 + 第二因子；Demo 模式写操作统一拦截 |
| A-08 | pass | `trusted-device-plugin.spec` / `trusted-devices.spec`；删除端点按用户过滤（`server/api/security/trusted-devices/[id].delete.ts`） |

### B 2FA 与恢复渠道

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| B-01 | pass | `security-endpoints.spec`；`requireAccountPassword` 失败按 403/429 返回，5 次 / 15 分钟锁定 |
| B-02 | pass | `twoFactor` / `emailOTP` / `phoneNumber` 均 `allowedAttempts: 3` |
| B-03 | pass | `deliverTwoFactorOtp` 邮件优先、失败回落已验证手机；`consumeLatestTwoFactorDelivery` 按 Cookie 派生键隔离 |
| B-04 | pass | `recovery-codes-lifecycle.spec`；明文只出现一次，库内存哈希 / 计数 |
| B-05 | pass | `twoFactor.backupCodeOptions` 10×10；`backup-codes` 端点要求密码 |
| B-06 | pass | `channel-change.spec` / `channel-change-apply.spec`；生效前 `applyChannelChangeBeforeSession` 守卫 |
| B-07 | pass | `email-change-*.spec`（with-proof / confirm / status） |

### C OAuth / OIDC Provider

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| C-01 | pass | `oauth-registration-contract.spec`；`disabledPaths` 含 `/oauth2/register` 与客户端管理端点 |
| C-02 | pass | `server/middleware/2-auth.ts:46-84` 三重防线；`clientPrivileges` 仅管理员；`sso-management-contract.spec` 通过 |
| C-03 | pass | `oauth-insecure-redirect-contract.spec`；回环开关默认关闭；上游 `authorize` 对 `redirect_uri` 不匹配报 `redirect_uri mismatch` |
| C-04 | pass | 上游 `authorize-BNRNu0Vn.mjs:8834` 强制 `code_challenge_method=S256`；授权码一次性消费未单独取证，按上游实现采信 |
| C-05 | pass | `oauth-provider.ts` `scopes` 白名单（openid/profile/email/offline_access/phone） |
| C-06 | pass | `customUserInfoClaims` 按 scope 输出；未授予 scope 不返回对应声明 |
| C-07 | pass | `0-headers.spec`；`frame-ancestors 'none'` + `X-Frame-Options: DENY` |
| C-08 | pass | `consents.get.spec` / `revoke-consent.post.spec`；删除条件含 `userId` |

### D SSO

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| D-01 | pass | `sso-management-contract.spec`；`SSO_MANAGEMENT_AUTH_PATHS` + 中间件兜底 |
| D-02 | pass | `lib/auth/sso.ts:59-63` 注释明确前提；自助注册端点已关闭 |
| D-03 | risk | SF-03：`organizationProvisioning.getRole` 按 IdP 属性直授 admin |
| D-04 | pass | `databaseHooks.user.create.before` → `assertRegistrationAllowed`；`/sso/callback` 占位邮箱需系统生成格式 |
| D-05 | risk | SF-07：凭据明文入库；读取侧打码（SF-01 为写回侧缺陷） |
| D-06 | pass | 上游库实现可核对：签名算法 `@better-auth/sso/dist/index.mjs:1091,1131`、受众 `:1408-1414,1452`、时间窗 `:2678-2701`；本项目仅关闭自助注册并设置 `trustEmailVerified` 前提 |
| D-07 | accepted | `metadataUrl` / `oidcConfig.*Url` 走 `optionalHttpUrlSchema`；本仓库不主动拉取 `metadataUrl`（仅存储）；发现文档由上游按管理员配置拉取，未做内网网段限制，信任边界为管理员 |

### E 管理端 RBAC

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| E-01 | pass | 26 个管理 handler：25 个 `checkAdmin`，`sync-admin-role` 以 `checkAndSyncAdminRoleWithUser` 等价校验 |
| E-02 | pass | 前后端共用 `utils/shared/roles.ts`；`admin-role-sync.ts` 为服务端唯一实现 |
| E-03 | pass | `assertAdminWriteAllowed` 在 `hooks.before` 拦截代改邮箱 / 手机与代设密码 |
| E-04 | pass | `sync-admin-role` 拒绝自我降权；他人降权后至少保留操作者自身管理员身份 |
| E-05 | pass | `check-admin.spec`；Demo 模式下非 Demo 管理员 403，`3-demo-guard` 拦截写操作 |
| E-06 | pass | 用户会话 / 可信设备 / 登录日志端点均 `checkAdmin` |

### F 输入校验与错误处理

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| F-01 | pass | 19/19 `readBody` 处理器均 `safeParse`（脚本统计）；无裸写 |
| F-02 | pass | `idParamSchema` + `validateParamsSafe`；`api-schemas.ts` 统一 |
| F-03 | pass | 对外错误走 `createLocalizedError` / i18n key；500 分支不返回堆栈 |
| F-04 | pass | `JSON.parse` + 展开不污染原型；`additionalConfig` 仅管理员可写 |
| F-05 | pass | `sso-provider-view` 打码形态稳定（对象 → JSON 字符串；非法 JSON → 整体 `***`） |
| F-06 | pass | `validateEmail` 拒绝 `<` / `"`（实测 `validator`）；Vue 模板默认转义 |

### G 密钥与凭据

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| G-01 | pass | `runtime-config-guard.spec`：空值 / 示例值 / <32 字符均判违规 |
| G-02 | risk | SF-05：默认告警，严格模式需显式开启 |
| G-03 | risk | SF-07：SSO 凭据明文入库 |
| G-04 | pass | `sanitizeSsoProvider` 覆盖 clientSecret / oidcConfig / samlConfig；`toAdminOAuthClientView` 不含密钥 |
| G-05 | blocker | SF-01：`***` 回写覆盖；同类入口 `additionalConfig` 不在打码范围（前提：它不承载密钥；后续接入需要额外密钥的 IdP 时须重新评估） |
| G-06 | pass | `git ls-files` 仅 `.env.example`；无 `.env` 入库 |
| G-07 | pass | 全量 `logger.*` 检索未发现记录 body / password / token / otp / cookie / headers（唯一告警为 `hasSessionToken: Boolean(...)`） |

### H 注册准入与配额

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| H-01 | pass | `registration-guard.spec`：注册 / 改邮箱 / 改手机 / SSO 建号均经 `assertRegistrationAllowed` |
| H-02 | pass | `registration-policy.spec`：允许 / 拒绝规则有确定顺序 |
| H-03 | pass | `0-limit.ts` `AUTH_SEND_IP_DAILY_LIMIT`（默认 10）共用桶 |
| H-04 | pass | `sendPasswordResetOtp` 未配置短信时抛 `CHANNEL_NOT_CONFIGURED`，不静默成功 |
| H-05 | pass | `autoSignInAfterVerification` 只在验证完成后触发；`requireEmailVerification` 由 `EMAIL_REQUIRE_VERIFICATION` 控制 |

### I 限流与 IP 信任

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| I-01 | pass | `client-ip.spec`：非可信直连忽略 XFF / X-Real-IP |
| I-02 | pass | 无 socket 时仅单值 XFF 采信 |
| I-03 | pass | `normalizeAuthPath` 折叠点段 / 查询串 / 尾斜杠；相关单测随限流与鉴权契约 |
| I-04 | pass | 配置 Redis 时 `secondaryStorage` 承担会话与限流桶；未配置为单实例内存（部署前提见文档） |
| I-05 | pass | 上传 5/分钟、发送类日配额、2FA 3/分钟、写操作 20/分钟均覆盖 |

### J 上传

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| J-01 | pass | `upload.post.spec`；魔数检测后仅允许 jpeg/png/gif/webp，扩展名由 MIME 推导 |
| J-02 | pass | `MAX_UPLOAD_SIZE` + Content-Length 预检；chunked 走 `attachBodyLimitGuard` |
| J-03 | risk | SF-09：key 服务端生成但随机段用 `Math.random()` |
| J-04 | pass（部署前提） | 头像需公开可读：Vercel Blob `access: 'public'`（`server/storage/vercel-blob.ts:26`）；S3 分支未设 ACL（`server/storage/s3.ts:40-55`），权限取决于桶策略；key 不可由用户指定 |
| J-05 | pass | 单用户日配额 + 单 IP 频率；配额在校验通过后累加 |

### K 安全响应头

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| K-01 | pass | `0-headers` 为全局 Nitro 中间件，页面与 API 同链路 |
| K-02 | pass | `frame-ancestors 'none'` + `DENY` |
| K-03 | pass | HSTS 仅在可信代理声明 HTTPS 或 `AUTH_BASE_URL` 为 https 时下发 |
| K-04 | pass | `strict-origin-when-cross-origin` |
| K-05 | risk | SF-11：CSP 仅两条指令，script/style 未限制（已注释登记） |

### L 数据库 TLS

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| L-01 | risk | SF-06：未提供 CA 时默认不校验；显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=true` 才校验 |
| L-02 | pass | `buildDatabaseSslOptions` 归一化 `\n`，自签需显式 `DATABASE_SSL_CA` |
| L-03 | pass | `DATABASE_SSL` 默认关闭，部署文档说明开启方式；关闭风险由 SF-06 跟踪 |

### M 运行时配置守卫

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| M-01 | pass | `runtime-config-guard.spec`：缺失 / 弱密钥 / 缺失 baseURL 均判违规 |
| M-02 | pass | 仅接受绝对 http(s) URL；缺失即违规，避免 Host 推导链接 |
| M-03 | risk | SF-05：默认告警；严格模式需 `STRICT_RUNTIME_CONFIG=true` |

### N 外链协议与 SSRF

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| N-01 | pass | `sanitizeHttpUrl` / `validateUrl` 仅保留 http(s) 或站内相对路径 |
| N-02 | pass | `isSafeRedirectUrl` 拒绝 `javascript:` / `data:` / `vbscript:` / `file:` 与含 `#` 地址，允许 native scheme |
| N-03 | pass | 授权回调精确匹配 `redirect_uris`；不匹配由上游拒绝 |
| N-04 | pass | `OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI` 默认关闭，开启后仅回环 |
| N-05 | accepted | 目标 URL 仅管理员可写，本仓库不主动请求；上游按管理员配置拉取发现文档，未限制内网网段与超时，信任边界 = 管理员（接受人 CaoMeiYouRen，2026-12-07） |

### O 数据写入与外部请求

| ID | 结论 | 证据 |
| :--- | :--- | :--- |
| O-01 | pass | `server/` 内无原生 SQL 调用（唯一 `.query(` 出现在 TypeORM 日志适配器） |
| O-02 | pass | `channel-change-apply.ts:68` 使用 `dataSource.transaction`；角色同步为单行更新 |
| O-03 | pass | `audit-log.ts` `SENSITIVE_KEY_PATTERN` + `maskEmail` / `maskPhone`；验证码 / 令牌不落盘 |
| O-04 | risk | SF-13：邮件 / 短信 / 存储 SDK 未显式设置超时，依赖库默认值；长挂起会占用请求 |
| O-05 | pass | 关键写操作向上抛错；审计写入为已接受例外（`writeAuditEvent` 永不抛错，失败仅告警） |

## 5. 与阶段登记的偏差

| 项 | 登记 | 实际 | 处理 |
| :--- | :--- | :--- | :--- |
| M1.1 交付物 | 威胁模型 + 检查表 | 已交付 `2026-12-07-auth-surface-threat-model.md`（A–O 85 项） | 已完成 |
| M1.2 交付物 | 审计报告 | 本文 | 已完成 |
| 新增阻塞项 | 未预告 | SF-02 配置 schema 漂移，与 SF-01 同属 SSO 写回链路 | 并入 M2，不新增阶段编号 |

## 6. 未覆盖边界

1. 未做 HTTP 级黑盒验证（429、Set-Cookie、响应头）——按框架默认值与单测推断，M4.1 全量测试与发布前冒烟兜底。
2. 上游 `@better-auth/sso` SAML 验签、受众与时间窗已核到库源码行号；未覆盖 XML 包装、密钥选择等边界。
3. 未评估依赖 CVE（属 M3）。
4. 未对 Demo 模式的真实部署做渗透验证。

## 7. 交接 M1.3

1. SF-01 / SF-02 作为 blocker 并入 M2（不新增阶段编号），M2.1 同时修正 SF-12 的过时注释。
2. SF-03 / SF-04 / SF-06 / SF-07 / SF-08 / SF-09 / SF-10 / SF-11 / SF-13（O-04） 登记 `docs/plan/backlog.md`，写明触发条件与复核点。
3. SF-05 记为 accepted，理由写入 M3 的豁免 / 复核记录，不按「无遗留」处理。
4. `AGENTS.md §7.6` 的状态更新仍需用户明确授权，M4.2 执行前请求确认。

## 8. `AGENTS.md §7.6` 变更申请（待用户授权）

> M1.3 只提交申请，不修改 `AGENTS.md`（该文件修改需用户明确授权，M4.2 执行）。以下为建议值，`confirmedAt` 与最终 `nextAudit` 以授权日为准。

| 字段 | 建议值 | 说明 |
| :--- | :--- | :--- |
| `lastSecurityAudit` | `2026-12-07` | 本文执行日 |
| `lastSecurityAuditStatus` | `open` | 85 项逐项取证完成，但 SF-01 / SF-02 仍为 `open`；按 AGENTS §7.6「blocker 必须修复并 verified」，M2 修复并复验后才改为 `verified` |
| `lastSecurityAuditEvidence` | `docs/design/governance/2026-12-07-auth-surface-security-audit.md` | 本报告 |
| `lastAudit` | `2026-12-07` | 取安全 / UI 两条中较晚者（UI 为 2026-12-04） |
| `lastUiAudit` / `lastUiAuditStatus` / `lastUiAuditEvidence` | 保持 `2026-12-04` / `verified` / `docs/design/governance/2026-12-04-ui-design-audit.md` | 本阶段不改 UI 审计 |
| `nextAudit` | `2026-12-11` | 安全 weekly → 2026-12-14；UI weekly → 2026-12-11，取较早者 |
| `confirmedBy` / `confirmedAt` | `CaoMeiYouRen` / 授权日 | 需用户明确确认 |

> 未授权前，`lastSecurityAuditStatus` 保持 `open`，`pnpm audit:check` 的提示属预期；M2 blocker 关闭并复验后，才在 M4.2 申请置 `verified`。
