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

**下降原因是分母扩大，不是覆盖丢失**：`pages/admin/users.vue`（49/78 语句，62.8%）与 `pages/admin/oauth/applications.vue`（40/65，61.5%）此前在报告里只是 Nuxt 生成的 0/0 占位，现在被页面级测试真实执行。新增 143 条语句、其中 89 条已执行，把全局百分比摊薄约 1.4 个点、`pages` 摊薄 7.3 个点。

## 2. 分母口径（M3.2）

- 不配置 `coverage.include`：Vitest 4 只统计被测试导入的文件，直接把 `pages/**` 纳入会让 5 个未测页面按 0% 计入，`pages` 会跌破 40% 下限——那是改分母而不是补测。
- 改为反向守卫 `REQUIRED_IN_DENOMINATOR`：关键页面必须在报告里**既有语句、又有已执行语句**；只有 0/0 占位（Nuxt 自动生成的空模块）同样判失败。
- 新增 `GLOBAL_HARD_FLOOR`（阶段 6 基线 statements 76.07 / lines 76.36）：非回归基线可随分母扩大更新，但任何一次更新都不得跌破该地板。
- 本次同步更新 `scripts/quality/coverage-baseline.json`（78.01 / 64.60 / 68.56 / 78.21），理由写在文件 `description` 内。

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

1. **三个 Admin 数据页进入分母**（logs / registration / sso providers）：需要视觉夹具同源的确定性数据与会话，属独立治理项，登记 backlog。
2. **`pages/oauth/clients.vue`**：与 OAuth 应用页共享 composable 逻辑，可按同一模式补挂载测试。
3. **Functions 覆盖率**：本页新增的函数多为模板内联 handler，页面级测试覆盖不到；后续可通过交互用例（打开对话框、提交表单）提升，而不是调低基线。

## 5. 验证

| 命令 | 结果 |
| :--- | :--- |
| `pnpm test:coverage` | 233 文件 / 1726 用例通过，全局 78.01 / 64.60 / 68.56 / 78.21 |
| `pnpm coverage:check` | 通过；`pages 70.13%`（下限 40）、`plugins 92.05%`（下限 40）、关键页面分母 2/2 已进入并被执行 |
| `npx vitest run tests/unit/scripts/check-coverage.spec.ts` | 9 条通过（含硬下限与占位 0/0 两条负向用例） |
