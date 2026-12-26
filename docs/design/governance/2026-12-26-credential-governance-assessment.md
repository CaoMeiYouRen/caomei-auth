# SF-07 / SF-08 凭据治理评估结论（2026-12-26）

> **状态**：阶段 42 M4.1 **只登记评估结论**；本阶段不实施 SSO 凭据静态加密（KMS / 信封加密），不实施 OAuth 客户端密钥轮换端点 / 过期策略，不改实体、schema、API 或默认行为。
> **归属**：[阶段 42 范围登记](./2026-12-25-phase42-registration.md) M4.1（D252）；来源 [认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-07 / SF-08、[安全规范 §1.5](../../standards/security.md#15-sso-凭据写回与显式清除-sso-credential-write-back)、[backlog §3.1](../../plan/backlog.md#31-安全与合规)。
> **复核触发**：接入需要额外密钥的 IdP、做合规审计 / 等保测评、新增客户端管理能力、或安全公告涉及凭据轮换 / 静态加密时。

## 1. SF-07：SSO 凭据明文入库

### 1.1 现状

- `SSOProvider` 实体（`server/entities/sso-provider.ts`）：`clientSecret`（顶层）、`oidcConfig`（JSON 文本，含 `clientSecret` / `privateKey`）、`samlConfig`（JSON 文本，含 `cert` / `signingKey` / `privateKey`）均以明文 JSON 落库。
- 读取侧已打码（`GET` 只返回 `***`，阶段 31 M2 / SF-01 已修复写回覆盖），写入侧用 `clearSecrets` 显式清除，配置按字段合并（安全规范 §1.5）。
- 使用侧：`@better-auth/sso` 在运行时需要明文凭据构造 OIDC / SAML 客户端；`server/utils/sso-provider-view.ts` 负责脱敏。
- 已知边界：`additionalConfig` 当前不在打码范围（认证面审计 G-05 记录的前提是它不承载密钥；若后续接入需要额外密钥的 IdP，必须先扩展脱敏 / 加密范围）。
- OAuth 客户端凭据已做单向后哈希（见 §2），SSO 凭据未做任何静态保护。

### 1.2 风险

- 数据库备份 / 只读副本 / 运维导出 / SQL 注入或宿主被攻破时，攻击者可直接拿到 IdP client secret、OIDC private key、SAML 私钥，伪造或解密 SSO 流量 / 冒充应用。
- 无密钥轮换 / 版本化设计；明文凭据与业务数据同库同权限面。
- 属于「数据库静态加密」外围问题，本仓库现有 `DATABASE_SSL` 仅保护传输链路。

### 1.3 方案选项与成本

| 方案 | 做法 | 成本 / 前置 | 兼容性 |
| :--- | :--- | :--- | :--- |
| **A. 应用层信封加密（KMS + 本地密文列）** | 每字段 AES-GCM 加密后存文本（带 `v1:` 前缀 / 密钥 ID），KMS 管理主密钥（或环境变量主密钥作单机方案）；读取解密后交给 better-auth 插件，写回加密；脱敏视图在解密后再打码或直接基于密文字段 | 需引入密钥管理（KMS 或运维主密钥）、密钥轮换 / 版本化、`encrypt/decrypt` 工具与单测、存量明文迁移脚本（可分批 / 回填）、失败降级（解密失败不启动或报错） | 改动读写路径（`server/api/admin/sso/providers/*`、`lib/auth` 读取处）；不改对外 API（仍返回脱敏）；不改库表列类型可复用 text |
| B. 数据库 / 磁盘层加密（TDE / 云盘加密） | 交给数据库托管方或磁盘加密 | 外部运维决策，代码零改动 | 免费兼容；仅覆盖静态存储，无法防应用层泄露 / 导出 |
| C. 外部密钥管理器引用 | 实体只存 secret 引用（Vault / KMS ARN），运行时拉取 | 依赖外部服务与 SDK；离线 / 测试环境复杂 | 大改；需部署与本地开发方案 |

**建议**：若后续立项，优先 **A（应用层信封加密）**；合规基线可先完成 **B** 并由运维确认；本阶段不实施任何方案，不新增依赖、不改表结构。

### 1.4 实施前置清单（另立条目时）

1. 用户确认密钥管理方案（KMS 服务商或单机主密钥环境变量）与轮换策略、是否接受 KMS 调用延迟 / 失败启动策略。
2. 新增纯函数加密工具（AES-256-GCM + 随机 IV + 认证标签 + 密钥版本前缀）与单测；**不得记录明文 / 密钥**。
3. 读写路径接入：创建 / 更新 / 清除 / 读取解密；确保 `***` / 空串 / `clearSecrets` 语义与安全规范 §1.5 不变。
4. 存量明文迁移脚本（可 dry-run、分批、幂等）与回退说明；迁移前后 `GET /api/admin/sso/providers` 脱敏行为不变。
5. 文档：安全规范 §1.5、部署 / 密钥管理文档；复核 `backlog.md` SF-07 状态。

## 2. SF-08：OAuth 客户端密钥无轮换

### 2.1 现状

- `OAuthClient` 实体仅保存 `clientSecret` 哈希（`hashClientSecret(secret) = sha256(secret).digest('base64url')`，`server/utils/oauth-client-view.ts`）。
- 创建响应（`server/api/admin/oauth/applications/index.post.ts:84-116`）返回 `client_secret` 一次并声明 `client_secret_expires_at: 0`（永不过期）。
- 仓库内没有轮换 / 重签端点：`server/api/admin/oauth/applications/` 仅 `index.get|post`、`[id].put|delete`；`update` 不改变客户端密钥。
- 上游 better-auth oauth-provider 支持客户端管理与 secret 校验，但本项目未开放轮换入口；`/oauth2/client/rotate-secret` 等自助端点已通过 `disabledPaths` 关闭（`074997d2`，2026-11-03 安全整改）。

### 2.2 风险

- 客户端密钥泄露后只能删除 / 重建应用，无法平滑轮换；重建会导致既有集成短暂中断并丢失原 client_id 配置（需人工迁移）。
- 无过期策略；长期固定密钥增加泄露窗口。
- 当前仅管理员访问该端点、创建时仅返回一次，风险可控；属非阻塞治理项。

### 2.3 方案选项与成本

| 方案 | 做法 | 成本 / 兼容性 |
| :--- | :--- | :--- |
| **A. 管理员轮换端点（双密钥过渡）** | 新增 `POST /api/admin/oauth/applications/{id}/rotate-secret`（或 `PUT` 动作），生成新 secret、旧 secret 保留一个宽限期（实体加 `previousClientSecret` + `previousSecretExpiresAt` 或 JSON），响应只返回新 secret 一次；到期后旧 key 失效 | 中偏高：需改实体列 / schema（或复用现有列存储 JSON）、为上游 `storeClientSecret` 配置自定义 `verify` 或改造 `lib/auth/oauth-provider.ts` 客户端认证校验路径以支持新 / 旧 secret 比对、客户端认证（client_secret_basic / post）回归测试、管理端 UI 按钮与确认、单测 / 集成测试、文档；需用户批准改库表 / API |
| B. 仅调整过期声明 / 文档 | 保持现状，明确 `client_secret_expires_at: 0` 含义与安全建议；不提供轮换 | 低：仅文档 / 响应说明；泄露时仍需重建 |
| **C. 维持现状（本阶段推荐）** | 不实施，仅评估登记；待管理员轮换需求或安全事件触发 | 零成本；残余风险为泄露后需重建应用 |

**建议**：本阶段选择 **C 维持现状**；若后续有轮换诉求，优先 **A（双密钥宽限期）**，并需用户确认 API / 数据模型变更与旧客户端兼容策略。不纳入本阶段实施。

### 2.4 实施前置清单（另立条目时）

1. 用户确认是否允许新增管理端 API 与实体列（`previousSecret` / 过期时间）及宽限期策略。
   - 需核对 / 改造上游 `storeClientSecret` 的 `verify` 配置与 `lib/auth/oauth-provider.ts`，确保新 / 旧 secret 在宽限期内都能通过客户端认证，并补 client_secret_basic / post 回归。
2. 轮换端点仅管理员可用（`checkAdmin`）、返回 secret 仅一次、不落日志；旧 key 在宽限期内可校验、到期拒绝；审计事件写入 `logger.audit`。
3. 管理端 UI 增加二次确认与复制提示；补 API / 组件 / 兼容测试。
4. 文档：安全规范、API 文档（zh + en-US）、backlog 状态同步。

## 3. 本阶段结论

- SF-07（SSO 凭据明文入库）与 SF-08（OAuth 客户端密钥无轮换）在本阶段 **只登记评估结论**，不实施、不改库表、不改默认安全行为。
- 两项均已给出方案选项、成本、推荐路径与实施前置清单；待用户裁定后另立阶段条目实施。
- 本阶段不因评估新增依赖或修改 `AGENTS.md` / 其他仓库。
