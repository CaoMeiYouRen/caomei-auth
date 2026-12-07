# 2026-12-07 阶段 31 M1.1：认证面范围、威胁模型与检查表

> **状态**：M1.1 交付物，2026-12-07 编制；M1.2 按第 9 章逐项取证后回填「结论」列。
> **所属阶段**：[阶段 31 范围登记](./2026-12-07-phase31-registration.md)（M1 认证面 deep 安全审计）。
> **回归基线**：2026-11-30 安全审计结论与 2026-12-02 整改批次 `8addaad`……`0d0a6ba`（见 [阶段 25 整改复盘](./2026-12-02-phase25-security-retrospective.md)）。
> **口径**：本文只描述「应当成立的控制」与「如何取证」，不在 M1.1 下结论；未验证的内容一律标记为待取证，不写成事实。

## 1. 目的

1. 固定认证面的端点、数据流与信任边界，避免审计范围随对话漂移。
2. 把「认证 / 会话 / 2FA / OAuth / SSO / RBAC / 输入校验 / 密钥与日志」拆成可逐项复核的检查表。
3. 为 M1.2 提供取证路径：每项都写明代码位置与可执行的验证方式。
4. 为 M1.3 的 findings 处置提供编号锚点（`A-xx` …… `O-xx`）。

## 2. 范围

**纳入**：本仓库 `server/`、`lib/auth/`、`utils/shared/` 中的认证与授权实现，以及它们依赖的部署期配置（环境变量、可信代理、数据库 TLS、存储）。

**不纳入**（阶段 31 登记 §7）：Jenkins / Cloudflare 加固、Admin 数据表卡片化、日志 userId 过滤、文档国际化、i18n 10 语、依赖 major 迁移；SSO 登录协议与既有 provider 数据模型不改，不新增认证因子。

**依赖类风险**：Dependabot / Code Scanning 告警由 M3 处置，本文只在相关检查项引用，不重复评估 CVE。

## 3. 资产

| 资产 | 位置 | 泄露 / 篡改后果 |
| :--- | :--- | :--- |
| 会话令牌与 Cookie | better-auth `session`，DB + 可选 Redis | 账号完全接管 |
| 密码哈希 | `account.password`（`user` 表无密码字段） | 离线爆破、撞库 |
| 2FA 密钥 / 备份码 / 恢复码 | `two_factor`、`recovery_code` 表 | 绕过二次验证 |
| SSO 提供商密钥 | `sso_provider.clientSecret`、`oidcConfig.clientSecret`、`samlConfig.signingKey` | 伪造 IdP 断言、冒充任意用户 |
| OAuth 客户端密钥与回调白名单 | `oauth_client`（1.6 时代的 `oauth_application`） | 授权码 / 令牌被劫持到攻击者域 |
| 可信设备令牌 | `trusted_device` | 跳过 2FA |
| 邮箱 / 手机号与验证状态 | `user` | 账号找回通道被劫持 |
| 管理员角色 | `user.role` / `ADMIN_USER_IDS` | 全站管理权限 |
| 审计与登录事件 | 审计日志文件（`audit-*.log`）、`login_event` 表 | 事后追责失效 |
| 上传对象 | S3 / Vercel Blob | 存储型 XSS、配额耗尽、内网探测 |
| 运行期密钥 | `AUTH_SECRET`、OAuth/SSO 凭据、DB 口令 | 会话伪造、数据库直连 |

## 4. 角色与信任边界

**角色**：匿名访客、已登录普通用户、管理员、OAuth 第三方客户端（RP）、上游 IdP（GitHub / Google / 企业 SSO）、运维（部署与配置）。

```
浏览器 / 移动端
   │  (1) HTTPS + Cookie
   ▼
边缘 / 反向代理（Vercel、Cloudflare、自建 Nginx；TRUSTED_PROXIES 列表）
   │  (2) X-Forwarded-For / X-Forwarded-Proto / CF-Connecting-IP
   ▼
Nitro 中间件链  0-headers → 0-limit → 1-i18n → 1-log → 2-auth → 3-demo-guard
   │  (3) 归一化路径 + session + 限流 + 响应头
   ▼
Server Routes（/api/**、/api/auth/[...all]、/.well-known/**）
   │  (4) Zod 校验 + checkAdmin / getUserSession
   ▼
better-auth 实例（插件：admin、twoFactor、sso、oauth-provider、jwt、genericOAuth…）
   │  (5) 钩子：assertAdminWriteAllowed / 注册准入 / 会话守卫
   ▼
TypeORM / SQLite·MySQL·PostgreSQL（可选 TLS）
Redis（会话二级存储、限流桶）｜SMTP｜SMS｜S3 / Vercel Blob
```

**边界判定要点**

| 边界 | 可信侧 | 不可信侧 | 关键控制 |
| :--- | :--- | :--- | :--- |
| B1 客户端 → 边缘 | — | 全部请求头、Cookie、请求体、路径 | 归一化路径、Zod、限流 |
| B2 边缘 → Nitro | 仅 `TRUSTED_PROXIES` 内的直连方 | 其余来源的 `X-Forwarded-*` | `resolveTrustedClientIp` / `resolveRequestIp` |
| B3 Nitro → better-auth | 已校验的 H3 事件 | 上游 endpoint 的隐式鉴权假设 | `disabledPaths` + `clientPrivileges` + 中间件纵深防御 |
| B4 Nitro → 数据面 | 进程内配置与参数化查询 | 用户输入拼入 SQL / 路径 | TypeORM 参数化、存储 key 生成 |
| B5 Nitro → 外部服务 | 服务端固定的目标地址 | 用户可控 URL（回调、metadata、头像） | `sanitizeHttpUrl` / `isSafeRedirectUrl` / 白名单 |
| B6 IdP → 本系统 | 已验签的断言 / 已校验的授权码 | 未验签的 SAML / OIDC 响应 | `@better-auth/sso`、`trustEmailVerified` 前提 |

## 5. 认证面端点清单

### 5.1 better-auth 上游端点（挂载于 `/api/auth/**`）

| 类别 | 端点（示例） | 鉴权 | 备注 |
| :--- | :--- | :--- | :--- |
| 邮箱密码 | `/sign-in/email`、`/sign-up/email`、`/forget-password`、`/request-password-reset` | 公开 | 重置链接通道已下线，`sendResetPassword` 未配置 |
| 验证码 | `/email-otp/*`、`/phone-number/*` | 公开 | 3 次 / 分钟 + 单 IP 日配额 |
| 社交登录 | `/sign-in/social`、`/callback/:provider` | 公开 | 内置 7 + genericOAuth 4（weibo / wechat / qq / douyin），共 11 个 |
| 会话 | `/get-session`、`/sign-out`、`/list-sessions`、`/revoke-session` | 登录 | `get-session` 10 次 / 分钟 |
| 2FA | `/two-factor/*` | 登录 | 3 次 / 分钟；密码复核见 B 组 |
| 管理员插件 | `/admin/*`（set-role、ban、impersonate 等） | 管理员 | 10 次 / 分钟，角色由插件校验 |
| OAuth Provider | `/oauth2/authorize`、`/oauth2/token`、`/oauth2/userinfo`、`/oauth2/revoke` | 混合 | 客户端注册端点已关闭 |
| SSO | `/sso/saml2/*`、`/sso/oidc/*`、`/sso/callback/*` | 公开 | 管理端点见 `disabledPaths` |
| 匿名 | `/sign-in/anonymous` | 公开 | 匿名会话可绑定正式账号 |
| 禁用端点 | `SSO_MANAGEMENT_AUTH_PATHS`、`OAUTH_CLIENT_MANAGEMENT_AUTH_PATHS` | 拒绝 | `disabledPaths` 精确匹配 + 中间件兜底 |

### 5.2 本项目自行实现的端点

| 域 | 端点 | 鉴权 | 代码 |
| :--- | :--- | :--- | :--- |
| 安全中心 | `POST /api/security/two-factor/enable`、`/disable`、`/send-otp` | 登录 | `server/api/security/two-factor/*` |
| 安全中心 | `POST /api/security/backup-codes/regenerate`、`/recovery-codes/regenerate`、`GET /api/security/recovery-codes`、`DELETE /api/security/recovery-codes/[id]` | 登录 | `server/api/security/recovery-codes/*` |
| 安全中心 | `POST /api/security/bind-phone`、`/change-email`、`/password/self-service` | 登录 | 对应 `server/api/security/*` |
| 邮箱变更复核 | `GET / POST /api/security/email/change-with-proof`、`/confirm`、`/cancel` | 登录 | 冷静期与证明流程 |
| 证明 / OTP | `POST /api/security/proof-otp` | 登录 | `recovery-proof` / `proof-otp` |
| 可信设备 | `GET / DELETE /api/security/trusted-devices/**` | 登录 | `trusted-device-plugin` |
| 渠道变更 | `GET / POST /api/channel-change/[id]` | 登录 | `channel-change-*` |
| OAuth 自助 | `GET /api/oauth/consents`、`POST /api/oauth/revoke-consent` | 登录 | 仅本人资源 |
| OAuth 客户端信息 | `GET /api/oauth/client/[id]` | 公开（仅非敏感字段） | 不返回 client secret |
| OAuth 入口 | `GET /api/oauth-entry/login`、`/consent` | 公开 | 302 到本地化登录 / 同意页 |
| 公开信息 | `GET /api/social/providers`、`GET /api/sso/providers/available` | 公开 | 只返回展示所需字段 |
| 上传 | `POST /api/file/upload` | 登录 | 5 次 / 分钟 + 日配额 |
| 管理端 | `GET/POST/PUT/DELETE /api/admin/**`（sso、oauth、registration、users、sessions、logs、login-events、sync-admin-role） | 管理员 | 26 个 handler；25 个经 `checkAdmin`，`sync-admin-role` 自行校验 |
| 元数据 | `GET /.well-known/openid-configuration`、`/.well-known/oauth-authorization-server`、`/api/auth/.well-known/*` | 公开 | 复用 better-auth 元数据 handler |

## 6. 关键数据流

| 编号 | 数据流 | 关键节点 | 关注点 |
| :--- | :--- | :--- | :--- |
| F1 | 密码登录 | 限流 → 凭证校验 → `session.create` before（冷静期 / 强制重置）→ Cookie | 枚举、爆破、强制重置绕过 |
| F2 | 注册 + 邮箱验证 | `user.create` before（注册准入）→ 发信 → 验证 → 自动登录 | 域名 / 国家码准入、发信配额、自动登录 |
| F3 | 2FA | 密码 → `two-factor/verify-*` → 可信设备写入 | 密码复核、OTP 投递隔离、备份码 |
| F4 | OAuth 授权码 | `/oauth2/authorize` → 登录 / 同意页 → code → token → userinfo | redirect_uri 精确匹配、state、scope 降级 |
| F5 | SSO 登录 | `/sso/*` → 断言验签 → `provisionUser` → 角色映射 → 会话 | 验签、邮箱信任、属性到角色的提权 |
| F6 | 密码 / 邮箱找回 | 发信 / 发短信 → OTP 校验 → 重置 → 撤销会话 | 通道枚举、OTP 爆破、会话未撤销 |
| F7 | 邮箱 / 手机变更 | 证明 → 冷静期 → 生效前会话守卫 | 旧通道残留、冷静期绕过 |
| F8 | 管理端写操作 | `checkAdmin` → Zod → 实体保存 → 响应打码 | RBAC、打码回写、误删密钥 |
| F9 | 上传 | 登录 → 大小 / 类型校验 → 存储 key → 返回 URL | 类型嗅探、路径穿越、配额 |
| F10 | 审计 | 钩子 / 路由 → `audit-log` → 审计日志文件 / 运行日志（不建审计表） | 敏感字段脱敏、失败不阻断主流程的取舍 |

## 7. 威胁模型（STRIDE）

| 类别 | 场景 | 现有控制 | 待验证点 |
| :--- | :--- | :--- | :--- |
| Spoofing | 伪造 `X-Forwarded-For` 拆分限流桶 / 伪造来源 IP 写入审计 | `resolveTrustedClientIp`、`TRUSTED_PROXIES`、better-auth `ipAddress.trustedProxies` | 无 socket 运行时的单值 XFF 回退是否可被利用 |
| Spoofing | 会话 Cookie 窃取或固定 | `AUTH_BASE_URL` 单一可信来源、`storeSessionInDatabase`、HTTPS 下 HSTS | Cookie 属性（SameSite / Secure / HttpOnly）与子域隔离 |
| Spoofing | SSO 断言伪造 | `@better-auth/sso` 验签、管理端点关闭 | SAML 签名覆盖范围、OIDC nonce / state |
| Tampering | 管理端把打码值 `***` 回写覆盖真实密钥 | 响应打码 `sanitizeSsoProvider` | **已知缺陷**：PUT 直接覆盖（M2 修复） |
| Tampering | 点段路径绕过 `disabledPaths` | `normalizeAuthPath` + 中间件纵深防御（`GHSA-2r7m-492j-p8xm`） | 新增路径是否同步归一化 |
| Tampering | 客户端提交 `role` / `emailVerified` 自提权 | better-auth 字段 `input: true` 仅限 locale / timezone | admin 插件端点与自定义字段的写入边界 |
| Repudiation | 敏感操作无审计或审计可被跳过 | `audit-hooks`、`loginEventPlugin`、`audit-logger` | 审计写失败是否静默、覆盖是否完整 |
| Information disclosure | GET 详情泄露明文密钥 | `sanitizeSsoProvider` 打码 | 列表 / 导出 / 审计日志是否同口径 |
| Information disclosure | 错误回显内部细节 / 用户是否存在 | `createLocalizedError` + i18n key | 全端点错误口径一致性 |
| Information disclosure | 日志写入令牌、OTP、密码 | `logger` 调用点 | 是否记录 body / headers |
| Information disclosure | OAuth 参数经 Referer 外泄 | `Referrer-Policy: strict-origin-when-cross-origin` | 同意页外链 |
| Denial of service | 邮件 / 短信配额被单 IP 耗尽 | 分钟级 3 次 + `AUTH_SEND_IP_DAILY_LIMIT` | 分布式 IP、上游 provider 自身限额 |
| Denial of service | 大文件 / chunked 上传打爆内存 | `MAX_UPLOAD_SIZE` 预检 + 字节守卫 + 限流 | 存储侧配额与清理 |
| Elevation of privilege | SSO 属性（department / jobTitle）直接映射 `admin` | `organizationProvisioning.getRole` | 属主可控性、是否应降级为需人工确认 |
| Elevation of privilege | 匿名 / 社交会话绑定时接管既有账号 | 风险来源：`accountLinking.allowDifferentEmails: true`（放宽项，不是控制） | 绑定前置校验与邮箱验证 |
| Elevation of privilege | 任意会话注册 OAuth 客户端 | `allowDynamicClientRegistration: false`、`clientPrivileges`、`disabledPaths` | 三处控制是否同时生效 |

## 8. 回归基线

| 基线 | 内容 | 复核方式 |
| :--- | :--- | :--- |
| 2026-11-30 安全审计 | 来源 IP 信任、上传与响应头、2FA 投递隔离、外链协议、DB TLS、角色判定统一、审计阻断项、限流覆盖 | 逐项对照 §9 检查表，确认控制仍在位 |
| `8addaad`……`0d0a6ba` | 上述整改的 10 个提交 | `git log --oneline 8addaad^..0d0a6ba` + 相关单测 |
| `GHSA-785j-54p4-vxw9` | SSO 管理端点仅校验登录态 | `disabledPaths` + `server/middleware/2-auth.ts` |
| `GHSA-2r7m-492j-p8xm` | OAuth 客户端自助注册仅校验登录态 | 同上 + `clientPrivileges` |

## 9. 检查表

> 「结论」列由 M1.2 回填：`pass` / `risk` / `blocker` / `n/a`，每项必须附证据（文件行号、命令输出或响应）。
> 未取证项保持 `todo`，不得默认为通过。

### A 登录与会话

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| A-01 | 密码登录限流 | 3 次 / 60s，按可信 IP 计数 | `lib/auth/base-options.ts`、`server/utils/rate-limit.ts` | 单测 + 连续请求响应 429 | todo |
| A-02 | 账号枚举 | 登录 / 找回失败响应不区分「用户不存在」 | `lib/auth/*`、`i18n` 语言包 | 对比响应体与状态码 | todo |
| A-03 | 会话 Cookie 属性 | HttpOnly、Secure（HTTPS）、SameSite 合理、`__Host-` 或等价前缀 | better-auth 默认 + `baseURL` | 真实响应 `Set-Cookie` | todo |
| A-04 | 会话固定 | 登录后签发新会话，旧会话失效 | better-auth session 生命周期 | 登录前后 Cookie 对比 | todo |
| A-05 | 会话撤销 | 改密 / 重置密码 / 管理员撤销后旧会话失效 | `revokeSessionsOnPasswordReset`、`/api/admin/sessions/[id]/revoke` | 定向接口测试 | todo |
| A-06 | 强制重置守卫 | `mustResetPassword` 期间拒绝新会话 | `server/utils/recovery-guards.ts`、`lib/auth/hooks.ts` | 单测 | todo |
| A-07 | 匿名登录 | 匿名会话不能访问管理端与安全中心写接口 | `anonymous` 插件 + `checkAdmin` | 匿名会话请求管理端 | todo |
| A-08 | 可信设备 | 设备令牌可撤销、过期生效、不跨用户复用 | `server/utils/trusted-device-plugin.ts` | 单测 + 手动撤销 | todo |

### B 2FA 与恢复渠道

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| B-01 | 2FA 操作需密码复核 | enable / disable / 备份码重置前校验密码 | `server/api/security/two-factor/*`、`password-guard` | 无密码请求应 4xx | todo |
| B-02 | OTP 尝试次数 | 3 次后失效 | `twoFactor` / `emailOTP` 配置 | 单测 | todo |
| B-03 | 投递隔离 | 邮件优先、失败回落已验证手机；不因枚举泄漏通道 | `recovery-channels.ts`、`deliverTwoFactorOtp` | 单测 | todo |
| B-04 | 恢复码 | 一次性、哈希存储、展示仅一次 | `recovery-code.ts`、`recovery-codes/*` | 单测 + DB 检查 | todo |
| B-05 | 备份码 | 10 位 × 10 个、使用后失效 | `twoFactor.backupCodeOptions` | 单测 | todo |
| B-06 | 通道变更冷静期 | 冷静期内旧通道仍可撤销，到期前新通道不生效 | `channel-change-*` | 单测 + 定时任务 | todo |
| B-07 | 邮箱变更证明 | 变更需双通道证明，取消 / 确认幂等 | `email/change-with-proof/*` | 单测 | todo |

### C OAuth / OIDC Provider

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| C-01 | 动态客户端注册关闭 | `/oauth2/register`、`/oauth2/create-client` 拒绝 | `oauth-provider.ts`、`auth-disabled-paths.ts` | 请求应 404 / 403 | todo |
| C-02 | 客户端管理仅管理员 | 纵深防御三处同时生效 | `2-auth.ts`、`clientPrivileges`、`disabledPaths` | 普通用户请求 | todo |
| C-03 | redirect_uri 精确匹配 | 默认严格匹配；开发回环开关默认关闭 | `oauth-redirect-policy.ts`、`validate.ts` | 构造不匹配回调 | todo |
| C-04 | 授权码一次性与短时效 | code 单次使用、绑定 client 与 PKCE | `@better-auth/oauth-provider` | 重放测试 | todo |
| C-05 | scope 降级 | 请求 scope 超出允许集时拒绝或降级 | `oauth-provider.ts` `scopes` | 请求未声明 scope | todo |
| C-06 | userinfo 最小披露 | 仅按授予 scope 返回声明 | `customUserInfoClaims` | 各 scope 响应对比 | todo |
| C-07 | 同意页点击劫持 | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | `0-headers.ts` | 响应头 | todo |
| C-08 | 同意记录可撤销 | `GET /api/oauth/consents` 仅本人；撤销后令牌失效 | `server/api/oauth/*` | 跨用户请求 | todo |

### D SSO（SAML / OIDC 企业登录）

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| D-01 | 管理端点关闭 | 上游 `/sso/register` 等拒绝，仅 `/api/admin/sso/providers` 可用 | `auth-disabled-paths.ts`、`2-auth.ts` | 请求上游端点 | todo |
| D-02 | 邮箱信任前提 | `trustEmailVerified: true` 仅在自助注册关闭时成立 | `lib/auth/sso.ts` + 注释 | 代码比对 | todo |
| D-03 | 属性到角色映射 | `department` / `jobTitle` 命中即 `admin` 的边界与风险 | `lib/auth/sso.ts` `getRole` | 构造属性 + 结论 | todo |
| D-04 | 隐式注册 | 首次 SSO 登录建号是否受注册准入约束 | `disableImplicitSignUp`、`registration-guard` | 单测 / 代码路径 | todo |
| D-05 | 密钥存储 | `clientSecret` / `signingKey` 落库形态、读取不回显 | `sanitizeSsoProvider` | 响应 + DB | todo |
| D-06 | 断言校验 | SAML 签名、受众、时间窗；OIDC issuer / nonce | `@better-auth/sso` | 上游文档 + 配置核对 | todo |
| D-07 | metadataUrl 拉取 | 仅 http(s)、超时、不跟随到内网 | Zod schema + `sanitizeHttpUrl` | SSRF 用例 | todo |

### E 管理端 RBAC

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| E-01 | 全量管理端点鉴权 | 全部管理端点均校验管理员身份（25 处 `checkAdmin` + `sync-admin-role` 等价自校验） | `server/api/admin/**` | 脚本遍历 + 未登录请求 | todo |
| E-02 | 角色判定单一来源 | 前后端共用 `utils/shared/roles.ts` | `roles.ts`、`admin-role-sync.ts` | 代码检索重复实现 | todo |
| E-03 | 管理员写边界 | 禁止代改邮箱 / 手机与代设密码 | `assertAdminWriteAllowed` | 构造请求 | todo |
| E-04 | 自降权保护 | 管理员不能移除自己 / 最后一个管理员 | `sync-admin-role.post.ts`、`removeUserAdminRole` | 单测 | todo |
| E-05 | Demo 模式隔离 | Demo 管理员仅限 Demo 账号，写操作受限 | `check-admin.ts`、`3-demo-guard.ts` | 单测 | todo |
| E-06 | 管理端越权读 | 用户会话 / 可信设备 / 登录日志仅管理员可读 | `server/api/admin/**` | 普通用户请求 | todo |

### F 输入校验与错误处理

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| F-01 | Zod 单一事实源 | 前后端共用 `utils/shared/schemas.ts`，无绕过校验的写接口 | `utils/shared/*`、`server/api/**` | 检索 `readBody` 后是否 `safeParse` | todo |
| F-02 | 路径参数 | `id` 等参数有格式与长度约束 | `schemas.ts`、各 handler | 非法 id 请求 | todo |
| F-03 | 错误口径 | 对外错误不携带堆栈 / SQL / 内部路径 | `createLocalizedError`、`i18n` | 触发 500 | todo |
| F-04 | 原型污染 | 配置类 JSON 字段不接受 `__proto__` 等键 | `ssoProviderUpdateSchema` | 构造请求 | todo |
| F-05 | 响应形态 | 打码后字段形态稳定，前端可判定「已配置」 | `sso-provider-view.ts` | 单测 | todo |
| F-06 | 输出编码 | 用户可控文本进入邮件 / 页面时转义 | `email/templates.ts`、Vue 模板 | 注入样例 | todo |

### G 密钥与凭据

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| G-01 | `AUTH_SECRET` 强度 | 生产拒绝空值、示例值、<32 字符 | `runtime-config-guard.ts` | 单测 | todo |
| G-02 | 生产启用 | 守卫在启动时实际执行并阻断 / 告警 | `plugins/*`、Nitro 启动 | 启动日志 | todo |
| G-03 | 密钥不入库明文 | 第三方密钥是否加密存储 | `sso_provider`、`oauth_client` | DB 检查 | todo |
| G-04 | 密钥不回显 | 所有读接口均打码 | `sso-provider-view.ts`、`oauth-client-view.ts` | 全接口遍历 | todo |
| G-05 | 打码值不回写 | `***` / 空值不覆盖真实密钥 | **M2 修复项** | 单测 + 接口测试 | todo |
| G-06 | `.env` 边界 | 未被提交、未被读取进日志 / 响应 | `.gitignore`、`logger` | `git ls-files` + 检索 | todo |
| G-07 | 运行日志脱敏 | 不记录密码、OTP、令牌、Cookie、请求头全文 | `server/utils/logger.ts` 及全部 `logger.*` 调用点 | 检索 + 样例请求后检查日志 | todo |

### H 注册准入与配额

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| H-01 | 域名 / 国家码准入 | 注册、改邮箱 / 手机、SSO 建号均受规则约束 | `registration-guard.ts`、`registration-policy.ts` | 单测 | todo |
| H-02 | 规则优先级 | 允许 / 拒绝规则顺序确定、可解释 | `registration-policy.ts` | 单测 | todo |
| H-03 | 单 IP 日配额 | 所有发信端点共用桶 | `0-limit.ts`、`AUTH_SEND_IP_DAILY_LIMIT` | 连续请求 | todo |
| H-04 | 上游 provider 限额 | 邮件 / 短信失败不静默，返回明确错误 | `email/service.ts`、`sms/*` | 模拟失败 | todo |
| H-05 | 注册后自动登录 | 自动登录仅限已验证邮箱 | `emailVerification.autoSignInAfterVerification` | 代码路径 | todo |

### I 限流与 IP 信任

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| I-01 | 可信代理判定 | 非可信直连忽略 XFF | `client-ip.ts` | 单测 | todo |
| I-02 | 无 socket 回落 | 仅单值 XFF 采信 | `resolveTrustedClientIp` | 单测 | todo |
| I-03 | 路径归一化 | 点段 / 大小写 / 尾斜杠不产生独立桶 | `auth-paths.ts`、`normalizeAuthPath` | 单测 | todo |
| I-04 | 多实例限流 | 配置 Redis 时跨实例共享 | `secondaryStorage`、`limiterStorage` | 配置核对 | todo |
| I-05 | 限流覆盖 | 上传、2FA 发送、发送类端点均覆盖 | `0-limit.ts`、`upload.post.ts` | 代码检索 | todo |

### J 上传

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| J-01 | 类型白名单 | 仅 jpeg / png / gif / webp；SVG 拒绝 | `upload.post.ts` | 上传 SVG / HTML | todo |
| J-02 | 大小限制 | Content-Length 预检 + chunked 字节守卫 | 同上 | 超限请求 | todo |
| J-03 | 存储 key | 服务端生成，不含用户可控路径 | `server/storage/*` | 构造文件名 | todo |
| J-04 | 访问控制 | 对象权限与缓存头合理 | `s3.ts`、`vercel-blob.ts` | 响应头 | todo |
| J-05 | 配额 | 单用户日配额 + 单 IP 频率 | `UPLOAD_*`、`0-limit.ts` | 单测 | todo |

### K 安全响应头

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| K-01 | 全站覆盖 | 含 API 与页面响应 | `0-headers.ts` | 抽样响应头 | todo |
| K-02 | 点击劫持 | `frame-ancestors 'none'` + `DENY` | 同上 | 响应头 | todo |
| K-03 | HSTS | 仅 HTTPS / 可信代理时下发，含合理 `max-age` | 同上 | 响应头 | todo |
| K-04 | Referrer | `strict-origin-when-cross-origin` | 同上 | 响应头 | todo |
| K-05 | CSP 边界 | 当前仅 `frame-ancestors` / `base-uri`，其余待评估 | 同上 + 注释 | 评估结论 | todo |

### L 数据库 TLS

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| L-01 | 证书校验默认值 | 提供 `DATABASE_SSL_CA` 时默认 `rejectUnauthorized: true`；未提供 CA 时默认不校验（兼容既有部署），需显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=true` 才校验 | `server/database/index.ts`、`utils/shared/env.ts` | env 派生值单测 + 部署配置核对 | todo |
| L-02 | CA 处理 | `DATABASE_SSL_CA` 换行归一化，自签需显式提供 | 同上 | 单测 | todo |
| L-03 | 关闭风险 | 关闭 SSL 的条件与文档 | `env.ts` + 部署文档 | 文档核对 | todo |

### M 运行时配置守卫

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M-01 | 生产必填 | `AUTH_SECRET`、`AUTH_BASE_URL` 缺失即违规 | `runtime-config-guard.ts` | 单测 | todo |
| M-02 | URL 形态 | 仅绝对 http(s) URL，防 Host 伪造钓鱼 | 同上 | 单测 | todo |
| M-03 | 执行时机 | 启动期执行，失败策略与文档一致 | Nitro 插件 | 启动日志 | todo |

### N 外链协议与 SSRF

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| N-01 | 字段类 URL | 站内链接 / 头像等字段仅接受 http(s) 或站内相对路径 | `sanitizeHttpUrl`、`validateUrl` | 单测 | todo |
| N-02 | OAuth 回调协议 | 允许 native 自定义 scheme，拒绝 `javascript:` / `data:` / `vbscript:` / `file:` 与含 `#` 的地址 | `isSafeRedirectUrl` | 单测 | todo |
| N-03 | 授权回调匹配 | 精确匹配客户端注册的 `redirect_uris`；回环 http 仅由开发开关放行 | `oauth-redirect-policy.ts` + 上游 client 校验 | 构造不匹配回调 | todo |
| N-04 | 回环限制 | 开发开关默认关闭，仅回环放行 | `oauth-redirect-policy.ts` | 单测 | todo |
| N-05 | 服务端取 URL | metadata / 头像等出站请求限制协议、超时、目标网段 | `sso` metadata、`oauth` | 代码检索 + SSRF 用例 | todo |

### O 数据写入与外部请求

| ID | 检查项 | 期望控制 | 代码位置 | 验证方式 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| O-01 | 查询参数化 | 无字符串拼接 SQL | `server/**` | 检索 `query(` / 模板串 | todo |
| O-02 | 事务边界 | 多表写入（角色、渠道变更、同意撤销）具备一致性 | `admin-role-sync`、`channel-change-*` | 代码审阅 | todo |
| O-03 | 审计脱敏 | 审计写入不含密码 / OTP / 令牌 / 完整密钥 | `audit-log.ts`、`audit-logger.ts` | 代码检索 + 样例 | todo |
| O-04 | 外部请求超时 | 邮件 / 短信 / 存储 / IdP 请求有超时与失败处理 | `email/*`、`sms/*`、`storage/*` | 代码检索 | todo |
| O-05 | 失败不静默 | 关键写操作失败向上抛错，可观测；审计写入为已接受例外（永不抛错），需可告警 | 各 handler、`audit-log.ts` | 代码检索 | todo |

## 10. 取证与判定口径

| 等级 | 判定 | 处置 |
| :--- | :--- | :--- |
| blocker | 可直接导致账号接管 / 权限提升 / 密钥泄露，或控制完全缺失 | M1.3 按插队规则进入当前阶段修复；修复前不得收口 |
| risk | 控制存在但可被绕过 / 覆盖不全 / 依赖未验证假设 | 登记 backlog 或并入 M2 / M3；写明跟踪条目 |
| pass | 控制存在且有证据支持 | 记录证据位置 |
| n/a | 本项目不存在该攻击面 | 写明原因 |

**证据要求**：每项至少一种——代码位置（文件 + 行号或函数名）、可复现命令输出、HTTP 响应、单测名称。仅有「看代码觉得没问题」不算证据。

## 11. 交接 M1.2

1. 按 A→O 顺序逐项取证，先做可脚本化的部分（端点鉴权遍历、响应头、打码接口），再做需要语义判断的部分（SSO 角色映射、OAuth scope、错误口径）。
2. 每项回填「结论」与证据，输出到 `2026-12-07-auth-surface-security-audit.md`；本文保持为范围与清单基线，不回写结论。
3. 发现的代码缺陷按插队规则评估：阻塞收口或高风险的进入当前阶段；其余登记 `docs/plan/backlog.md`。
4. 已知缺陷 `G-05`（打码值回写）已由 M2 承接，审计只需确认真实影响面与是否存在同类入口（如 `additionalConfig`、OAuth 客户端密钥）。
