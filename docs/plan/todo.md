# 项目待办 (Todo List)

本文档只承载已获授权启动的当前阶段的进度表与大 / 小条目；准入、粒度、进度表与归档规则见 [规划规范](../standards/planning.md)。已收口阶段的索引见 [阶段归档索引](./todo-archive.md)（阶段 1–9 的权威记录见 [规划规范](../standards/planning.md) §4，摘要见 [已完成工作归档](../archive/completed-work.md)），未完成候选统一见 [backlog.md](./backlog.md)。

## 当前状态

**阶段 28「认证安全与质量收尾」进行中（M1–M4 已闭环，待 M5 收口）。** 阶段 27 已于 2026-12-04 收口并推送，归档见 [todo-archive-phases-27](./archive/todo-archive-phases-27.md)、收口记录见 [2026-12-04-phase27-closure](../design/governance/2026-12-04-phase27-closure.md)。

未授权方向见 [roadmap.md](./roadmap.md)「后续方向」；候选与阶段顺序见 [backlog.md](./backlog.md)。
## 阶段 28：认证安全与质量收尾（2026-12-04 登记）

_目标：关闭阶段 27 复审留下的 SSO 凭据回显、会话安全边界、DataTable 排序列守卫与社交 scope 配置缺口，并在全量门禁通过后收口。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 SSO 凭据响应脱敏 | 3/3 | 已闭环 | c14923d / 3160d6c / 09c590a / c82d79d | R2 Pass | 3 → 3 |
| M2 会话安全边界 | 3/3 | 已闭环 | 1376151 / 44d46bf / 4e613a6 / c82d79d | R2 Pass | 3 → 3 |
| M3 DataTable 排序质量收口 | 2/2 | 已闭环 | b0040d5 / 0ea48c4 | R2 Pass | 2 → 2 |
| M4 社交登录 scope 配置契约 | 2/2 | 已闭环 | e0b02bb / 2b2331f / c82d79d | R2 Pass | 2 → 2 |
| M5 阶段收口 | 0/1 | 未开始 | — | — | 1 → — |

- **执行顺序**：M1 → M2 → M3 → M4 → M5；M1 与 M2 无依赖，M3 只改契约 / 文档，M4 先取证再决定是否改配置。
- **不做范围**：Admin 数据表移动端卡片化、i18n 10 语、passkey / 硬件密钥、多租户 / SDK、captcha 启用态视觉、`tar` 升级（见 [阶段 28 登记](../design/governance/2026-12-04-phase28-registration.md) §7）。

### M1 SSO 凭据响应脱敏

- **目标**: 列表 / 详情 / 创建 / 更新四个 SSO 提供商端点统一打码敏感字段，消除同一 API 组两套口径。
- **优先级**: P1。
- **范围**: `server/api/admin/sso/providers/*`、新增 `server/utils/sso-provider-view.ts`、路由级单测、`docs/api/admin.md`。
- **验收标准**: 四个端点响应均不含明文 `clientSecret` / `oidcConfig.clientSecret` / `samlConfig.signingKey`；列表 / 详情 / 创建 / 更新测试覆盖；文档与实现一致。
- **不做什么**: 不改变实体存储、不改变提供商登录链路、不改前端字段消费。
- **依赖**: 无。
- **交付物**: 统一 sanitize 函数、四个路由接入、单测、API 文档。
- **风险与缓解**: 创建 / 更新响应被前端依赖 → 保留 `id/providerId/type/enabled` 等非敏感字段，并补接口级回读断言。

#### M1.1 抽统一 sanitize 并接入列表 / 详情

- **目标**: 新增 `sanitizeSsoProvider()`，列表与详情复用；保持对 `oidcConfig` / `samlConfig` 的 JSON 字符串解析容错。
- **验收标准**: 列表 / 详情原响应字段不变，仅敏感值变为 `***`；既有接口测试通过。
- **交付物**: `server/utils/sso-provider-view.ts`、两个路由改动。
- **依赖**: 无。

#### M1.2 创建 / 更新响应脱敏与文档同步

- **目标**: 创建 / 更新响应接入同一 sanitize，并更新 API 文档的响应示例与说明。
- **验收标准**: 两个写接口不再返回明文 secret / signingKey；文档写明四入口统一脱敏。
- **交付物**: 两个路由改动、`docs/api/admin.md`。
- **依赖**: M1.1。

#### M1.3 SSO 脱敏路由级契约

- **目标**: 用路由级单测锁定四个端点的打码行为，防止后续只改一处。
- **验收标准**: 四个端点各有断言；明文 secret / signingKey 不出现在响应 JSON；列表 / 详情保留 `user` 关系。
- **交付物**: 路由级测试或契约测试。
- **依赖**: M1.2。

### M2 会话安全边界

- **目标**: 撤销自身全部会话返回冲突，截断提示可落到按用户过滤的日志页，并补多标签页当前会话识别回归。
- **优先级**: P1。
- **范围**: `server/api/admin/users/[id]/revoke-sessions.post.ts`、`components/admin/users/user-sessions-dialog.vue`、`pages/admin/logs.vue`、`composables/admin/use-logs-management.ts`、相关单测。
- **验收标准**: 自身全部撤销返回 409 且前端入口禁用；截断链接带 `userId` 且日志页按用户过滤；多标签页 / 409 有回归覆盖。
- **不做什么**: 不改会话存储、不改单条撤销实现路径、不改变个人安全页的撤销全部语义。
- **依赖**: 无。
- **交付物**: 路由、弹窗、日志页 / composable、单测与文档。
- **风险与缓解**: 误伤管理员自注销需求 → 仅禁用用户管理页对自身的操作，个人安全页保持原行为。

#### M2.1 撤销自身全部会话返回 409

- **目标**: 服务端识别目标用户为调用者自身时返回 409，并在用户会话弹窗禁用「撤销所有会话」。
- **验收标准**: 409 单测；弹窗在当前用户时禁用按钮并展示说明；其他用户不受影响。
- **交付物**: revoke-sessions 路由、弹窗、单测、i18n。
- **依赖**: 无。

#### M2.2 截断提示跳转带 userId 并支持日志页过滤

- **目标**: 会话弹窗截断链接携带当前用户 ID；日志页读取 `userId` query 并作为筛选条件。
- **验收标准**: 链接落到日志页后仅显示该用户会话；无 query 时行为不变；既有搜索 / 状态 / 日期筛选回归。
- **交付物**: 弹窗链接、日志页 / composable、单测。
- **依赖**: 无。

#### M2.3 多标签页当前会话识别回归

- **目标**: 覆盖 `authClient.useSession()` 当前会话 ID 与服务端 409 的一致性，避免多标签页下仅靠前端禁用。
- **验收标准**: 当前会话行禁用 + 服务端 409 双保险有测试；会话 ID 不同步时服务端仍拒绝。
- **交付物**: 组件 / 路由测试。
- **依赖**: M2.1。

### M3 DataTable 排序质量收口

- **目标**: 让新增 sortable 列遗漏 `cell` / 插槽时能被契约拦截，并明确 `manualSorting` 上游候选口径。
- **优先级**: P2。
- **范围**: `utils/web/data-table-sort.ts`、`tests/unit/pages/admin/`、`docs/standards/development.md`、`docs/plan/backlog.md`。
- **验收标准**: 契约检查每个 `sortable: true` 列都有 `cell` 或同名 `#cell-*` 插槽；`manualSorting` 口径写入规范与 backlog。
- **不做什么**: 不修改 caomei-ui 源码、不实现 `manualSorting` 透传、不引入页面内临时绕过。
- **依赖**: 无。
- **交付物**: 守卫契约、规范与 backlog 更新。
- **风险与缓解**: 自定义动态列被误伤 → 守卫接受 `cell` 或同名插槽任一形态。

#### M3.1 sortable 列 cell / 插槽守卫

- **目标**: 增加静态契约，防止新增 sortable 列在受控 accessor 下静默显示 `0`。
- **验收标准**: 三页现有列通过；人为移除某列 `cell` / 插槽时契约失败。
- **交付物**: 契约测试或质量脚本。
- **依赖**: 无。

#### M3.2 manualSorting 候选裁定与口径同步

- **目标**: 记录 `manualSorting` 上游候选的现状、影响与裁定结论，不实现上游改动。
- **验收标准**: 开发规范与 backlog 口径一致；后续新增排序页有明确指引。
- **交付物**: 规范 / backlog 更新。
- **依赖**: 无。

### M4 社交登录 scope 配置契约

- **目标**: 确证 better-auth 单数 `scope` 与历史复数 `scopes` 的实际生效方式，统一配置或固定现状并补契约。
- **优先级**: P1。
- **范围**: `lib/auth/base-options.ts`、`tests/unit/server/auth/*`、必要时 `docs/standards/development.md`。
- **验收标准**: 取证结论可复算；若改配置，facebook / twitter 请求范围有说明并补契约；若不改，文档明确历史字段行为。
- **不做什么**: 不伪造真实 OAuth 凭据、不发起真实第三方授权请求、不改变默认 scope 集合。
- **依赖**: 无。
- **交付物**: 取证记录、配置 / 契约、文档。
- **风险与缓解**: scope 行为变化影响登录 → 先取证，无法确证时只补契约与文档。

#### M4.1 better-auth scope 单复数取证

- **目标**: 从 better-auth 类型 / 源码 / 实际配置读取确认 `scope` 与 `scopes` 的生效路径。
- **验收标准**: 给出可复算结论（源码位置或最小实例验证），区分“被忽略”与“被读取”。
- **交付物**: 取证记录与测试。
- **依赖**: 无。

#### M4.2 scope 配置修正或现状固定

- **目标**: 按取证结论迁移 facebook / twitter 配置，或明确保留历史字段并写清原因。
- **验收标准**: 配置与契约测试一致；默认 scope 集合不变；变更说明可回滚。
- **交付物**: 配置 / 测试 / 文档。
- **依赖**: M4.1。

### M5 阶段收口

- **目标**: 完成全量门禁、CI、文档与归档，确保阶段 28 的收口证据可追溯。
- **优先级**: P1。
- **范围**: `docs/plan/`、`docs/design/governance/`、`.session/`。
- **验收标准**: 全量 `typecheck` / `test` / `build` / `test:visual` / `i18n:check` / `planning:check` 通过；CI 全绿；归档块 6 项齐全。
- **不做什么**: 不改写历史提交、不为过门禁放宽断言。
- **依赖**: M1–M4。
- **交付物**: 归档分片、收口记录、索引与 session 同步。
- **风险与缓解**: 进度表 / 归档块 / 收口记录不一致 → 收口前用 planning:check 与 Review Gate 双查。

#### M5.1 全量门禁、CI 与阶段归档

- **目标**: 跑齐质量门与 CI，完成阶段 28 归档。
- **验收标准**: 门禁全绿；归档索引、roadmap 与收口记录一致。
- **交付物**: 归档与收口记录。
- **依赖**: M1–M4。
