# 2026-11-30 站内跳转封装器门禁取证（阶段 21 M2）

> **状态**：已完成（M2.1 取证 + M2.2 落地同批提交）。
> **范围来源**：[阶段 21 范围登记](./2026-11-29-phase21-registration.md) M2（D82）。
> **规范落点**：[国际化规范 §12](../../standards/i18n.md#12-站内跳转与语言前缀阶段-20)。

## 1. 封装器清单与签名

| 封装器 | 位置 | 签名 | 语义 | 静态可扫描形态 |
| :--- | :--- | :--- | :--- | :--- |
| `navigateToWithDelay` | `utils/web/navigation.ts` | `(path: string, delay = 1200)` | 延时后 `navigateHandler(path)` | 首参为引号字面量且以 `/` 开头 |
| `navigateAfterLoginWithDelay` | `utils/web/navigation.ts` | `(resolvePath: PathResolver, delay = 1200)` | 延时后按 `resolvePath` 解析管理台 / 个人中心 | 只接收函数，不接收路径字面量 |
| `navigateAfterLogin` | `utils/web/navigation.ts` | `(resolvePath: PathResolver)` | 立即跳转管理台 / 个人中心 | 内部调用均经 `resolvePath(...)` |
| `navigateHandler` | `utils/web/navigation.ts`（模块私有） | `typeof navigateTo` | 注入的 `navigateTo` 替身 | 已在 8 类写法中按 `jump-alias` 扫描 |

## 2. 调用点取证

| 调用点 | 参数形态 | 结论 |
| :--- | :--- | :--- |
| `composables/use-login-flow.ts` 2FA 验证成功分支 | `navigateToWithDelay(redirect, 600)`，`redirect` 来自挑战 query | **变量型**；来源是 `callbackURL`，可能未带语言前缀 → 调用处改为 `localePath(redirect)` |
| `composables/use-login-flow.ts` 邮箱 / 用户名 / 手机号 / 社交 / 匿名分支 | `navigateAfterLoginWithDelay(localePath, …)` | **已包装**（传解析器函数） |
| `composables/use-quick-login-flow.ts` 两处 | `navigateAfterLoginWithDelay(localePath)` | **已包装** |
| `utils/web/navigation.ts` 内部 | `navigateHandler(resolvePath('/admin/users'))`、`resolvePath('/profile')` | **已包装**（参数经 `resolvePath`） |
| 仓库其余位置 | 无 `navigateToWithDelay` 调用 | — |

## 3. 规则与误报边界

-   **新增第 9 类写法 `wrapper-literal`**：只匹配 `NAVIGATION_WRAPPERS` 中登记的函数名 + 引号字面量首参（`'` / `` ` `` / `"`），且目标以 `/` 开头。
-   **不匹配**：变量（`redirect`）、`localePath(...)` 包装、函数引用（`localePath` 本身）、模板字符串插值开头的表达式、外部 URL / 协议相对地址 / `/api` / `/_` 前缀（沿用 `isIgnoredTarget`）。
-   **扩展流程**：新增封装器必须同时加入 `NAVIGATION_WRAPPERS`、补 `tests/unit/scripts/locale-paths.spec.ts` 的正反用例，否则视为门禁未覆盖。
-   **基线**：仍为「文件 → 数量」，只降不升；本次没有新增基线条目（迁移后调用点数量不变，字面检测为 0）。

## 4. 迁移与验证

-   `use-login-flow` 的挑战回跳改为 `navigateToWithDelay(localePath(redirect), 600)`。`localePath` 对已带前缀的路径按名称解析、不会重复拼前缀；对未带前缀的站内路径补当前语言前缀。
-   验证：`pnpm locale-paths:check`、`pnpm test tests/unit/scripts/locale-paths.spec.ts`、`pnpm i18n:check`；`use-login-flow` 单测把 localePath mock 改为 `/en-US` 前缀并断言 `navigateToWithDelay` 收到 `/en-US/profile?tab=security`，证明回跳确实补了前缀。
