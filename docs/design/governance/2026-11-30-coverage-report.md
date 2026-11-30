# 阶段 22 M3 覆盖率报告：Admin 页面深度覆盖与分母口径

> **日期**：2026-11-30 · 对应 [阶段 22 范围登记](./2026-11-30-phase22-registration.md) D94 与 `docs/standards/testing.md` 覆盖率口径。

## 1. 变更前后对比

| 指标 | 阶段 21 收口（2026-11-30） | 本次（M3.2 + M3.3） | 变化 |
| :--- | :--- | :--- | :--- |
| 全局 Statements | 79.42% | 78.01% | −1.41 |
| 全局 Branches | 66.33% | 64.60% | −1.73 |
| 全局 Functions | 72.86% | 68.56% | −4.30 |
| 全局 Lines | 79.63% | 78.21% | −1.42 |
| `pages` 模块 | 77.42% | 70.13% | −7.29 |
| 单测文件 / 用例 | 228 / 1686 | 233 / 1726 | +5 / +40 |

**下降原因是分母扩大，不是覆盖丢失**，且摊薄主要来自「页面测试连带 import 的子组件」，不是页面本身：

| 来源 | 语句（覆盖/总数） | 自身覆盖率 | 对全局的影响 |
| :--- | :--- | :--- | :--- |
| `pages/admin/users.vue` + `pages/admin/oauth/applications.vue` | 89 / 143 | 62.2% | −0.24（78.25 → 78.01） |
| 三个 OAuth 对话框（被 applications 页静态 import、在测试里被 stub） | 21 / 179 | 11.7% | −1.29（79.30 → 78.01） |
| `utils/web/data-table-selection.ts` | 13 / 13 | 100% | +0.03 |

表中「影响」列是**留一法边际值**（从本次终态剔除该来源后重算，再与 78.01 对锚），三者不可直接相加（存在交互项）；合计口径是「剔除全部新增文件后 79.54 → 78.01（−1.53）」。79.42 是阶段 21 收口的实测值，与 79.54 的 0.12 差异来自阶段 21 之后新增的 better-auth 定向测试与测试集变化。

`pages` 模块 77.42 → 70.13。其中 `components/admin/oauth/create-application-dialog.vue` 只有 1/91 语句（1.1%），是全仓最差文件，**没有独立测试**——它是本次分母膨胀的主因，不能记在「页面测试正常摊薄」账上。

## 2. 分母口径（M3.2）

- 不配置 `coverage.include`：Vitest 4 只统计被测试导入的文件，直接把 `pages/**` 纳入会让 5 个未测页面按 0% 计入，`pages` 会跌破 40% 下限——那是改分母而不是补测。
- 改为反向守卫 `REQUIRED_IN_DENOMINATOR`：关键页面必须在报告里**既有语句、又有已执行语句**；只有 0/0 占位（Nuxt 自动生成的空模块）同样判失败。
- 新增 `GLOBAL_HARD_FLOOR`（阶段 6 基线 statements 76.07 / lines 76.36）：非回归基线可随分母扩大更新，但任何一次更新都不得跌破该地板。
- 基线升级为「百分比 + 绝对数」双口径：`global` 记百分比，`covered` 记已覆盖绝对数；分母扩大时百分比可回落，但覆盖数只增不减，避免「更新百分比基线」被当成放宽口径。
- 本次同步更新 `scripts/quality/coverage-baseline.json`（78.01 / 64.60 / 68.56 / 78.21；covered 7314 / 4067 / 1319 / 7096），理由写在文件 `description` 内。
- 注意：页面测试 `import` 子组件即计入分母，即使测试里用 `stubs` 替换渲染——stub 只影响渲染与交互，不阻止模块求值。

> **收口时复测**：补 `tests/unit/utils/otp-service.spec.ts`（4 条，覆盖被 `use-otp` 整体 mock 掉的服务层）后，全局回到 78.08 / 64.74 / 68.66 / 78.29（covered 7321 / 4076 / 1321 / 7103），本报告 §1 的 78.01 是 M3.3 时点值。

## 3. 各页面覆盖现状

| 页面 | 语句覆盖 | 分母状态 | 说明 |
| :--- | :--- | :--- | :--- |
| `pages/index.vue` | 100.0% | 已进入 | 首页入口测试 |
| `pages/terms.vue` | 100.0% | 已进入 | 静态页测试 |
| `pages/about.vue` | 93.8% | 已进入 | 静态页测试 |
| `pages/privacy.vue` | 68.8% | 已进入 | 静态页测试 |
| `pages/admin/users.vue` | 62.8% | 已进入（M3.1） | 选择合并 / 分页排序 / 批量入口；对话框由子组件承担 |
| `pages/admin/oauth/applications.vue` | 61.5% | 已进入（M3.1） | 分页排序 / 每页条数 / 创建入口 / 行渲染 |
| `pages/login.vue` | 61.3% | 已进入 | 登录流程交互；Tab 切换与 2FA 分支在 composable 侧覆盖 |
| `pages/admin/logs.vue` | — | **未进入** | 无页面级测试；依赖管理员会话 + 登录事件数据，留 backlog |
| `pages/admin/registration.vue` | — | **未进入** | 同上（写操作会改库，需夹具支持） |
| `pages/admin/sso/providers.vue` | — | **未进入** | 依赖 SSO provider 夹具与长表单交互，留 backlog |
| `pages/oauth/clients.vue` | — | **未进入** | 依赖 OAuth 客户端夹具，留 backlog |
| `pages/sso-login.vue` | — | **未进入** | 页面逻辑集中在 `use-sso-login-flow`（已有单测），页面层只有装配代码 |

## 4. 剩余缺口与后续候选

1. **`components/admin/oauth/create-application-dialog.vue`（1/91，1.1%）**：无独立测试，是本次分母膨胀的第一来源；补组件测试后再看基线能否回升（已登记 backlog §3.2）。
2. **`api-docs-dialog.vue`（12/57）与 `application-secret-dialog.vue`（8/31）**：同样只被页面测试连带 import；前者已有视觉 Toast 用例，但单元测试仍缺。
3. **三个 Admin 数据页进入分母**（logs / registration / sso providers）：需要视觉夹具同源的确定性数据与会话，属独立治理项，登记 backlog。
4. **`pages/oauth/clients.vue`**：与 OAuth 应用页共享 composable 逻辑，可按同一模式补挂载测试。
5. **Functions 覆盖率**：新增函数多为模板内联 handler 与对话框内部方法，页面级测试覆盖不到；应通过交互用例（打开对话框、提交表单）提升，而不是调低基线。

## 5. 验证

| 命令 | 结果 |
| :--- | :--- |
| `pnpm test:coverage` | 233 文件 / 1726 用例通过，全局 78.01 / 64.60 / 68.56 / 78.21 |
| `pnpm coverage:check` | 通过；`pages 70.13%`（下限 40）、`plugins 92.05%`（下限 40）、关键页面分母 2/2 已进入并被执行 |
| `npx vitest run tests/unit/scripts/check-coverage.spec.ts` | 15 条通过（含硬下限、占位 0/0、覆盖数下降、v2 基线缺 covered 的 fail-closed、Windows 双向分隔符等负向 / 边界用例） |
