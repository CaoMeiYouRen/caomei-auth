# SF-10 指纹信息暴露评估：/api 版本号与匿名 includeDisabled（2026-12-26）

> **状态**：阶段 42 M3.1 **只读评估**；本文件不改任何 API 响应、配置或默认行为，默认策略与最小化实施待用户确认。
> **归属**：[阶段 42 范围登记](./2026-12-25-phase42-registration.md) M3.1（D250）；来源 [认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-10、[backlog §3.1](../../plan/backlog.md#31-安全与合规)。
> **复核触发**：对外暴露面审计 / 安全巡检时重评；若未来修改 `/api` 或 `/api/social/providers` 响应，必须同步本评估的兼容清单。

## 1. 现状取证（2026-12-26）

### 1.1 `GET /api`

- 实现：`server/api/index.ts` 每次请求用 `fs.readJSON('./package.json')` 读取版本号并返回：
  `{ statusCode: 200, statusMessage: 'OK', message: 'Hello, Caomei Auth!', data: { version } }`；读文件失败时记录 `logger.error` 并回落 `version: 'unknown'`（仍返回 200）。
- 暴露面：响应含精确发布版本号（`package.json.version`），无鉴权、无缓存头。可用于版本指纹（匹配已知依赖 / 漏洞窗口）。
- 仓库内消费者：未发现页面 / 组件 / composable / 脚本读取该接口的 `data.version`；现有证据仅说明它可能被外部监控 / 部署探测脚本使用（属假设，无部署盘点数据）。

### 1.2 `GET /api/social/providers`

- 实现：`server/api/social/providers.get.ts` 返回 `allProviders`（内置列表：github / google / microsoft / apple / twitter / facebook / discord / 微信 / QQ / 抖音 / 微博 / anonymous），按各 `*_CLIENT_ID` 是否存在派生 `enabled`，并做当前请求语言本地化。
- 默认行为（无 query）：只返回 `enabled=true` 的渠道。
- `?includeDisabled=true`：`socialProvidersQuerySchema` 仅在字符串精确等于 `'true'` 时置真（`'1'` / 缺省均为 false），返回**全部**渠道，包括未启用的 `enabled=false` 条目与 `label` / `tooltip` / `color` 等展示元数据。
- 暴露面：匿名可请求（登录页匿名调用默认列表；`public-paths.ts` 未列入该端点，`2-auth.ts` 对普通 `/api/*` 没有默认拒绝，handler 也未校验会话）。`includeDisabled=true` 可远程枚举「哪些社交渠道配置了 client id」，暴露部署配置存在性；不返回 secret，但可用于资产 / 集成指纹。响应外层形态为 `{ status: 200, success: true, providers }`，名称 / 标签按请求语言本地化。
- `anonymous` 渠道的 `enabled` 由 `ANONYMOUS_LOGIN_ENABLED` 派生（非 `*_CLIENT_ID`）。
- 仓库内消费者：
  - `composables/use-login-flow.ts`：匿名调用 `/api/social/providers`（默认只取启用项），不需要 `includeDisabled`。
  - `composables/use-profile-flow.ts:23`：登录后的个人中心调用 `/api/social/providers?includeDisabled=true`（用于展示 / 绑定 / 解绑渠道，含未启用项）。
  - 测试：`tests/unit/server/api/social/providers.get.spec.ts`（默认 vs `includeDisabled=true` 两用例）、`tests/unit/utils/shared/api-schemas.spec.ts`（`'true'` / 缺省 / `'1'` 解析）、`tests/unit/composables/use-profile-flow.spec.ts`、`use-login-flow.spec.ts`；`/api` 响应由 `tests/unit/server/api/index.spec.ts` 精确断言（含 `data.version` 与失败回落 `unknown`），实施最小化时需同步更新。

### 1.3 文档与外部集成

- 文档站（`docs/`）未记录 `/api` 版本号或 `includeDisabled` 作为公开集成契约（仅内部使用与阶段记录提及）。
- 无缓存策略 / 响应头专门说明；未发现外部 webhook 或第三方依赖该字段的仓库内证据。

## 2. 风险评估

| 项 | 暴露内容 | 严重度判断 | 说明 |
| :--- | :--- | :--- | :--- |
| `/api` 版本号 | 精确版本字符串 | 低（suggest） | 版本指纹降低攻击者探测成本；不直接泄露 secret / 配置；需结合已知漏洞窗口利用 |
| 匿名 `includeDisabled=true` | 未启用渠道清单与展示元数据 | 低（suggest） | 暴露「是否配置某社交登录」的部署事实；不返回 client id / secret；可用于钓鱼页仿冒或集成画像 |

## 3. 最小化方案选项（仅评估，未实施）

### 3.1 `/api` 版本号

| 方案 | 行为 | 兼容性 | 成本 |
| :--- | :--- | :--- | :--- |
| **A. 新增 `API_EXPOSE_VERSION`，推荐默认关闭** | 未配置 / `false` 时 `data.version` 不返回（保留 `statusCode` / `message` 基础字段或返回 `{ status: 'ok' }`，具体响应形态实施前确认）；显式 `API_EXPOSE_VERSION=true` 恢复当前响应 | 依赖 `data.version` 的外部探测脚本需显式开启 | 低：1 个 env + 分支 + 测试 + 文档 |
| B. 保持现状默认 + `API_EXPOSE_VERSION=false` opt-out | 未配置时仍返回版本，需要隐藏的部署显式关闭 | 完全兼容 | 低 |
| C. 保持现状 + 仅文档说明 | 不改响应，文档标注指纹风险 | 完全兼容 | 最低 |

> 推荐 A（默认不暴露精确版本，开关恢复），但**默认值变更须用户确认**（与 SF-03 / SF-06 同类）。

### 3.2 `includeDisabled` 枚举限制

| 方案 | 行为 | 兼容性 | 成本 |
| :--- | :--- | :--- | :--- |
| **A. 匿名请求仅返回启用项，已登录会话保留 `includeDisabled`** | 未带有效会话时忽略 `includeDisabled=true`（或 403 `FORBIDDEN`）；个人中心为已登录页面，保持现有能力 | 匿名外部调用不再列出未启用项；注意 `/profile` 页面有认证中间件保护，但 `/api/social/providers` 服务端当前无同等门禁，实施时必须在 handler 内显式校验会话（`getUserSession`） | 中低：会话解析 + 2 条路径测试 + 文档 |
| B. 配置开关 `SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED`（推荐默认 `false`） | 默认限制匿名枚举，显式 `true` 可恢复旧行为 | 兼容开关清晰；默认变更需用户确认 | 低中 |
| C. 精简响应字段 | 保留当前可枚举但去掉 `tooltip` / `label` 等描述元数据 | 仅减少信息量；个人中心展示可能依赖这些字段 | 中（需改 UI 回退） |

> 推荐 **A/B 组合**：默认限制匿名 `includeDisabled`（显式开关兼容），已登录个人中心不受影响；**默认值变更同样须用户确认**，不擅自改变当前匿名可枚举行为。

## 4. 实施前置清单（待用户裁定后另立条目）

1. 用户确认两个默认策略：`/api` 版本号默认隐藏（A）与匿名 `includeDisabled` 默认限制（A/B）。
2. 明确 `/api` 隐藏时的响应形态（省略 `data.version` / 返回 `version: 'redacted'`）与兼容说明。
3. 鉴权接线：`/api/social/providers` handler 内显式校验会话（不能依赖页面路由保护），并确定匿名带 `includeDisabled=true` 时是忽略参数还是返回 403（待用户裁定）；`useProfileFlow` 仅在已登录页面调用，匿名用例断言不泄漏未启用渠道。
4. 配置解析与测试：新增 env 项（写入 `.env.example`、安全规范 /部署文档）、默认 / 显式 / 非法值单测、接口测试覆盖匿名 / 已登录 / 开关组合。
5. 文档：`docs/standards/security.md`、API 说明与迁移说明；`backlog.md` SF-10 按实施结果复核关闭。

## 5. 本项结论

- SF-10 两个暴露点均属低风险指纹信息，不含凭据；当前默认响应不改，避免破坏既有外部探测与个人中心绑定能力。
- 最小化实施建议（该两项默认策略）已列为待用户确认项；本阶段只登记评估结论，不纳入默认实施。
