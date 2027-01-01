# SF-07 SSO 凭据应用层信封加密设计与迁移方案（方案 A，2027-01-02）

> **状态**：**方案设计与迁移方案，待用户确认后实施**；本次仅新增 / 同步文档，**不修改代码、库表、环境变量，不执行迁移，不 push、不发布**。
> **决策输入**：用户 2027-01-02 选定 **方案 A：应用层信封加密 + 环境主密钥**（偏好金融级 / 强加密），并要求先明确现有部署与已有数据的影响、兼容与迁移方案，升级后不得直接不可用。
> **归属**：[SF-07 / SF-08 凭据治理评估结论](./2026-12-26-credential-governance-assessment.md) §1；来源 [认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-07（G-03）、[认证面威胁模型](./2026-12-07-auth-surface-threat-model.md) 资产表与 D-05、[安全规范 §1.5](../../standards/security.md#15-sso-凭据写回与显式清除-sso-credential-write-back)。
> **复核触发**：用户确认设计后进入实施；实施完成后以真实代码 / 测试证据替换本文的“待实施”描述。

## 1. 范围、假设与安全边界

- **在范围内**：`sso_provider` 表中全部 SSO 凭据的静态加密（应用层 AES-256-GCM 信封加密）、密钥管理（环境主密钥 / 多版本轮换）、透明读取（管理端 + `@better-auth/sso`）、存量明文零停机迁移与回滚工具。
- **不在范围内**：`AUTH_SECRET` 等其他环境变量密钥、OAuth 客户端密钥（已为不可逆哈希，见评估 §2）、数据库 TLS（传输层，SF-06）、数据库磁盘层加密（TDE，建议运维侧作为额外基线）。
- **威胁假设**：
  - 主要防御目标：数据库备份 / 只读副本 / 运维导出（`pg_dump` / `mysqldump` / `.dump`）/ SQL 注入 / 数据库文件或宿主文件泄漏时，攻击者拿到的是密文而非可用的 IdP client secret / 私钥。
  - 明确**不能**防御：应用进程被完全攻破、内存 dump、运行时被注入恶意代码（此时可在进程内解密）；这类风险需靠宿主隔离、最小权限、HSM / 外部 KMS（后续可扩展）共同缓解。文档需向运维如实说明，避免“已加密”造成错误安全感。
- **兼容约束**：已有明文行升级后必须可用；不要求旧部署预先配置新环境变量即可继续运行；支持滚动升级与可审计回滚。

## 2. 现状与证据（2027-01-02）

### 2.1 凭据字段与落库形态

`SSOProvider`（表 `sso_provider`，`server/entities/sso-provider.ts:35-43,117-118,138-139`）中当前以明文落库的敏感字段：

| 字段 | 存储形态 | 是否秘密 | 说明 |
| :--- | :--- | :---: | :--- |
| `clientSecret` | 顶层 `TEXT` | 是 | 历史 / 兼容用的 OIDC client secret；与 `oidcConfig.clientSecret` 为同一凭据的不同落库形态 |
| `oidcConfig` | JSON 字符串 `TEXT` | 含秘密 | 含 `clientSecret`（`client_secret_basic` / `client_secret_post`）、`privateKey`（`private_key_jwt`，schema 支持，`utils/shared/schemas.ts:233-250`）及非秘密端点 / scope / mapping |
| `samlConfig` | JSON 字符串 `TEXT` | 含秘密 | 含 `signingKey` / `privateKey`（SP 签名/解密私钥）与 `cert` / `certificate`（IdP 公钥证书，非秘密）；schema 使用 `.passthrough()`（`utils/shared/schemas.ts:252-263`） |
| `additionalConfig` | JSON 字符串 `TEXT` | 潜在 | 不在当前打码 / 加密范围；审计 G-05 记录的前提是“不承载密钥”，若接入新 IdP 需要扩展（`docs/design/governance/2026-12-07-auth-surface-security-audit.md:141`） |

### 2.2 读写与使用路径

- **写入**：管理端 `POST /api/admin/sso/providers` 将 `oidcConfig` / `samlConfig` 直接 `JSON.stringify` 后保存（`server/api/admin/sso/providers/index.post.ts:67-109`）；`PUT /api/admin/sso/providers/[id]` 经 `applySsoProviderPatch` 合并字段、保留原密钥 / `clearSecrets` 显式清除后 `save`（`server/api/admin/sso/providers/[id].put.ts:41-53`、`server/utils/sso-provider-update.ts:4-11,96-179`）；Demo 种子也以明文写入假凭据（`server/database/index.ts:209-233`）。
- **管理端读取**：列表 / 详情 / 创建 / 更新响应统一经 `sanitizeSsoProvider` 将 `clientSecret`、`oidcConfig.clientSecret` / `privateKey`、`samlConfig.signingKey` / `privateKey` 打码为 `***`，非法 JSON 整段打码（`server/utils/sso-provider-view.ts:21-68`）；公开接口 `/api/sso/providers/available` 仅 `select` 非敏感列（`server/api/sso/providers/available.ts:20-36`）。
- **运行时读取**：`lib/auth/plugins.ts:179` 挂载 `@better-auth/sso`；该插件通过 `typeormAdapter`（`server/database/typeorm-adapter.ts:210-296,319-476`）读取 `ssoProvider` 模型的 `oidcConfig` / `samlConfig` / `clientSecret`。上游 schema 将 `oidcConfig` / `samlConfig` 定义为字符串，并由插件内部 `safeJsonParse` 解析；OIDC 需向 IdP 出示 `client_secret` 或用私钥签断言，SAML 需用私钥签名 / 解密，因此运行时**必须得到明文**（不可像 OAuth client secret 那样单向哈希）。
- **测试夹具**：`scripts/testing/visual-fixtures.mjs:365-376` 用原生 SQL 向 SQLite 直接插入明文 `oidc_config` / `saml_config`，迁移兼容需覆盖此路径。

### 2.3 风险

- 数据库备份 / 只读副本 / 运维导出 / SQL 注入或宿主文件泄漏即可拿到 IdP client secret、OIDC 私钥、SAML 私钥，伪造 IdP 断言或冒充应用；`DATABASE_SSL` 只保护传输链路。
- 顶层 `clientSecret` 与 `oidcConfig.clientSecret` 双份明文存储；无静态加密、无密钥版本化与轮换设计。

## 3. 加密设计

### 3.1 算法、格式与密钥层次

- **算法**：AES-256-GCM（Node.js 内置 `node:crypto`，不新增依赖）；每个密文值使用 **随机 96-bit IV** 与 **128-bit 认证标签**。
- **信封结构**：每个值独立生成随机 256-bit **DEK**（数据加密密钥），用 DEK 加密明文；再用 **KEK**（密钥加密密钥，来自环境主密钥）AES-256-GCM 封装 DEK。密文列保存单个文本信封，数据库列类型维持 `TEXT`，**不需要改表结构**。
- **信封文本格式**（`b64u` 为无 padding base64url；整体以 `enc:v1:` 开头用于识别）：

```text
enc:v1:<keyId>:<wrappedDekIv>:<wrappedDekTag>:<wrappedDek>:<iv>:<tag>:<ciphertext>
```

  - `keyId`：封装/解密所用 KEK 的稳定标识（用于多版本轮换）。
  - `wrappedDek*`：KEK AES-GCM 封装 DEK 的 IV / 标签 / 密文。
  - `iv` / `tag` / `ciphertext`：DEK AES-GCM 加密明文的随机 IV、认证标签与密文。
  - 版本段 `v1` 为格式版本；未来变更算法 / 字段编码时递增 `v2`，读取侧按前缀分派。
- **AAD（附加认证数据）绑定**，防止密文跨行 / 跨字段替换：
  - 数据层：`v1|sso_provider|<rowId>|<fieldPath>|<keyId>`；
  - 密钥封装层：`v1|wrap|sso_provider|<rowId>|<fieldPath>|<keyId>`；
  - `rowId` 取实体 `id`（雪花 ID，`server/entities/base-entity.ts`，创建后不变）；`fieldPath` 如 `clientSecret`、`oidcConfig`、`samlConfig`、`additionalConfig`。把另一行 / 另一字段 / 另一列的信封复制过来会因 AAD 不匹配导致 GCM 认证失败，按解密失败 fail-closed。
- **密钥层次**：
  - KEK：256-bit 随机主密钥，base64 编码存放环境变量；要求解码后恰好 32 字节；拒绝示例值 / 低熵 / 过短密钥。
  - 多版本主密钥：建议 `SSO_CREDENTIALS_MASTER_KEY`（当前活跃 KEK，base64 32 字节）+ `SSO_CREDENTIALS_MASTER_KEY_ID`（活跃 keyId）+ `SSO_CREDENTIALS_DECRYPT_KEYS`（轮换期旧 KEK 列表，keyId:base64 形式，只用于解密 / 重封装）；密钥名最终以用户确认为准（见 §7）。
  - 轮换：新增 KEK 为活跃 key，旧 key 保留在 `DECRYPT_KEYS`；运行重封装脚本把每条信封的 DEK 用新 KEK 重新封装（数据密文不变，无需重新加密大字段）；归档校验全部信封 keyId 为活跃 key 后移除旧 key。若怀疑 KEK 泄漏，则用全量重加密脚本（新 DEK + 新 KEK）并轮换主密钥。
- **密钥使用缓存**：进程启动时解析一次 KEK 并缓存于内存，不落日志；每次读写只做 AES-GCM 运算。

### 3.2 Fail-closed 与启动校验

| 场景 | 行为 |
| :--- | :--- |
| 密文字段存在，但主密钥缺失 / keyId 未知 / 密钥错误 | 解密失败 **fail-closed**：管理端返回通用错误（500，不回显密文 / 明文 / 密钥），SSO 登录对该 provider 拒绝（不放行、不降级成明文），记录脱敏 error 日志（仅 providerId / 字段名 / keyId 摘要） |
| 密文格式损坏 / base64 非法 / 认证标签失败 / AAD 不匹配 | 同上 fail-closed；绝不把 `enc:v1:` 开头但无法解密的值当明文使用 |
| `SSO_CREDENTIALS_ENCRYPTION_MODE=enforced` 且主密钥缺失 / 非法 | 启动配置守卫判为违规项并**拒绝启动**（不进入可写不可加密状态） |
| 主密钥格式非法（非 32 字节 base64 / 示例值） | 启动配置守卫记为 error；严格模式（`STRICT_RUNTIME_CONFIG=true`）拒绝启动；非严格模式也禁用加密写入并 fail-closed，避免“以为加密实际明文” |
| 数据库中存在 `enc:v1:` 行但主密钥缺失（compat / off 模式） | 启动时扫描计数并记录脱敏 error（不阻断启动，但对应 provider 登录 fail-closed）；严格模式拒绝启动 |
| 日志脱敏 | 严禁记录主密钥、明文、密文、DEK；只允许记录 providerId、字段名、keyId、错误码 / 计数 |

### 3.3 为什么选信封加密 + 环境主密钥（与 TDE / KMS 对比）

| 维度 | 应用层信封加密 + 环境 KEK（本方案） | 数据库 TDE / 云盘加密 | 外部 KMS / HSM（后续可扩展） |
| :--- | :--- | :--- | :--- |
| 防 DB 备份 / 副本 / 导出泄漏 | 是（备份只有密文，KEK 不在 DB） | 取决于备份/副本是否同样加密，通常覆盖有限 | 是 |
| 防 SQL 注入 / 运维导出 / 应用层误查 | 是（列值即密文） | 否（SQL 查询可见明文） | 是 |
| 防宿主 / 环境变量泄漏 | 弱（KEK 在环境变量；需文件权限 / secret 管理与轮换） | 弱 | 强（密钥不出 KMS，可审计） |
| 代码与运维成本 | 中：加解密工具 + 读写层 + 迁移 / 轮换脚本；无外部依赖 | 低：运维配置，代码零改动 | 高：外部服务依赖、SDK、网络 / 延迟 / 失败策略、本地开发模拟 |
| 兼容性 | 不改表结构，API 契约不变；需迁移与回滚设计 | 完全兼容 | 需改配置与启动流程 |
| 性能 | AES-GCM 每字段微秒级；SSO 登录每行解密一次 | 无应用开销 | 增加 KMS 网络调用（可缓存 / 包裹 DEK 缓解） |

- 结论：本方案在当前“自托管 + 可能多部署形态 + 无强制 KMS 依赖”的现实下，能覆盖 DB 备份 / 导出 / 注入这一主要风险面，且不引入外部服务硬依赖；同时把 KEK 访问抽象成可替换接口，后续若用户部署在云 KMS / Vault 上，可无缝接入外部 KEK（信封结构不变，只换 KEK 封装 / 解封实现）。TDE 建议作为运维侧叠加基线，不替代应用层加密。

## 4. 现有部署与已有数据影响评估

### 4.1 字段覆盖范围（建议）

| 字段 | 建议处理 | 理由 |
| :--- | :--- | :--- |
| `clientSecret` | 整列加密 | 明确的 OIDC 秘密；保留与 `oidcConfig.clientSecret` 兼容的双形态 |
| `oidcConfig` | **整列加密**（不是只加密叶子字段） | 同时覆盖 `clientSecret`、`privateKey`、未知透传字段（`.passthrough()`）；避免 JSON 内部分明文与合并逻辑复杂化；管理端读取时透明解密，响应仍打码 |
| `samlConfig` | 整列加密 | 覆盖 `signingKey` / `privateKey` 及 `passthrough` 嵌套字段（如 `idpMetadata` / `spMetadata` 私钥）；证书 `cert` 作为非秘密一并加密无副作用 |
| `additionalConfig` | 建议整列加密 | 当前 G-05 记录其可能不含密钥，但 `.passthrough` 与未来 IdP 接入存在盲区；整列加密消除整个隐患（若用户认为只需严格字段，可调整） |
| `metadataUrl`、`issuer`、`domain`、`scope` 等 | 不加密 | 非秘密，需保持查询 / 列表展示；`available` 公开接口只取这些列 |

- 对外 API 契约完全不变：`GET /api/admin/sso/providers` 与创建 / 更新响应仍返回打码值；`POST` / `PUT` 的输入仍是明文（管理员在 HTTPS 管理后台提交），只影响数据库落库形态。
- 新增 / 修改 / 清除语义不变（安全规范 §1.5）：`***` / 空串 / 未提交 = 保留；`clearSecrets` 显式清除；配置合并仍在明文对象上执行，加密只在持久化边界发生。

### 4.2 路径影响清单

| 路径 | 影响 | 处理方式 |
| :--- | :--- | :--- |
| `server/api/admin/sso/providers/index.post.ts` / `[id].put.ts` / `[id].get.ts` / `index.get.ts` | 通过 `dataSource.getRepository(SSOProvider)` 直接读写，不经 better-auth adapter | 抽统一持久化入口 `sso-provider-store`（设计名）负责加密 / 解密，管理端路由改走该入口；或实体列转换器（但无法获得行 / 字段上下文做 AAD，**不推荐单独用列转换器**） |
| `server/utils/sso-provider-update.ts` | 仍接收明文补丁并合并 | 不改合并 / 清除语义；加密由存储层在 `save` 前执行；空串 / `clearSecrets` 结果保持为空，不加密空值 |
| `server/utils/sso-provider-view.ts` | 在明文上打码 | 无需改；注意确保传给打码函数的是解密后明文，避免把信封当明文返回（虽然打码逻辑也会兜底） |
| `@better-auth/sso`（经 `server/database/typeorm-adapter.ts`） | 直接读取 `ssoProvider` 模型需要明文 `oidcConfig` / `samlConfig` / `clientSecret` | 在 `typeorm-adapter.ts` 的 `ssoProvider` 模型路径（`transformInput` / `transformOutput` / `findOne` / `findMany` / `update` / `updateMany`）接入解密 / 加密；`rowId` 从结果 / where / create data 的 `id` 取得，按字段路径构造 AAD。上游插件与 schema 不变 |
| `server/database/index.ts:209-233`（Demo 种子） | 直接 `repository.create/save` 写入假凭据 | 走同一存储层（Demo 无主密钥时按 compat 允许明文假数据；有密钥则加密） |
| `scripts/testing/visual-fixtures.mjs:365-376` | 原生 SQL 插入明文 `oidc_config` / `saml_config` | 双读兼容模式直接可读；测试夹具无需立即改造；CI 无主密钥场景保持 `off` / 明文兼容 |
| 备份 / 恢复 / 导出导入（`docs/deployment/database.md` 的 `pg_dump` / `mysqldump` / `.dump`） | 备份内容变为密文 | 恢复后必须使用同一主密钥（或包含 keyId 的 keyring）才能解密；备份与密钥分开保管，避免同处泄漏 |
| 管理端前端表单 | 无变化 | 表单继续输入明文、显示打码；`clearSecrets` / 保存逻辑不变 |
| 启动 / 监控 | 新增主密钥校验与失败计数日志 | 启动配置守卫增加主密钥格式 / 模式校验；解密失败记脱敏 error 并告警 |
| 性能 | 每次管理端读写与 SSO 登录多一次 AES-GCM（单值微秒级） | 无显著延迟；批量迁移离线执行、分批提交、低峰运行 |

### 4.3 `@better-auth/sso` 透明解密流程

1. OIDC / SAML 登录请求命中 `@better-auth/sso`；
2. 插件用 `adapter.findOne` / `findMany` 查 `ssoProvider`（`@better-auth/sso` 将 `oidcConfig` / `samlConfig` 视为字符串，内部 `safeJsonParse`）；
3. `typeorm-adapter` 取到数据库原始行 → 对 `model === 'ssoProvider'` 的敏感列调用 `decryptSsoField(row.id, fieldPath, raw)`：密文 → 解密得明文 JSON / secret；明文 → 按兼容策略原样返回并计数（compat 模式）；
4. 插件按原有逻辑构造 OIDC / SAML 客户端，登录行为与现状一致；
5. 若解密失败（密钥缺失 / 错误 / 篡改 / AAD 不匹配）→ 抛脱敏错误，登录 fail-closed，不尝试把密文当明文。

## 5. 兼容与零停机迁移方案

### 5.1 识别规则

- **密文识别**：值以 `enc:v1:` 开头即视为信封，必须按信封解析并用对应 keyId 解密。
- **明文识别**：不以 `enc:v1:` 开头即视为旧明文（包括 `{...}` JSON、任意 secret 字符串）；空串 / `null` 保持空。
- **例外**：`enc:v1:` 开头但格式非法 / keyId 未知 → **fail-closed 报错**，绝不回退当明文（避免攻击者或损坏数据触发误判）。
- 极端边界：如果某个极旧明文 secret 恰好以 `enc:v1:` 开头，会被误判为密文而失败；文档需提示管理员在迁移前运行扫描脚本检查并人工处理（概率极低；脚本列出 providerId 而不输出值）。

### 5.2 模式开关与升级默认（避免升级即坏）

建议引入 `SSO_CREDENTIALS_ENCRYPTION_MODE`（待用户确认命名）：

| 模式 | 读明文 | 读密文 | 写新值 | 适用阶段 |
| :--- | :---: | :---: | :--- | :--- |
| `off`（无密钥时的默认） | 是 | **否**（会报错；若检测到密文则提示需启用密钥） | 旧行为（明文写入并记录 warn） | 仅部署新代码、尚未配置密钥 |
| `compat`（配置主密钥后的默认） | 是（明文回退并计数 / 限频 warn） | 是（用 keyring 解密） | **加密写入**（主密钥有效时；主密钥无效则 fail-closed 拒绝写入） | 灰度 / 迁移期（混合状态） |
| `enforced`（迁移完成后的目标） | **否**（fail-closed 并提示运行迁移脚本） | 是 | 加密写入；主密钥缺失 / 非法则启动拒绝 | 完成回填后 |

- **升级零中断策略**：默认不要求旧部署立即配置新环境变量。未设置 `SSO_CREDENTIALS_ENCRYPTION_MODE` 时：有合法主密钥按 `compat` 运行，无主密钥按 `off` 运行（与升级前行为完全一致，现有明文与新建配置仍可用）。这样“直接升级不会挂”。
- **滚动升级顺序（重要）**：旧版本代码不认识 `enc:v1:`，若新版本在旧实例仍在运行时写入密文，旧实例读到会失败。因此零停机发布需要两阶段：
  1. 先部署**新代码**且保持 `off`（或未配置主密钥的兼容态），等待全部实例切换到新版本；
  2. 全部实例就绪后，配置主密钥并切到 `compat`（重启 / 滚动，此时所有实例都具备解密能力），新写入开始加密；迁移脚本随后执行。
  - 如无法保证“旧实例全部下线后再启用加密写入”，需在发布编排窗口内完成，或接受极短写入窗口暂停；文档 Runbook 必须写明。
- 新建配置的写入策略：`compat` + 有效主密钥 → 所有秘密字段写入即加密；`off` / 无主密钥 → 写入明文并 warn（明确告知尚未受保护）。用户如要求“无密钥时新写入直接拒绝”，可将 `compat` 改为 `enforced` 或新增 `strict-writes` 语义（见 §7 待确认）。

### 5.3 存量迁移步骤（可零停机）

1. **前置检查**：确认所有实例均为支持加解密的新版本；完整备份数据库并验证备份可恢复；离线生成主密钥（例如 `openssl rand -base64 32`），将密钥与 keyId 存入安全位置并做离线备份 / 托管；配置环境变量，重启到 `compat`。
2. **只读盘点（dry-run）**：运行 `scripts/security/encrypt-sso-credentials.mjs --dry-run`（设计名）：统计总行数 / 含明文行数 / 已加密行数 / 异常行，输出 providerId 列表与字段名，不输出任何秘密值。检查是否有以 `enc:v1:` 开头的疑似旧明文。
3. **分批回填**：`--apply --batch-size=50`（可配）逐批处理：仅对仍为明文的值加密；使用事务 / 条件更新（乐观校验原值未被并发修改，避免覆盖管理员同时保存的新密钥；冲突行下一轮重试）；加密后立即回读校验可解密；失败行不写入半成品，记录 providerId 与错误码（无密文 / 明文 / 密钥）；脚本可重复执行（幂等），中断后可续跑；支持 SQLite / MySQL / PostgreSQL（复用 `DATABASE_TYPE` / 连接配置与 `utils/shared/database-tls.ts` 的 TLS 口径）。
4. **惰性回写（辅助）**：管理员 `PUT` 更新某 provider 时，若该行仍是明文且主密钥有效，存储层在同一事务内把该行所有敏感字段加密保存；不依赖读请求触发写入（避免 GET 副作用与并发风险）。可选的按读取惰性加密默认关闭，避免热点写入与并发覆盖。
5. **校验**：`--verify` 或 dry-run 应显示明文行数为 0、全部信封 `enc:v1:` 且 keyId 匹配活跃 key；做管理端读写回归与一次 OIDC / SAML 登录冒烟（若测试环境可用）。
6. **切换强制**：置 `SSO_CREDENTIALS_ENCRYPTION_MODE=enforced` 并滚动重启；此后新写入必加密，若仍有明文读取将 fail-closed，促使完成迁移。
7. **观察期**：保留迁移前备份与旧密钥（若有轮换）至少一个观察周期 / 回滚时限（待用户确认，建议 7–14 天或直至下一次备份验证）。

### 5.4 回滚策略

| 场景 | 回滚 / 恢复方式 | 注意 |
| :--- | :--- | :--- |
| 部署新代码但未启用加密写入（`off`） | 直接回退到旧版本 | 无数据变化，安全 |
| 已启用 `compat` 但尚未回填（只有新写入可能加密） | 不建议直接降级到不识别密文的旧版本；可先将新写入的密文行用回退工具解密（需主密钥）或回灌加密前备份 | 若已产生密文行，旧版本无法读取该 provider |
| 已回填完成后需回退 | 选项 1：保持新版本运行，仅通过 `mode` 调整读取 / 写入行为（新版本 `compat` 仍能读明文与密文）；选项 2：使用 `scripts/security/encrypt-sso-credentials.mjs --decrypt --confirm`（带审计与二次确认）把密文还原为明文后再降级到旧版本；选项 3：恢复迁移前数据库快照（会丢失迁移后的业务数据变更） | **禁止在密文行存在时无准备地直接降级到不识别 `enc:v1:` 的旧版本**；`--decrypt` 会使数据重新暴露为明文，仅在紧急回滚下使用并记录原因、尽快重新加密 |
| 密钥轮换期间回滚 | 旧 key 仍在 `DECRYPT_KEYS` 中时，回滚只需恢复旧版本 / 上一配置并保留被轮换出的旧 key | 旧 key 至少保留到确认新 key 全面生效并可解密全部信封 |

### 5.5 密钥丢失 / 损坏 / 备份与恢复边界

- **主密钥丢失（KEK 不可找回）**：所有已加密的 SSO 凭据**不可恢复**（无后门、无法从 DEK 或密文逆推）；只能由管理员从 IdP 重新获取 / 重新录入 client secret / 私钥并保存为新信封。文档与运维 Runbook 需明确写出。
- **主密钥备份**：密钥必须与数据库备份分开存放（避免同一存储 / 同一管理员权限同时泄漏）；建议离线密封或托管在组织密码管理器 / KMS；轮换时保留旧 key 直至重封装完成。
- **DEK 或密文损坏**：单行解密失败只影响该 provider，按 fail-closed 处理；可用备份恢复该行 / 重新录入；不提供“忽略错误”的开关。
- **数据库备份恢复**：恢复后的备份包含加密值，需在同一环境变量密钥（对应 keyId）下启动；若恢复旧备份到新环境，需同步配置旧备份所用 keyring。

## 6. 分阶段实施计划与测试

### 6.1 里程碑（均按本仓 PDTFC+ 与独立 Review Gate 执行，本次仅方案）

| 阶段 | 内容 | 产出 / 单测 |
| :--- | :--- | :--- |
| M1 加密内核 | `server/utils/sso-credential-crypto.ts`（纯函数：信封编码 / 解码、AES-256-GCM 加解密、DEK 封装 / 重封装、AAD 构造、keyring 解析、模式 / 校验函数） | 单测：往返、随机性、篡改、AAD 跨行 / 跨字段、错 key / 缺 key、轮换、版本解析、非法输入 |
| M2 存储与读取接入 | `server/utils/sso-provider-store.ts` 统一持久化入口；管理端 POST / PUT / GET 路由接入；`typeorm-adapter.ts` 的 `ssoProvider` 模型路径透明解密 / 加密；Demo 种子接入；保持 `sanitizeSsoProvider` / merge / `clearSecrets` 不变 | 集成单测：管理端读写、打码、清除、合并；better-auth 登录读取（mock 上游配置）；密文落库断言；旧明文双读 |
| M3 配置与启动校验 | `utils/shared/env.ts` 读取主密钥 / keyId / keyring / 模式；`runtime-config-guard` 格式与模式校验；启动扫描密文无密钥告警；日志脱敏审查；`.env.example` 与部署文档同步 | 单测：非法密钥、缺失 key、模式矩阵、启动守卫分支；日志不含秘密 |
| M4 迁移 / 轮换 / 回滚工具 | `scripts/security/encrypt-sso-credentials.mjs`（`--dry-run` / `--apply` / `--verify` / `--rewrap` / `--decrypt --confirm`），分批、幂等、条件更新、SQLite / MySQL / PostgreSQL、无明文日志；Runbook 文档 | 单测 + 临时数据库端到端：混合行、幂等、并发冲突、回滚、轮换、TLS 口径；dry-run 不写库 |
| M5 质量门与收口 | 全量 lint / lint:md / typecheck / test / build / security:alerts / docs 门禁；安全审计与独立 Review Gate；文档同步（安全规范 §1.5、部署数据库文档双语、翻译台账、backlog） | 门禁证据与 Review Gate Pass；不 push、不发布（按用户指示） |

### 6.2 测试矩阵（最低要求）

| 类别 | 用例 |
| :--- | :--- |
| 加解密单元 | AES-256-GCM 往返；同一明文两次加密密文不同（随机 DEK/IV）；密钥 / 标签 / IV / wrappedDEK / keyId 任一被改动即失败；AAD 跨 provider / 跨字段复制失败；空值 / 非 ASCII / 大 JSON 往返 |
| 密钥管理 | 多版本 keyring 解密旧 key；重封装后 keyId 更新且密文可读；活跃 key 轮换；缺失 / 错误密钥 fail-closed；非法长度 / 示例值判定违规 |
| 兼容与混合 | 旧明文行在 `compat` 可读；混合行读写；`off` 不读写密文；`enforced` 拒绝明文与缺 key；新写入在有效 key 下必为 `enc:v1:`；Demo seed 与视觉夹具明文在 compat 可读 |
| 管理 API 回归 | GET 仍只返回 `***`；POST / PUT 输入明文、响应打码；`clearSecrets` 清空、留空 / `***` 保留；JSON 配置合并；非法 JSON 整段打码；公开 `available` 字段集合不变 |
| better-auth 路径 | `typeorm-adapter` 对 `ssoProvider` 读取透明解密（OIDC / SAML 两种配置）；解密失败不泄漏、不降级为明文 |
| 迁移 / 回滚工具 | dry-run 只读；分批回填幂等；并发修改不被覆盖（条件更新）；中断续跑；`--verify` 零明文；`--rewrap` 后全部新 keyId；`--decrypt` 还原明文并审计；SQLite / MySQL / PostgreSQL 兼容；日志不含密钥 / 明文 / 密文 |
| 安全 | 日志脱敏扫描；错误响应不回显密文 / 密钥；主密钥不在仓库 / 构建产物；篡改 / 替换 / 重放攻击用例；启动守卫严格 / 非严格模式 |
| 性能 | 单次加解密耗时基准（微秒级）；SSO 登录读取含加解密不显著增加延迟；大批量迁移吞吐与内存受控 |

### 6.3 运维 Runbook 要点

1. **生成与配置密钥**：`openssl rand -base64 32` 生成 256-bit 密钥（或组织 KMS 生成）；写入部署平台 secret / 环境变量，配置 `SSO_CREDENTIALS_MASTER_KEY`（活跃）与可选 `SSO_CREDENTIALS_MASTER_KEY_ID`；密钥离线备份并登记保管人；禁止提交到 Git / 日志 / 工单。
2. **升级顺序**：备份 DB → 全量部署新代码（先 `off`）→ 确认所有实例为新版本 → 配置主密钥并切 `compat` → 运行 dry-run → 运行回填 → verify → 切 `enforced` → 观察。
3. **轮换**：新增 KEK 为活跃 key 并把旧 key 移入 `SSO_CREDENTIALS_DECRYPT_KEYS` → 运行 `--rewrap --apply --batch-size=50` → `--verify` 确认全部信封使用新 keyId → 移除旧 key。怀疑密钥泄漏时改为全量重新加密并立即轮换主密钥。
4. **回滚 / 应急**：参照 §5.4；执行 `--decrypt` 或恢复快照前需记录审批原因与时间；恢复后尽快重新加密。
5. **密钥丢失应急**：确认无法找回后，通知管理员在 IdP 侧重新生成 / 分发凭据 → 在管理后台重新录入并保存（产生新加密信封）→ 核对 SSO 登录。

### 6.4 验收标准

- `sso_provider` 所有敏感字段（按最终确认的字段范围）在存储层均为 `enc:v1:` 信封，数据库备份 / 导出不含明文秘密；管理端 API 契约与打码语义不变；`@better-auth/sso` 登录链路透明可用。
- 旧明文行在 `compat` 可读可写、可分批迁移至 0 明文；`enforced` 下写入必加密、缺 key 或明文 fail-closed；回滚 / 轮换 / 解密工具有单测与端到端验证。
- 日志与错误响应不泄漏密钥、明文、密文；启动配置守卫覆盖主密钥与模式；所有质量门通过、独立 Review Gate Pass、文档同步；不 push、不发布。

### 6.5 粗估工作量

- 约 **3–5 人日**（M1 0.5 天、M2 0.5–1 天、M3 0.5 天、M4 0.5–1 天、M5 含测试 / 文档 / 审计 / Review 约 1 天）；预计 2–4 个本地提交（加密内核与存储、配置与启动、迁移 / 轮换脚本、文档与收口），不改表结构，无新依赖。

## 7. 待用户确认点（确认后进入实施）

1. **环境变量命名与格式**：是否采用 `SSO_CREDENTIALS_MASTER_KEY`（base64 32 字节）、`SSO_CREDENTIALS_MASTER_KEY_ID`（活跃 keyId）、`SSO_CREDENTIALS_DECRYPT_KEYS`（旧 keyring）、`SSO_CREDENTIALS_ENCRYPTION_MODE`（`off` / `compat` / `enforced`）；是否要求 keyId 必填或默认 `k1`。
2. **加密字段范围**：建议整列加密 `clientSecret`、`oidcConfig`、`samlConfig`、`additionalConfig`；是否同意整列加密 `oidcConfig` / `samlConfig`（非秘密配置也一并加密），还是仅叶级加密秘密字段（实现更复杂且需覆盖 `passthrough` 未知字段）。
3. **升级默认策略**：确认“未配置主密钥默认 `off`（完全兼容旧部署）、配置主密钥默认 `compat`、迁移完成后显式切 `enforced`”；以及无主密钥时新写入是允许明文并 warn（推荐，保证升级可用）还是直接拒绝（更严格但需先配置密钥）。
4. **迁移窗口与执行人**：回填由谁在何时执行、批次大小、是否启用 PUT 惰性回写；是否接受迁移期间混合状态（旧明文 + 新密文并存）。
5. **回滚时限与破坏性约束**：确认“密文存在时不得直接降级到不支持解密的旧版本”，接受 `--decrypt` 应急回滚的明文风险；迁移前备份与旧 key 保留期限（建议 7–14 天）。
6. **密钥托管与轮换节奏**：环境主密钥的保管 / 离线备份方式、轮换周期；是否现在就为未来 KMS / Vault 预留 KEK 提供者接口（本次只设计接口，不接外部服务）。
7. **严格启动策略**：`enforced` 缺主密钥 / 加密行无密钥时是否始终拒绝启动，以及 `compat` 下加密行无密钥是否只记 error 并在登录 fail-closed（推荐后者保证已启动实例的其他业务可用）。
8. **是否需要密码学细节评审**：例如是否要求引入密钥派生（HKDF）分层、密钥指纹显示、以及是否需要在审计日志记录解密失败计数指标。
