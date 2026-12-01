# 2026-12-01 阶段 23 M3.1：Nuxt 4.7.0 测试失败根因（进行中）

> **状态**：M3.1 **进行中**，非收口结论。已定位并复现两类根因中的第一类，第二类只锁定症状；剩余取证与修复（M3.2）在下一轮继续。
> **PR**：#754（nuxt 4.6.4 → 4.7.0），13 个测试文件失败、44 处 `FetchError 404` + 39 处断言失败。

## 1. 失败面

`Test` 任务报 13 个文件失败（226 通过），集中在：

| 文件 | 症状 |
| :--- | :--- |
| `tests/unit/composables/admin/use-application-management.spec.ts` 等 9 个 | 真实 `$fetch` 打到测试 Nitro，404 `Cannot find any path matching /api/...`；断言 `fetchMock` 未被调用（0 次） |
| `tests/unit/components/app-footer.spec.ts`、`tests/unit/components/admin/logs/login-events-panel.spec.ts` 等 | `mockNuxtImport('useI18n')` 未生效，渲染出的链接文案为空 / 原始键 |

## 2. 根因 A：`$fetch` 的 mock 目标失效（已定位并复现）

- **变更**：Nuxt 4.7 新增按需安装 `$fetch` 全局的插件（`DollarFetchGlobalPlugin`，对应 nuxt/nuxt#35790「ofetch 在客户端不再无条件进入包」与 #36919「相对 `$fetch` 在进程内带 req context 处理」）。模块里出现未声明的 `$fetch` 时，插件注入 `import '#build/fetch-global'`，而 `fetch-global.mjs` 自身从 **`#build/fetch`** 取 `$fetch` 并挂到 `globalThis`。
- **测试侧**：受影响 spec 用 `vi.mock('#build/fetch.mjs', () => ({ $fetch: fetchMock }))`。4.7 下 `#build/fetch.mjs` 只是兼容模板（`dollarFetchCompatTemplate`），真实调用链走 `#build/fetch`，于是 mock 不再拦截，真实请求打到测试 Nitro 的 `/api/...` 并 404。
- **最小复现**（在 #754 分支的 worktree 内，nuxt 4.7.0 + @nuxt/test-utils 4.1.0）：
  - 原样：`pnpm vitest run tests/unit/composables/admin/use-application-management.spec.ts` → 12 个用例中 10 失败，日志出现 `404 Cannot find any path matching /api/admin/oauth/applications`。
  - 仅把该 spec 的 mock 目标从 `#build/fetch.mjs` 改为 `#build/fetch` → **12/12 通过**（其余代码不动）。
- **影响面**：`grep -rln "#build/fetch" tests` 命中 9 个 spec。
- **修复方向（M3.2）**：两条 id 同时 mock（`#build/fetch` 与 `#build/fetch.mjs`），保证 4.6.4 与 4.7.0 都能拦截；或按 Nuxt 版本分支处理。不得改成 `experimental.globalFetch` 之类的产品侧开关来迁就测试。

## 3. 根因 B：`mockNuxtImport` 失效（仅锁定症状）

- `tests/unit/components/app-footer.spec.ts` 的 `mockNuxtImport('useI18n', () => () => i18nStub)` 在 4.7 下不再生效，`t()` 解析不到文案，链接渲染为空。
- **已排除**：升级 `@nuxt/test-utils` 4.1.0 → 4.4.0 后同一 spec 仍 5/5 失败，说明不是 test-utils 版本落后。
- **待查**：4.7 的 auto-import 解析路径（新 `DollarFetchGlobalPlugin` 之外的 oxc 变换与 `#imports` 形态）是否让 `@nuxtjs/i18n` 注入的 `useI18n` 绕过了 `mockNuxtImport` 注册的 mock；以及是否只有 i18n 的自动导入受影响（`mockNuxtImport` 在仓库内共 31 个文件使用）。
- **影响面**：若确认是通用失效，31 个文件都要复核，不能逐文件打补丁。

## 4. 下一轮计划

1. 在 #754 worktree 内对 `mockNuxtImport` 做最小复现（`useI18n` / `useLocalePath` / `$fetch` 三种来源各一例），定位是「模块注入的 auto-import」还是「Nuxt 核心 auto-import」失效。
2. 按结论改 9 个 `#build/fetch` spec + 受影响的 `mockNuxtImport` spec，跑全量 `test` / `typecheck` / `build`。
3. 通过后把修复推送到 PR #754 分支（§8 情形 3），CI 绿后由 Mergify 按新规则合并；若两天内无法一轮修完，按 D101 把 PR 转 draft 并把结论登记 backlog。
