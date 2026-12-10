# 阶段 27 归档：认证内核拆分与管理端体验收口

> 归档日期：2026-12-04；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-27](./roadmap-phases-27.md)，收口记录见 [2026-12-04-phase27-closure](../../design/governance/2026-12-04-phase27-closure.md)。

- **阶段**：阶段 27「认证内核拆分与管理端体验收口」/ 2026-12-03 经用户选择方案 A 立项 → 2026-12-04 收口并推送
- **大条目**：M1 认证内核拆分（已闭环）/ M2 管理端会话列表收尾（已闭环）/ M3 体验与文档补位（已闭环）/ M4 DataTable 服务端排序口径（已闭环）
- **提交清单**：M1 `837d47e`、`9346785`、`4e55663`；M2 `4ad962d`、`f509858`、`8254470`、`02a65f9`、`184d60d`；M3 `3278971`、`3a75058`、`6d45487`、`c885ff4`、`962dd00`、`a6deb00`、`588a661`；M4 `a6d9867`、`729b152`、`7269673`、`92d094a`、`73390ab`、`73a48d2`。回填提交 `00bbd40`、`9aa24bf`、`72245fd`、`9d1fe77` 不计容量。
- **质量门**：CI `9d1fe77` 全绿——Test（432 条视觉回归 + `coverage:check`）/ Publish Docker Image / Deploy VitePress / CodeQL / Run TODO to Issue；本地 `typecheck` / `test` / `build` / `i18n:check` / `lint` / `lint:css` / `lint:duplicate` / 文件规模 / Playwright 镜像 / 文档锚点 / planning 机检通过。
- **Review Gate**：M1 R1 Warning → R2 Pass → R4 Pass；M2 R1 Reject → R2 Pass → R4 Pass；M3 R2 Pass → R4 Pass；M4 R1 Warning → R2 Pass → R4 Pass。
- **未覆盖边界**：captcha 启用态与提交中 / 成功 Toast 视觉、SSO 创建 / 更新响应明文密钥、`manualSorting` 上游透传、facebook / twitter 历史 `scopes` 是否生效、多标签页 `useSession` 与 409 竞态。

---

## 阶段 27：认证内核拆分与管理端体验收口（2026-12-03 登记，2026-12-03 追加 M4）

_目标：把 `lib/auth.ts` 拆成可维护的装配模块并保持行为不变，收尾管理端会话列表 4 项遗留，补齐语言别名、SSO API 文档与 2FA 弹窗视觉覆盖。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 认证内核拆分 | 4/4 | 已闭环 | `837d47e`、`9346785`、`4e55663` | R4 Pass | 4 → 3 |
| M2 管理端会话列表收尾 | 4/4 | 已闭环 | `4ad962d`、`f509858`、`8254470`、`02a65f9`、`184d60d` | R1 Reject → R4 Pass | 4 → 5 |
| M3 体验与文档补位 | 3/3 | 已闭环 | `3278971`、`3a75058`、`6d45487`、`c885ff4`、`962dd00`、`a6deb00`、`588a661` | R4 Pass | 3 → 7 |
| M4 DataTable 服务端排序口径 | 2/2 | 已闭环 | `a6d9867`、`729b152`、`7269673`、`92d094a`、`73390ab`、`73a48d2` | R4 Pass | 2 → 6 |

- **执行顺序**：M1 → M2 → M3 → M4；M2.1 与 M2.2 可同批，M2.3 为 M2.1 的响应契约，M3.3 复用阶段 26 的视觉拦截方案，M4 可在 M2 后并行。
- **不做范围**：Admin 数据表移动端卡片化、i18n 10 语、caomei-ui 上游候选（FormItem 必填增强、`manualSorting` 透传，待裁定）、`braces` 升级、多租户 / SDK（见 [阶段 27 登记](../../design/governance/2026-12-03-phase27-registration.md) §7）。

### M1 认证内核拆分

- **目标**: 把 `lib/auth.ts`（599 行）按底座配置、钩子、插件、OAuth/SSO 拆到 `lib/auth/`，主文件只保留装配与导出，运行行为不变。
- **优先级**: P1。
- **范围**: `lib/auth.ts`、新增 `lib/auth/*.ts`、受影响的 auth 契约测试。
- **验收标准**: `lib/auth.ts` ≤ 250 行且只保留实例装配；`typecheck` / `test` / `build` 通过；auth 契约与插件顺序无回归。
- **不做什么**: 不改变 `auth` / `getAuthInstance` 导出签名，不改插件顺序、配置值或运行时行为。
- **依赖**: 无。
- **交付物**: 拆分后的模块、契约测试补充、文件规模记录。
- **风险与缓解**: 配置求值顺序变化 → 每个提交只移动代码不改值，拆分后对比实例配置与全量单测。

#### M1.1 抽离底座配置

- **目标**: 把 appName / baseURL / secret / database / trustedOrigins / advanced / session / emailAndPassword / user / account / socialProviders 移到 `lib/auth/base-options.ts`。
- **验收标准**: 主文件只引用组合后的 options；配置值与顺序不变；定向 auth 单测通过。
- **交付物**: `base-options.ts`、主文件改动。
- **依赖**: 无。

#### M1.2 抽离认证钩子

- **目标**: 把 `hooks.before` 与 `databaseHooks`（注册准入、社交绑定审计、重置密码会话守卫、冷静期）移到 `lib/auth/hooks.ts`。
- **验收标准**: 钩子行为与错误路径单测通过；导入关系无循环。
- **交付物**: `hooks.ts`、主文件改动、必要的单测调整。
- **依赖**: M1.1。

#### M1.3 抽离插件装配与 OAuth/SSO 配置

- **目标**: 把 username / anonymous / magicLink / emailOTP / admin / captcha 等插件与 `oauthProvider`、`jwt`、`sso` 配置移到 `lib/auth/plugins.ts`、`oauth-provider.ts`、`sso.ts`。
- **验收标准**: 插件注册顺序与配置不变；auth 契约测试与 OAuth/SSO 定向测试通过。
- **交付物**: 三个模块、主文件改动。
- **依赖**: M1.2。

#### M1.4 拆分回归与文件规模复核

- **目标**: 确认拆分后行为不变并落文件规模证据。
- **验收标准**: `quality:file-size` 通过（`lib/auth.ts` ≤ 250 行）；全量 `test` / `build` 通过；契约测试覆盖导出与关键插件。
- **交付物**: 回归记录、必要的契约测试。
- **依赖**: M1.3。

### M2 管理端会话列表收尾

- **目标**: 完成阶段 25 遗留的会话列表 4 项，避免「点击后才报错」与两处字段漂移。
- **优先级**: P1。
- **范围**: `components/admin/users/user-sessions-dialog.vue`、`components/admin/logs/logs-table.vue`、`composables/admin/use-logs-management.ts`、`server/api/admin/sessions/[id]/revoke.post.ts`、`server/api/admin/users/[id]/sessions.get.ts`、`server/utils/`（会话视图）、`docs/api/admin.md`、相关单测。
- **验收标准**: 自身会话行撤销按钮禁用；自撤销返回 409；两处会话列表字段来自同一序列化函数；单用户活跃会话超过 50 条时有 `total` / `truncated` 与提示。
- **不做什么**: 不引入分页组件、不改会话存储、不改撤销实现路径。
- **依赖**: 无。
- **交付物**: 前端与服务端改动、序列化函数、单测与 API 文档。
- **风险与缓解**: 多标签页会话 ID 不同步 → 以 `authClient.useSession()` 为准，服务端 409 兜底。

#### M2.1 自身会话行禁用撤销

- **目标**: 会话弹窗识别当前登录会话并禁用对应行按钮，附文案说明。
- **验收标准**: 当前会话行按钮 disabled；其他行不受影响；单测覆盖。
- **交付物**: 组件改动、单测。
- **依赖**: 无。

#### M2.2 自撤销改为 409

- **目标**: 服务端对「撤销自身会话」返回 409，并同步错误文案与文档。
- **验收标准**: 409 单测；前端错误提示正常；API 文档更新。
- **交付物**: route、单测、文档。
- **依赖**: M2.1。

#### M2.3 会话视图共享序列化与截断字段

- **目标**: 抽共享 `toAdminSessionView`，列表返回 `total` 与 `truncated`。
- **验收标准**: 日志页与用户会话弹窗字段一致；`total` / `truncated` 有单测；既有筛选 / 排序不受影响。
- **交付物**: `server/utils/admin-session-view.ts`、两个 route、单测。
- **依赖**: M2.1。

#### M2.4 截断提示与回归

- **目标**: 弹窗在 `truncated` 时给出「仅显示最近 50 条」提示并链接日志页。
- **验收标准**: 提示文案走 i18n；弹窗回归；API 文档写明上限。
- **交付物**: 组件、i18n、文档、单测。
- **依赖**: M2.3。

### M3 体验与文档补位

- **目标**: 补齐语言别名协商、SSO API 文档与 2FA 弹窗视觉覆盖。
- **优先级**: P2。
- **范围**: `utils/shared/locale.ts`、`i18n/config/locale-registry.ts`、`docs/api/admin.md`、`tests/visual/baseline/`、相关单测。
- **验收标准**: `zh-Hant` / `zh-HK` / `zh-MO` 根路径协商落到 zh-TW；SSO providers API 文档覆盖 CRUD 与鉴权；2FA 绑定 / 备份码 / 验证码错误视觉基线通过。
- **不做什么**: 不新增启用语言、不改 captcha provider、不伪造真实 2FA 账号。
- **依赖**: M1 / M2（文档与测试口径）。
- **交付物**: 别名逻辑、文档、视觉基线、单测。
- **风险与缓解**: 视觉拦截数据漂移 → 固定 URI / 备份码，断言关键文案而非整页随机内容。

#### M3.1 根路径语言别名对齐

- **目标**: 根路径探测识别 `zh-Hant` / `zh-HK` / `zh-MO` 并落到 zh-TW。
- **验收标准**: 首访 Accept-Language 用例通过；`matchDetectedLocale` 单测补齐；不影响默认语言。
- **交付物**: 别名逻辑、单测。
- **依赖**: 无。

#### M3.2 SSO providers API 文档补录

- **目标**: 在 API 文档补齐 `/api/admin/sso/providers` 系列 CRUD、鉴权与错误码。
- **验收标准**: 列表 / 详情 / 创建 / 更新 / 删除五类端点有请求 / 响应示例；与实现一致。
- **交付物**: `docs/api/admin.md` 更新。
- **依赖**: 无。

#### M3.3 2FA 弹窗视觉覆盖

- **目标**: 用请求拦截覆盖绑定二维码、备份码、验证码错误三类状态。
- **验收标准**: 浅 / 暗两组基线；关键文案与二维码断言；不依赖真实 2FA 账号。
- **交付物**: 视觉用例、基线、必要的组件断言。
- **依赖**: M1 / M2。

### M4 DataTable 服务端排序口径

- **目标**: 让三个 Admin 列表页在受控排序下只以服务端结果为准，避免当前页被客户端二次排序，并补齐契约测试。
- **优先级**: P2。
- **范围**: `pages/admin/users.vue`、`pages/admin/oauth/applications.vue`、`pages/admin/sso/providers.vue`、对应 composable / 单测、`docs/standards/development.md`、`docs/plan/backlog.md`。
- **验收标准**: 三页排序均受控 `sortField` / `sortOrder` 并在 `@sort` 后重新请求；当前页不被客户端二次排序；`lazy` + `totalRecords` 口径一致；空排序事件保持忽略；契约测试覆盖三页。
- **不做什么**: 不修改 caomei-ui 源码、不新增页面内临时绕过；`manualSorting` 透传仍属上游候选，需用户另行裁定。
- **依赖**: M2（同为 Admin 数据表交互）。
- **交付物**: 页面 / 列配置改动、契约测试、规范与 backlog 同步。
- **风险与缓解**: 关闭客户端排序可能影响列排序函数 → 先取证当前行为，再选择列级中性化或明确接受并记录，不为过测试伪造排序结果。

#### M4.1 三页受控排序取证与修复

- **目标**: 确认三页在受控排序下是否仍按当前页数据二次排序，并给出不依赖上游改动的处理。
- **验收标准**: 每页排序请求参数与响应顺序一致；当前页顺序与服务端一致；`lazy` 分页不回退客户端排序。
- **交付物**: 取证记录、必要的列配置或页面改动。
- **依赖**: 无。

#### M4.2 排序契约测试与文档

- **目标**: 用单测锁定「排序事件 → 请求参数 → 重取」链路，并同步规范 / backlog。
- **验收标准**: 三页各有排序契约断言；空排序被忽略；`docs/standards/development.md` 口径与实现一致；backlog 标记已上收。
- **交付物**: 单测、文档、backlog 更新。
- **依赖**: M4.1。
