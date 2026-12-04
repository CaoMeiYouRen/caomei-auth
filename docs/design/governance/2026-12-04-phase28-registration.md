# 2026-12-04 阶段 28 范围登记：认证安全与质量收尾

> **状态**：2026-12-04 经用户在候选页选择方案 A「认证安全与质量收尾」立项。
> **阶段编号**：**28**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 11 小条目。

## 1. 目标

- 关闭阶段 27 复审留下的凭据回显问题：SSO 提供商创建 / 更新响应不再返回明文 `clientSecret`、`oidcConfig.clientSecret` 或 `samlConfig.signingKey`。
- 补齐会话安全边界：管理员撤销自身全部会话返回冲突并禁用入口；会话弹窗截断提示可跳转到按用户过滤的日志页；多标签页当前会话识别有回归覆盖。
- 让 DataTable 排序质量可守卫：新增 sortable 列必须有 `cell` 或 `#cell-*` 插槽，避免中性 accessor 静默渲染 `0`；`manualSorting` 上游候选明确裁定口径。
- 核实并修正社交登录 scope 配置：确认 better-auth 单数 `scope` / 历史复数 `scopes` 的实际生效方式，统一配置并补契约。

## 2. 决策记录（2026-12-04）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D132 | SSO 响应脱敏 | 抽 `sanitizeSsoProvider()`，列表 / 详情 / 创建 / 更新四个入口统一打码 `clientSecret`、`oidcConfig.clientSecret`、`samlConfig.signingKey` | 列表 / 详情已打码、写入响应未打码，存在同一 API 组两套口径；不改变实体存储，只改响应 |
| D133 | 撤销自身全部会话 | 服务端返回 `409`，前端在目标为当前用户时禁用「撤销所有会话」并说明原因 | 与单条撤销的 409 口径一致；避免管理员误把自己全部登出 |
| D134 | 截断提示跳转 | 会话弹窗链接带 `userId`，日志页读取 `userId` query 并作为筛选条件 | 截断时用户需要可继续查看的落点；服务端 `userId` 过滤已存在 |
| D135 | DataTable 排序列守卫 | 增加契约：每个 `sortable: true` 列必须提供 `cell` 或同名 `#cell-*` 插槽；`manualSorting` 仍为上游候选 | 中性 accessor 下默认单元格会渲染 `0`；不改 caomei-ui 源码 |
| D136 | 社交登录 scope | 先取证 better-auth 单数 `scope` 与历史复数 `scopes` 的实际行为；确认单数为准后迁移 facebook / twitter 并补契约，否则文档固定现状 | 阶段 27 复审遗留项；任何请求范围变化必须可解释、可回滚 |
| D137 | 本阶段不做 | Admin 数据表移动端卡片化、i18n 10 语、passkey / 硬件密钥、多租户 / SDK、captcha 启用态视觉、`tar` 升级 | 保持 5 大条目 / 11 小条目容量；长周期与外部依赖项留在 backlog |

## 3. 现状取证（2026-12-04）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 阶段 27 | 已收口并推送，CI `9d1fe77` 全绿 | [收口记录](./2026-12-04-phase27-closure.md) |
| 开放 Issue / PR | 仅 #114 讨论帖；无开放 PR | `gh issue list` / `gh pr list` |
| 安全告警 | 19 条 Dependabot 告警全部为 `tar`（18 high / 1 medium），上游无修复版本 | `gh api .../dependabot/alerts` |
| SSO 响应 | 列表 / 详情打码，创建 / 更新返回 `savedProvider` / `updatedProvider` 明文 | `server/api/admin/sso/providers/*` |
| 撤销全部会话 | 未区分目标是否为调用者自身 | `server/api/admin/users/[id]/revoke-sessions.post.ts` |
| 日志页 userId | 服务端支持 `userId` 过滤，页面未读取 query | `server/api/admin/logs/sessions.get.ts`、`composables/admin/use-logs-management.ts` |
| DataTable 守卫 | 三页当前 sortable 列均有 `cell` / 插槽，但无守卫 | `pages/admin/*`、`utils/web/data-table-sort.ts` |
| 社交 scope | `socialProviders.facebook/twitter` 使用历史复数 `scopes`，better-auth `ProviderOptions` 为单数 `scope` | `lib/auth/base-options.ts` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | SSO 凭据响应脱敏 | 3 | 统一 sanitize，四入口打码，补路由级契约 |
| M2 | 会话安全边界 | 3 | 自身全部撤销 409、截断跳转带 userId、多标签页回归 |
| M3 | DataTable 排序质量收口 | 2 | sortable 列守卫、`manualSorting` 候选裁定 |
| M4 | 社交登录 scope 配置契约 | 2 | 单复数取证、配置修正或现状固定 |
| M5 | 阶段收口 | 1 | 全量门禁、CI、文档与归档 |

## 5. 容量基线

- **commits 12–16 / files 25–35 / 行 700–1000**。
- 单小条目 ≤10 文件 / 800 行；纯文档 / 契约条目允许只跑定向测试，收口跑全量。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。

- M1 与 M2 无依赖，可先做 M1 再做 M2；M2.2 依赖日志页 query 读取。
- M3 只改契约 / 文档，不触碰 caomei-ui 源码。
- M4 先取证再决定是否改配置；无法确证时保持现状并记录。
- M5 在全量门禁与 CI 通过后收口。

## 7. 不做什么

- 不新增 SSO 提供商存储字段、不改变提供商登录链路。
- 不改变单条撤销 / 会话存储实现，只补自身全部撤销的冲突语义。
- 不修改 caomei-ui 源码，不实现 `manualSorting` 透传。
- 不新增启用语言、不做 Admin 数据表卡片化、不引入 passkey / 多租户 / SDK。
- 不伪造 captcha 或社交登录的真实凭据；无法验证时以配置契约与文档结论收口。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 脱敏改变创建 / 更新响应被前端依赖 | 前端只读取 `id/providerId/type/enabled` 等非敏感字段；补路由级回读断言 |
| 自身全部撤销 409 破坏既有“退出所有设备”预期 | 仅禁止管理员在用户管理页对自己操作；个人安全页的撤销全部保留 |
| 日志页 userId 过滤影响既有筛选 | query 仅在存在时附加，补既有搜索 / 状态 / 日期回归 |
| sortable 守卫误伤自定义插槽写法 | 守卫只要求 `cell` 或同名插槽二者之一，允许 `#cell-*` 动态列 |
| scope 改动导致请求范围变化 | 先取证再改；无法确证时只补契约与文档，不猜行为 |
| 质量收口条目碎片化 | 每个小条目独立提交，收口统一跑全量门禁 |

## 9. 里程碑与验收

- M1：四个 SSO 端点响应均不含明文 secret / signingKey；路由级测试与 API 文档同步。
- M2：自身全部撤销返回 409 且入口禁用；截断链接落到按用户过滤的日志页；多标签页 / 409 有回归。
- M3：新增 sortable 列缺 cell / 插槽时契约失败；`manualSorting` 口径写入规范 / backlog。
- M4：单复数 scope 取证结论与配置契约落地；请求范围变化有说明或保持现状。
- M5：全量门禁 + CI 全绿 + 归档与收口记录。

## 10. M4 取证记录：社交登录 scope 单复数（2026-12-04）

better-auth 1.7.29 下逐项核对，结论可复算：

| 检查点 | 结论 | 证据 |
| :--- | :--- | :--- |
| 类型定义 | `ProviderOptions.scope?: string[]`，没有 `scopes` 字段 | `node_modules/@better-auth/core/dist/oauth2/oauth-provider.d.mts` |
| Facebook 运行时 | 默认 `email, public_profile`，只追加 `options.scope`；复数被忽略 | `node_modules/@better-auth/core/dist/social-providers/facebook.mjs`（`if (options.scope) _scopes.push(...options.scope)`） |
| Twitter 运行时 | 默认 `users.read, tweet.read, offline.access, users.email`，只追加 `options.scope` | `node_modules/@better-auth/core/dist/social-providers/twitter.mjs` |
| 请求级 scopes | 登录请求体 `scopes` 与 provider 默认值同为追加关系 | `node_modules/better-auth/dist/api/routes/sign-in.mjs` |

结论与处置：

- 历史复数 `scopes` 从未被读取，`FACEBOOK_LEGACY_SCOPES` / `TWITTER_LEGACY_SCOPES` 实际未生效；`TWITTER_LEGACY_SCOPES` 里的 `user.email` 也不是有效 scope。
- M4.2 迁移为单数 `scope`：Facebook 传 `FACEBOOK_SCOPES`，Twitter 依赖上游默认值不再重复声明。
- 请求范围口径：`FACEBOOK_SCOPES` 未配置（默认 `[]`）时与迁移前一致；配置非空时由「从未生效」变为「真实追加」，可能扩大授权范围，删除该环境变量即可回滚。
- 契约见 `tests/unit/server/auth/social-scope-contract.spec.ts`（用真实 provider 生成授权 URL 复算 scope 集合）。
- 登录配置文档同步说明「`FACEBOOK_SCOPES` 是追加而非覆盖」。
