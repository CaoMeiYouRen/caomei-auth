# 阶段 25 归档：安全凭据与 OAuth 边界收口

> 归档日期：2026-12-02；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-25](./roadmap-phases-25.md)，收口记录见 [2026-12-02-phase25-closure](../../design/governance/2026-12-02-phase25-closure.md)。

- **阶段**：阶段 25「安全凭据与 OAuth 边界收口」/ 2026-12-02 经用户选择方案 A 立项 → 2026-12-02 本地收口
- **大条目**：M1 管理端会话凭据收敛（已闭环） / M2 OAuth fragment 存量数据卫生（已闭环） / M3 OAuth 校验与登录语义（已闭环） / M4 依赖安全告警收敛（已闭环） / M5 整改留痕与阶段收口（已闭环）
- **提交清单**：M1 `634ede4`；M2 `83966fa`；M3 `161d791`、`555fed6`、`e31d042`（解析链路统一）；M4.1 `87bc35b`、M4.2 `6a466a2`；M5.1 `6a466a2`、收口提交
- **质量门（本地）**：`lint`（0 error / 29 warning 均为既有）/ `lint:css` / `typecheck` / `test`（253 文件 / 1899 用例）/ `test:coverage`（statements 79.58% / branches 67.54% / functions 72.75% / lines 79.74%）/ `build`（Nitro 68.80 MB）/ `i18n:check` / `ai:check` / `migration:check-imports` / `migration:check-budget` / `lint:duplicate`（3.78%）/ `docs:anchors` / `planning:check`
- **Review Gate**：M1 R1 Reject → R2 Pass；M2–M5 R1 Reject → R2 Pass（RG-B01/B03/W01–W03 关闭），记录见 `artifacts/review-gate/2026-12-02-phase25-*.md`（`artifacts/` 不入库）
- **未覆盖边界**：`pnpm security:alerts` 本地缺 `GH_TOKEN` 未跑（CI 发布门禁覆盖）；`test:visual` 改动后复跑被容器内 better-sqlite3 编译失败阻断（环境问题，改动前同用例通过）；Demo 模式端到端未人工验证；推送与 CI 待执行

---

## 阶段 25：安全凭据与 OAuth 边界收口（2026-12-02 登记）

_目标：管理端不再下发会话 bearer 凭据，OAuth 重定向地址从「拒绝新增」推进到「存量可盘点、可迁移」，补齐回环开关与微博 `emailVerified` 两条边界判定，收敛三条可修复依赖告警，并为阶段外安全整改补可追溯记录。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 管理端会话凭据收敛 | 3/3 | 已闭环 | `634ede4` | R1 Reject → R2 Pass | 3 → 3 |
| M2 OAuth fragment 存量数据卫生 | 3/3 | 已闭环 | `83966fa`、`555fed6`、`e31d042` | R1 Reject → R2 Pass | 3 → 3 |
| M3 OAuth 校验与登录语义 | 3/3 | 已闭环 | `161d791`、`555fed6`、`e31d042` | R1 Reject → R2 Pass | 3 → 3 |
| M4 依赖安全告警收敛 | 2/2 | 已闭环 | `87bc35b`、`6a466a2` | R1 Reject → R2 Pass | 2 → 2 |
| M5 整改留痕与阶段收口 | 3/3 | 已闭环 | `6a466a2`、收口提交 | R1 Reject → R2 Pass | 3 → 3 |

- **执行顺序**：M1 → M2 → M3 → M4 → M5；M2.1 可与 M1 并行，M4 与 M5.1 可与 M2 / M3 并行。
- **不做范围**：Admin 数据表卡片化、i18n 10 语、`lib/auth.ts` 拆分、2FA / captcha 视觉、caomei-ui 高级组件替换（图表 / 二维码；富文本无使用落点，不引入）；不自动删除存量 fragment 回调，不改 OAuth web 回环默认值。

### M1 管理端会话凭据收敛

- **目标**: 管理端日志页与用户会话弹窗不再接收或传递 `sessionToken`，撤销统一走服务端按会话 ID 解析。
- **优先级**: P1。
- **范围**: `server/api/admin/logs/sessions.get.ts`、`server/api/admin/users/[id]/sessions.get.ts`（新增）、`server/api/admin/sessions/[id]/revoke.post.ts`（新增）、`types/admin.ts`、`composables/admin/use-logs-management.ts`、`components/admin/users/user-sessions-dialog.vue`、`components/admin/logs/logs-table.vue`、`docs/api/`。
- **验收标准**: 两个管理端响应 / 入参均不含 `sessionToken`；按会话 ID 撤销成功并写审计；cookie cache 与 secondaryStorage 两种配置下撤销后会话立即失效；全量 `typecheck` / `test` 通过。
- **不做什么**: 不改按用户批量撤销入口；不改 better-auth 会话表结构；不引入新的会话存储。
- **依赖**: 无。
- **交付物**: 两个新 API、前端改造、类型与单测、API 文档。
- **风险与缓解**: better-auth 会话缓存导致「已撤销仍可用」→ 由 M1.3 用集成测试覆盖两条存储路径。

#### M1.1 服务端按会话 ID 撤销接口

- **目标**: 新增管理员按单个会话撤销的服务端入口，前端只传 `session.id`。
- **验收标准**: 管理员校验、参数校验与审计齐全；404 / 401 / 403 / 成功路径有单测；撤销后原 token 失效；不误删调用者自身会话。
- **交付物**: route、单测、API 文档。
- **依赖**: 无。

#### M1.2 移除管理端 token 下发与前端使用

- **目标**: 日志页与用户会话弹窗改为服务端会话列表 + `session.id`，响应体不再带 token。
- **验收标准**: `sessions.get.ts` 与新增会话列表 API 均无 `sessionToken`；`types/admin.ts` 移除该字段；两处前端不再调用 `authClient.admin.listUserSessions` / `revokeUserSession`；相关单测更新并通过。
- **交付物**: 前端、类型、单测。
- **依赖**: M1.1。

#### M1.3 撤销一致性与回归

- **目标**: 证明撤销在 cookie cache 与 secondaryStorage 两种配置下都立即生效。
- **验收标准**: 两条路径均有集成测试；撤销后 `get-session` 返回未登录；日志页与用户会话弹窗回归通过。
- **交付物**: 集成测试、回归记录。
- **依赖**: M1.1、M1.2。

### M2 OAuth fragment 存量数据卫生

- **目标**: 存量含 `#` 的重定向地址可盘点、可在管理端识别、可按手册迁移。
- **优先级**: P2。
- **范围**: `scripts/maintenance/`（新增盘点脚本）、`server/api/admin/oauth/applications` 列表返回、管理端 OAuth 应用列表、i18n 文案、`docs/design/governance/`（迁移手册）。
- **验收标准**: 脚本 `--dry-run` 输出含 fragment 的 client 清单（id / name / uri）；管理端列表出现警示标记；迁移手册含备份、清理、回滚与通知模板。
- **不做什么**: 不自动删除数据；不改新增 / 编辑的拒绝策略；不替所有者执行生产库变更。
- **依赖**: 无。
- **交付物**: 盘点脚本、管理端标记、迁移手册、文案与单测。
- **风险与缓解**: 误判 query 中的 `#` → 只按 URL 解析后的 `hash` 非空判定。

#### M2.1 只读盘点脚本

- **目标**: 用统一脚本列出含 fragment 的 OAuth 重定向地址，支持 dry-run 输出。
- **验收标准**: sqlite 实测通过，mysql / postgres 分支通过类型检查；输出稳定可复算；不写库。
- **交付物**: 脚本、单测 / 运行记录。
- **依赖**: 无。

#### M2.2 管理端 fragment 警示

- **目标**: 管理端 OAuth 应用列表能看出哪些客户端含不可用的 fragment 地址。
- **验收标准**: 列表返回标记字段；页面展示警示与文案；既有筛选 / 分页不受影响；单测通过。
- **交付物**: API 字段、页面改动、i18n、单测。
- **依赖**: M2.1。

#### M2.3 迁移手册与通知模板

- **目标**: 给所有者一份可执行、可回滚的清理手册与客户端通知模板。
- **验收标准**: 手册覆盖盘点、备份、清理、回滚、通知与验证步骤；链接回 M2.1 脚本。
- **交付物**: 迁移手册、通知模板。
- **依赖**: M2.1。

### M3 OAuth 校验与登录语义

- **目标**: 修掉重定向地址校验的两个缺陷，给出回环开关与微博 `emailVerified` 的明确结论。
- **优先级**: P2。
- **范围**: `utils/shared/schemas.ts`、`utils/shared/validate.ts`、`lib/auth.ts`、`utils/shared/env.ts`、`.env.example`、`lib/auth/generic-oauth.ts`、相关测试与部署文档。
- **验收标准**: query 内逗号与空串用例通过；回环开关默认关闭且只放行回环 origin；微博结论有来源与影响评估。
- **不做什么**: 不改回环默认值；不放开非回环 http；不为过门禁放宽断言。
- **依赖**: 无。
- **交付物**: 代码、测试、配置说明、决策记录。
- **风险与缓解**: 拆分语义变化 → 保留数组分支，只改字符串分支并补既有格式用例。

#### M3.1 `redirectUriValueSchema` 缺陷修复

- **目标**: 字符串分支不再切断 query 内逗号，空串被拒绝。
- **验收标准**: `https://a/cb?x=1,2` 通过；空串失败；逗号 / 换行分隔的多地址仍可解析；单测覆盖。
- **交付物**: schema / validate 改动、单测。
- **依赖**: 无。

#### M3.2 OAuth web 回环开发开关

- **目标**: 用 `allowInsecureRedirectUri` 提供显式开发开关，默认关闭。
- **验收标准**: 默认配置下 web + http 回环被拒；开启后仅 `localhost` / `127.0.0.1` 回环 origin 通过，其余 http 被拒；部署文档与 `.env.example` 说明取舍。
- **交付物**: auth 配置、env、测试、文档。
- **依赖**: 无。

#### M3.3 微博 `emailVerified` 语义核验

- **目标**: 查清微博 `users/show` 的邮箱是否带验证标记，并据此修正 `!!userInfo.email`。
- **验收标准**: 决策记录写明来源与结论；代码按结论调整或加注释；同邮箱隐式关联的影响面已评估。
- **交付物**: 决策记录、代码 / 注释。
- **依赖**: 无。

### M4 依赖安全告警收敛

- **目标**: 三条已有修复版本的告警清零，`tar` 豁免到期前有复核结论。
- **优先级**: P1。
- **范围**: `package.json`、`pnpm-lock.yaml`、`.github/security-alert-exemptions.json`。
- **验收标准**: terser ≥5.51.3、fast-xml-parser ≥5.12.1、node-forge ≥1.4.4；`pnpm audit` 不再出现这三条；`build` / `test` 通过；`tar` 豁免更新或删除。
- **不做什么**: 不强升 tar 8；不新增豁免掩盖可修复项。
- **依赖**: 无。
- **交付物**: 依赖提交、复审记录。
- **风险与缓解**: 传递依赖解析不到 → 用精确 override 并跑构建冒烟。

#### M4.1 三条可修复告警升级

- **目标**: 升级 terser / fast-xml-parser / node-forge 到修复版本。
- **验收标准**: 三条告警从 open 列表消失；`build` + 定向测试通过；无新增 high。
- **交付物**: 依赖与锁文件提交、复审记录。
- **依赖**: 无。

#### M4.2 `tar` 豁免到期复核

- **目标**: 在 2026-12-31 到期前确认上游是否支持 tar 8，并更新豁免或升级。
- **验收标准**: 复核记录含上游版本与阻塞原因；豁免状态与实际一致；到期后门禁不会误放行。
- **交付物**: 豁免文件更新、复核记录。
- **依赖**: 无。

### M5 整改留痕与阶段收口

- **目标**: 阶段外安全整改可追溯，阶段 25 结论同步并归档。
- **优先级**: P1。
- **范围**: `docs/design/governance/`（整改记录）、`docs/standards/security.md`、`docs/plan/`、`.session/`。
- **验收标准**: 整改记录覆盖 10 个提交的取证 / 决策 / 门禁 / 遗留；受影响规范与 backlog 同步；归档索引更新；全量门禁通过。
- **不做什么**: 不改写历史提交；不把未验证的结论写成事实。
- **依赖**: M1–M4 结论。
- **交付物**: 整改记录、规范同步、归档与收口记录。
- **风险与缓解**: 逐提交取证耗时 → 按提交分组，只记录可复算事实。

#### M5.1 阶段外安全整改记录

- **目标**: 为 `8addaad`……`0d0a6ba` 的 10 个安全整改提交补取证、决策、门禁与遗留项。
- **验收标准**: 每个提交有改动范围、风险结论与验证方式；遗留项登记 backlog；记录不改写历史提交。
- **交付物**: 整改记录文档。
- **依赖**: 无。

#### M5.2 结论同步

- **目标**: 把会话撤销、OAuth 边界、依赖告警的结论同步到规范与 backlog。
- **验收标准**: `security.md` / API 文档 / backlog 与实现一致；未完成项有明确落点。
- **交付物**: 规范与规划文档更新。
- **依赖**: M1–M4。

#### M5.3 阶段归档与收口

- **目标**: 按 [规划规范](../../standards/planning.md) §8 完成阶段 25 归档、索引与收口记录。
- **验收标准**: 进度表与正文一致；归档块 6 项齐全；`planning:check` 通过；Review Gate 放行。
- **交付物**: 归档分片、索引、收口记录、`.session` 同步。
- **依赖**: M1–M5.2。
