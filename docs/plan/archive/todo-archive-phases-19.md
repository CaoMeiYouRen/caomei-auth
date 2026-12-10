# 阶段 19 归档：OAuth 客户端 PKCE 可配置化

> 归档日期：2026-11-28；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-19](./roadmap-phases-19.md)，收口记录见 [2026-11-28-phase19-closure](../../design/governance/2026-11-28-phase19-closure.md)。

- **阶段**：阶段 19「OAuth 客户端 PKCE 可配置化」/ 2026-11-28 登记并开工 → 2026-11-28 收口
- **大条目**：M1 契约与端点（已闭环） / M2 管理端表单（已闭环） / M3 文档与口径（已闭环） / M4 阶段收口（已闭环）
- **提交清单**：M1 `618bb7e`；M2 `4e84fee`、`30fdb7c`；M3 `1d07cc3`；M4 收口提交
- **质量门**：`lint`（0 error / 27 既有 warning）/ `lint:css` / `typecheck` / `test:coverage`（224 文件 / 1636 用例，Statements 79.03% / Branch 66.29% / Functions 72.78% / Lines 79.23%）/ `coverage:check` / `docs:anchors`（169 文件）/ `planning:check` / `ai:check` / `quality:file-size` / `lint:duplicate`（3.69%）/ `migration:check-imports` / `build` / `docs:build` / `test:visual`（389 用例）全绿
- **Review Gate**：M1.1 / M1.2 / M1.3 / M1.4 R1 Pass；M2.1 / M2.2 / M2.3 R1 Pass；M3.1 / M3.2 R1 Pass；M4.1 R1 Pass（本地自审，证据为提交 diff 与门禁输出）
- **未覆盖边界**：未做真实 OAuth 客户端端到端联调（PKCE 校验由 better-auth 负责，仅在单测层面断言端点契约）；存量客户端的 `requirePKCE=false` 保持原值，未评估逐个迁移；管理端只暴露创建 / 编辑对话框，列表不展示 PKCE 状态；localePath 收敛与 `braces` 升级仍延后

---

## 阶段 19：OAuth 客户端 PKCE 可配置化（2026-11-28 登记，2026-11-28 收口）

_目标：把 `requirePKCE` 从硬编码改为可配置，新建机密客户端默认开启，并让视图 / 文档与实现一致。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 契约与端点 | 4/4 | 已闭环 | `618bb7e` | R1 Pass（M1.1–M1.4） | 4 → 1 commit |
| M2 管理端表单 | 3/3 | 已闭环 | `4e84fee`、`30fdb7c` | R1 Pass（M2.1–M2.3） | 3 → 2 commits |
| M3 文档与口径 | 2/2 | 已闭环 | `1d07cc3` | R1 Pass（M3.1 / M3.2） | 2 → 1 commit |
| M4 阶段收口 | 1/1 | 已闭环 | 收口提交 | R1 Pass（M4.1） | 1 → 1 commit |

- **执行顺序**：M1 → M2 → M3 → M4。
- **不做范围**：不改 PKCE 校验逻辑、不回填存量客户端、不新增列表列 / 批量开关，不做 localePath 收敛与依赖升级（详见 [登记记录 §7](../../design/governance/2026-11-28-phase19-registration.md#7-不做什么)）。

### M1 契约与端点

- **目标**: `require_pkce` 从入参到落库、到视图全链路可用，新建默认 `true`。
- **优先级**: P2（安全配置能力缺失）。
- **范围**: `utils/shared/schemas.ts`、`server/api/admin/oauth/applications/index.post.ts`、`[id].put.ts`、`server/utils/oauth-client-view.ts`、`types/admin.ts`、相关单测。
- **验收标准**: 不传时新建为 `true`；显式传 `false` 时落库 `false`；PUT 只改显式传入值；视图返回 `requirePkce`；存量客户端不变。
- **不做什么**: 不改 PKCE 校验、不改客户端认证流程。
- **依赖**: 无。
- **交付物**: Schema、端点、视图、类型、单测。
- **风险与缓解**: 默认值变化影响新接入方 → 创建对话框给出说明与开关；文档标注默认值变化。

#### M1.1 Schema 增加 require_pkce

- **目标**: 创建 / 更新 Schema 接受 `require_pkce` 布尔值。
- **验收标准**: `oauthApplicationSchema` / `oauthApplicationUpdateSchema` 均接受该字段；未传时为 `undefined`。
- **交付物**: Schema 改动、类型导出、单测。
- **依赖**: 无。

#### M1.2 创建端点默认 true

- **目标**: 删除硬编码 `requirePKCE = false`，未传时按 `true` 落库。
- **验收标准**: 未传 → `true`；传 `false` → `false`；响应体含最终值。
- **交付物**: 端点改动、单测。
- **依赖**: M1.1。

#### M1.3 更新端点透传

- **目标**: `PUT` 只在显式传值时更新 `requirePKCE`。
- **验收标准**: 传 `true` / `false` 生效；不传时保持原值（含存量 `false`）。
- **交付物**: `applyOAuthClientInput` 与端点改动、单测。
- **依赖**: M1.1。

#### M1.4 视图字段与契约测试

- **目标**: 管理端视图返回 `requirePkce`，并有契约断言。
- **验收标准**: `toAdminOAuthClientView` 返回布尔值；`types/admin.ts` 类型同步；契约测试通过。
- **交付物**: 视图、类型、测试。
- **依赖**: M1.2。

### M2 管理端表单

- **目标**: 创建 / 编辑对话框可设置 PKCE。
- **优先级**: P2。
- **范围**: `components/admin/oauth/create-application-dialog.vue`、`i18n/locales/*/admin-oauth.json`、视觉基线。
- **验收标准**: 对话框出现 PKCE 复选框与说明；创建默认勾选；编辑回显现有值；提交体包含该字段；5 语言键齐全。
- **不做什么**: 不新增列表列、不做批量操作。
- **依赖**: M1。
- **交付物**: 表单改动、i18n、基线重采。

#### M2.1 i18n 键（5 语言）

- **目标**: 标签与说明进语言包。
- **验收标准**: 5 语言同键；`i18n:check` 通过。
- **交付物**: `admin-oauth.json` × 5。
- **依赖**: 无。

#### M2.2 对话框复选框

- **目标**: 表单模型、回显、提交体都带上 `require_pkce`。
- **验收标准**: 创建默认 `true`；编辑回显；提交体包含字段。
- **交付物**: 对话框改动。
- **依赖**: M2.1、M1.4。

#### M2.3 视觉基线重采

- **目标**: 对话框新增一行后基线归因并重采。
- **验收标准**: `admin-applications` 创建对话框基线更新；全量视觉通过。
- **交付物**: 基线 PNG。
- **依赖**: M2.2。

### M3 文档与口径

- **目标**: API 文档与安全规范与实现一致。
- **优先级**: P2。
- **范围**: `docs/api/oauth.md`、`docs/standards/security.md`。
- **验收标准**: 删除「不支持 PKCE」表述；写明默认值与存量不回填；安全规范补口径。
- **交付物**: 文档改动。
- **依赖**: M1、M2。

#### M3.1 API 文档更正 PKCE 表述

- **目标**: `docs/api/oauth.md` 与实现一致。
- **验收标准**: 不再出现「不支持 PKCE」；写明默认开启与关闭方式。
- **交付物**: `docs/api/oauth.md`。
- **依赖**: M1.3。

#### M3.2 安全规范补 PKCE 口径

- **目标**: 安全规范写明默认值与存量不回填。
- **验收标准**: 规范与登记决策 D69 / D70 一致；锚点校验通过。
- **交付物**: `docs/standards/security.md`。
- **依赖**: M1.3。

### M4 阶段收口

- **目标**: 阶段收口归档。
- **优先级**: P1。
- **范围**: 归档分片、索引、roadmap、收口记录。
- **验收标准**: 全量门禁通过；阶段正文迁入归档并同步索引。
- **交付物**: 归档分片、收口记录。
- **依赖**: M1–M3。

#### M4.1 阶段收口与归档

- **目标**: 归档阶段 19。
- **验收标准**: 归档块 6 项字段齐全；`planning:check` 通过。
- **交付物**: 归档分片、索引、roadmap。
- **依赖**: M3.1、M3.2。
