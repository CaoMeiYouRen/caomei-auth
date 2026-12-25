# SF-06 数据库 TLS 默认校验收紧：默认策略选项与开关契约（2026-12-25）

> **状态**：阶段 42 M2.1 交付（默认策略选项与开关契约 + 迁移 / 测试草案）。**默认策略待用户书面裁定**；本文件不修改任何运行代码，`utils/shared/env.ts` 的当前默认（未提供 CA 时 `rejectUnauthorized=false`）**未配置时行为不变**。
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
| **A. 默认校验 + 显式 opt-out（推荐）** | `rejectUnauthorized=true`；不校验证书链需显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` | 未显式设置开关的自签部署需补 CA 或显式 opt-out；照抄 `.env.example`（已 `=true`）的部署行为不变 | 默认 fail-closed，符合安全规范 §2 | 低：仅改 env 默认 + 告警 + 测试 / 文档 |
| B. 仅生产默认校验 | `NODE_ENV=production` 时默认 `true`，其他环境维持现状 `false` | 开发 / 测试兼容；生产自签部署同上 | 生产 fail-closed，开发体验不变 | 低：默认值按 `NODE_ENV` 分支（仅服务端判定，客户端构建不引入行为差异） |
| C. 维持现状默认 + 启动告警 / 文档强化 | 仍默认 `false`，启动告警提示未校验 | 完全兼容 | 不改变边界，仅提示 | 最低 |

**推荐：方案 A**（启用 SSL 时默认校验证书链，提供既有 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` 显式 opt-out 与迁移说明），与草案 §3 ①「`DATABASE_SSL` 启用且未提供 CA 时默认不放行不校验证书，提供显式 opt-out 与兼容迁移说明」一致；若担心自签部署升级成本，可选方案 B（仅生产默认校验）作为折中。**最终默认策略待用户确认。**

## 4. 兼容开关契约（实施时按此落地）

### 4.1 环境变量（沿用既有变量，不新增开关名）

- `DATABASE_SSL=true`：启用 TLS；
- `DATABASE_SSL_CA`：PEM 文本（支持 `\n` 字面量，载入前统一转真实换行）；提供后默认校验；
- `DATABASE_SSL_REJECT_UNAUTHORIZED`：显式 `true` / `false`，优先级最高；语义保持现状（定义且非精确 `'false'` 即校验，fail-closed）。

### 4.2 默认值矩阵

| `DATABASE_SSL` | `DATABASE_SSL_CA` | `DATABASE_SSL_REJECT_UNAUTHORIZED` | 方案 A（目标） | 方案 B（目标，仅生产） | 现状 |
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

### 4.4 源码 / 配置同步点（实施时）

- `utils/shared/env.ts`：未显式设置时的默认改为 `true`（方案 A；方案 B 按服务端 `NODE_ENV` 分支）；更新注释。
- `server/utils/runtime-config-guard.ts`：新增 `findDatabaseTlsViolations(...)` 并在 `collectStartupConfigViolations` 合并；启动告警记录**全局范围**（与 SSO 前提检查一致，不受 `NODE_ENV` 限制）：未提供 CA 且未显式 opt-out 时记 error 提示补 CA；未提供 CA 但显式 `=false` 时记 warn 提示这是显式 opt-out（不再建议「补 CA」）；已提供 CA 但显式 `=false` 时记 warn 提示显式关闭校验。**告警不阻断启动**；是否纳入 `STRICT_RUNTIME_CONFIG=true` 阻断留待用户裁定（§6 Q2）。
- 日志与错误脱敏：不记录 `DATABASE_URL`、`DATABASE_SSL_CA` 内容与凭据，只记录布尔状态与提示。
- 文档：`docs/standards/security.md` §2、`docs/deployment/database.md` 及英文镜像 `docs/i18n/en-US/deployment/database.md`（同步翻译台账/页面映射要求）、`.env.example` 注释。

## 5. 测试计划（待裁定后执行）

- `tests/unit/server/utils/database-tls-guard.spec.ts`（新增）：
    - 默认值解析：按最终成交方案（A 或 B）覆盖 §4.2 全部组合；未定义 / 空串 / `'false'` / `'False'` / `'0'` / `'true'` 的精确语义；`DATABASE_SSL_CA` 含 `\n` 字面量归一化。
    - `findDatabaseTlsViolations`：无 CA 且未显式设置 → error 项；无 CA 且显式 `=false` → warn 项（不含「补 CA」提示）；有 CA 且显式 `=false` → warn 项；有 CA 且默认 → 零违规；`DATABASE_SSL=false` → 零违规。
    - 启动接线：`collectStartupConfigViolations` 合并结果；`00-config-guard.ts` 告警模式只记日志、`STRICT_RUNTIME_CONFIG=true` 且按裁定阻断时抛错；断言日志不包含 CA 文本 / 数据库连接串。
    - TLS 选项透传：`server/database/index.ts` 构造数据源时 `ssl.rejectUnauthorized` 与解析结果一致（mock 数据源工厂）。
- 回归：现有数据库连接与 server 测试通过；`pnpm build` 通过。
- 质量门：`pnpm typecheck`、`pnpm lint`、相关单测、`pnpm build`、`pnpm security:alerts`（不新增 high）、独立 Review Gate（安全改动叠加 `security-guardian`）。

## 6. 待用户确认（阻塞实施）

1. 默认策略选 **A（启用 SSL 默认校验 + 显式 opt-out，推荐）**、B（仅生产默认校验）还是 C（维持现状 + 告警）？
2. 若选 A / B：未提供 CA 且未显式 opt-out 时，是否仅启动告警（推荐，避免升级即不可用），还是在 `STRICT_RUNTIME_CONFIG=true` 时拒绝启动？
3. 是否接受沿用 `DATABASE_SSL_REJECT_UNAUTHORIZED` 作为唯一 opt-out 开关（不新增变量名），并保持「定义且非精确 `'false'` 即校验」的现状语义？
