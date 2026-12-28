# SF-06 数据库 TLS 默认校验收紧：默认策略选项与开关契约（2026-12-25）

> **状态**：**2026-12-29 用户指示回滚方案 A 的默认收紧（当前生效口径，见 §7）**：`DATABASE_SSL_REJECT_UNAUTHORIZED` 未显式设置时恢复为 `Boolean(DATABASE_SSL_CA)` —— 提供 `DATABASE_SSL_CA` 默认校验证书链，未提供 CA 默认不校验以兼容自签 / 内部 CA 部署；显式 `true` / `false` 仍优先（仅精确 `'false'` 关闭校验），共享 TLS helper 与启动非阻断提示保留。回滚原因：2026-12-28 方案 A 将未设置默认值改为 `true`，导致既有自签数据库部署连接报 `self-signed certificate in certificate chain` 而不可用（不可接受）。
> **历史状态（2026-12-28）**：用户曾确认采用方案 A（启用 SSL 默认校验 + 显式 opt-out）；相关实现、迁移与验证记录保留于 [2026-12-28 SF-03/SF-06/SF-10 实施记录](./2026-12-28-sf03-sf06-sf10-implementation.md)，默认值以 §7 为准。
> **归属**：[阶段 42 范围登记](./2026-12-25-phase42-registration.md) M2.1；来源 [认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-06、[安全规范 §2](../../standards/security.md#2-数据安全-data-security)、[backlog §3.1](../../plan/backlog.md#31-安全与合规)。
> **复核触发**：用户裁定默认策略后按本文 §5 实施；每次数据库 / 部署配置变更、数据库 TLS 相关告警或计划巡检时重评。

## 1. 现状取证（2026-12-25）

- `utils/shared/env.ts`：
    - `DATABASE_SSL` 为 `true` 时启用 TLS（TCP 仍为 TLS 加密，只是可能不校验证书链）；
    - `DATABASE_SSL_REJECT_UNAUTHORIZED`：**已定义时**只有精确的 `'false'` 才关闭校验，其余任意值（`'true'`、空串、`'False'`、`'0'` 等）都按校验处理；**未定义时**取 `Boolean(DATABASE_SSL_CA)`。
- 结果：`DATABASE_SSL=true` 且未提供 `DATABASE_SSL_CA`、也未显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED` 的部署，默认 `rejectUnauthorized=false`（TLS 连接存在但不校验证书链，可被中间人伪造证书）。
- `.env.example:63`：示例中已写 `DATABASE_SSL_REJECT_UNAUTHORIZED=true`（同时 `DATABASE_SSL=false`），即照抄示例的部署是「显式已设置」；从旧文档自建 env 的部署通常是「未显式设置」，两类部署在方案 A 下的影响不同（见 §4.3）。
- `docs/standards/security.md` §2 当前口径：提供 CA 默认校验；未提供 CA 默认保持不校验以兼容自签数据库，要求尽快补齐 CA 并显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED=true`，禁止长期关闭校验。
- 注：「大量自签 / 云托管数据库部署未配置 CA」目前是假设，尚无部署盘点数据；升级前须按 §4.3 第 1 步盘点（阶段 42 D248）。

## 2. 风险与兼容面

- 风险：未提供 CA 的部署默认不校验证书链，自签 / 中间人场景无告警；合规检查通常要求校验数据库证书。
- 兼容面：若默认直接改校验，未配置 CA 的自签部署升级后会立即连不上数据库；需要显式 opt-out 开关与迁移说明。两类部署（示例已显式 `=true` vs 未显式设置）在方案 A 下结果不同，迁移文档必须分开说明。

## 3. 默认策略选项

| 选项 | 默认行为（`DATABASE_SSL=true`、无 CA、未显式设置开关） | 兼容性 | 安全效果 | 成本 |
| :--- | :--- | :--- | :--- | :--- |
| **A. 默认校验 + 显式 opt-out（推荐，2026-12-28 已采纳）** | `rejectUnauthorized=true`；不校验证书链需显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` | 未显式设置开关的自签部署需补 CA 或显式 opt-out；照抄 `.env.example`（已 `=true`）的部署行为不变 | 默认 fail-closed，符合安全规范 §2 | 低：仅改 env 默认 + 告警 + 测试 / 文档 |
| B. 仅生产默认校验 | `NODE_ENV=production` 时默认 `true`，其他环境维持现状 `false` | 开发 / 测试兼容；生产自签部署同上 | 生产 fail-closed，开发体验不变 | 低：默认值按 `NODE_ENV` 分支（仅服务端判定，客户端构建不引入行为差异） |
| C. 维持现状默认 + 启动告警 / 文档强化 | 仍默认 `false`，启动告警提示未校验 | 完全兼容 | 不改变边界，仅提示 | 最低 |

**推荐：方案 A**（启用 SSL 时默认校验证书链，提供既有 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` 显式 opt-out 与迁移说明），与草案 §3 ①「`DATABASE_SSL` 启用且未提供 CA 时默认不放行不校验证书，提供显式 opt-out 与兼容迁移说明」一致；若担心自签部署升级成本，可选方案 B（仅生产默认校验）作为折中。**2026-12-28 用户已确认采用方案 A。**

## 4. 兼容开关契约（2026-12-28 实施）

### 4.1 环境变量（沿用既有变量，不新增开关名）

- `DATABASE_SSL=true`：启用 TLS；
- `DATABASE_SSL_CA`：PEM 文本（支持 `\n` 字面量，载入前统一转真实换行）；提供时作为自定义受信 CA 传给驱动；未提供 CA 时默认仍校验证书链并记录启动提示；
- `DATABASE_SSL_REJECT_UNAUTHORIZED`：显式 `true` / `false`，优先级最高；语义保持现状（定义且非精确 `'false'` 即校验，fail-closed）。

### 4.2 默认值矩阵

| `DATABASE_SSL` | `DATABASE_SSL_CA` | `DATABASE_SSL_REJECT_UNAUTHORIZED` | 方案 A（2026-12-28 实施） | 方案 B（未采纳） | 改动前 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `false` | 任意 | 任意 | 不启用 TLS | 不启用 TLS | 不启用 TLS |
| `true` | 提供 | 未设置 | `true` | `true` | `true` |
| `true` | 未提供 | 未设置 | `true`（新默认） | 生产 `true` / 非生产 `false` | `false` |
| `true` | 任意 | `false` | `false`（显式 opt-out） | `false`（显式 opt-out） | `false` |
| `true` | 任意 | `true` / 空串 / 其他非 `'false'` | `true` | `true` | `true` |

### 4.3 迁移步骤（方案 A；方案 B 仅作用于生产）

1. **升级前盘点**：检查目标部署的 `DATABASE_SSL`、`DATABASE_SSL_CA`、`DATABASE_SSL_REJECT_UNAUTHORIZED` 实际值，区分「显式已设置 `true` / `false`」与「未设置」两类；确认数据库证书是否公开可信（云托管通常有公开 CA，自签 / 内部 CA 需导出 CA）。
2. **优先补 CA**：自签 / 内部 CA 部署将 PEM 填入 `DATABASE_SSL_CA`（`\n` 字面量或真实换行均可）。
3. **临时 opt-out**：升级前无法补齐 CA 的部署，显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` 并记录豁免原因与补齐计划；升级后启动会告警。
4. **升级后验证**：启动无 TLS 连接失败；若报 `self signed certificate` / `unable to verify the first certificate`，按第 2 / 3 步处理；确认启动日志中无「未校验证书链」告警。
5. **回退**：将 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` 即恢复不校验；或回退代码版本（无数据迁移、无表结构变更）。

### 4.4 实施落点（2026-12-28 已落地）

- `utils/shared/database-tls.ts`：`resolveDatabaseSslRejectUnauthorized`（未设置默认 `true`；已定义仅精确 `'false'` 关闭）、`findDatabaseTlsNotices`（未提供 CA 且校验开启 → error 提示补 CA；显式关闭校验 → warn；均不阻断）、`buildDatabaseSslOptions` / `buildDatabaseSslOptionsFromEnv`（CA `\n` 归一化与驱动 TLS 选项，主应用与维护脚本共用）。
- `utils/shared/env.ts`：`DATABASE_SSL_REJECT_UNAUTHORIZED` 使用上述解析函数（默认 `true`），更新注释。
- `server/plugins/00-config-guard.ts`：启动期调用 `findDatabaseTlsNotices`，`errors` 记 `logger.error`、`warnings` 记 `logger.warn`；**不阻断启动、不进入 `STRICT_RUNTIME_CONFIG` 抛错集合**。
- `server/database/index.ts`、`scripts/maintenance/{prune-login-events,audit-oauth-fragment-redirects}.mjs` 与 `scripts/security/revoke-two-factor-sessions.mjs`：统一改用共享 helper，移除无条件 `rejectUnauthorized: false` / 补齐 SSL 透传；脚本连接与主应用同口径。
- 日志与错误脱敏：不记录 `DATABASE_URL`、`DATABASE_SSL_CA` 内容与凭据，只记录布尔状态与提示。
- 文档：`docs/standards/security.md` §2、`docs/deployment/database.md` / `docs/i18n/en-US/deployment/database.md`、`.env.example` 注释；翻译台账 `docs/i18n/translation.md` 已标注 in sync。

## 5. 测试落点（2026-12-28 实施）

- `tests/unit/server/utils/database-tls-guard.spec.ts`：`resolveDatabaseSslRejectUnauthorized` 矩阵（未设置 / `'false'` / `'False'` / `'0'` / 空串 / `'true'` / 空白 `' false '`）；`findDatabaseTlsNotices` 全分支与日志脱敏（不泄露 CA 内容）；`buildDatabaseSslOptions` / `buildDatabaseSslOptionsFromEnv` CA `\n` 归一化与显式 opt-out；env 动态 import 默认 `true` / 显式 `false`；源码接线断言（`server/database/index.ts` 与三个维护 / 安全脚本均使用共享 helper、无 `rejectUnauthorized: false` 字面量）。
- `tests/unit/server/config-guard-plugin.spec.ts`：`00-config-guard` 接线——无 CA 默认校验记录 error 且 `STRICT_RUNTIME_CONFIG=true` 不抛错；显式关闭校验记录 warn；SSO legacy warn / 非法取值严格模式抛错。
- `tests/unit/scripts/prune-login-events.spec.ts` / `tests/unit/scripts/audit-oauth-fragment-redirects.spec.ts` / `tests/unit/scripts/revoke-two-factor-sessions.spec.ts`：维护与安全脚本 MySQL / PostgreSQL 连接选项与主应用同默认（默认 `rejectUnauthorized: true`、显式 `false`、CA 归一化）。
- 回归：现有数据库连接 / server 测试通过；全量 `pnpm test`、`pnpm build`、`pnpm security:alerts` 与独立 Review Gate（安全改动叠加 `security-guardian`）。

## 6. 用户裁定（2026-12-28 已确认）

1. 默认策略：采用 **方案 A**（启用 SSL 默认校验证书链 + 显式 opt-out）。
2. 启动行为：未提供 CA 且未显式 opt-out 时仅记录启动 error 提示（不阻断，避免历史部署升级即不可用）；显式关闭校验记录非阻断 warn。
3. 开关：沿用 `DATABASE_SSL_REJECT_UNAUTHORIZED` 作为唯一 opt-out（不新增变量名），保持「已定义且非精确 `'false'` 即校验」的 fail-closed 语义。

## 7. 2026-12-29 回滚记录（当前生效口径）

- **触发**：2026-12-29 用户反馈方案 A 默认收紧导致数据库无法连接（既有部署 `DATABASE_SSL=true`、未提供 CA、未显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED`，升级后报 `self-signed certificate in certificate chain`），指示回滚该默认策略。
- **当前默认值**：`resolveDatabaseSslRejectUnauthorized(explicitValue, databaseSslCa)`：
    - `explicitValue === undefined` → `Boolean(databaseSslCa)`（提供 CA 默认校验；未提供 CA 默认不校验）；
    - 已定义 → 仅精确 `'false'` 关闭校验，其余任意值（`'true'`、空串、大小写变体、`'0'` 等）按校验处理（保持 fail-closed 语义）。
- **保留项**：`utils/shared/database-tls.ts` 的共享 TLS helper（主应用与维护 / 安全脚本统一口径，移除无条件 `rejectUnauthorized: false`）；`server/plugins/00-config-guard.ts` 启动期非阻断提示（未提供 CA 且不校验 → 兼容 warn；提供 CA 但显式关闭校验 → warn；校验开启但未提供 CA → error 提示补 CA，均不阻断、不进入严格模式）。
- **影响**：恢复升级前行为，既有自签 / 内部 CA 部署无需改配置即可连接；提供 `DATABASE_SSL_CA` 或显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=true` 的部署仍校验证书链。
- **测试 / 文档同步**：`tests/unit/server/utils/database-tls-guard.spec.ts`、`tests/unit/server/config-guard-plugin.spec.ts`、`tests/unit/scripts/{prune-login-events,audit-oauth-fragment-redirects,revoke-two-factor-sessions}.spec.ts`、`.env.example`、`docs/standards/security.md` §2、`docs/deployment/database.md`、`docs/i18n/en-US/deployment/database.md` 与翻译台账；实施记录与审计状态 / backlog 同步标注。
