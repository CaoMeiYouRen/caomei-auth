# 2026-12-01 阶段 23 M3：Nuxt 4.7.0 测试失败根因与处置结论

> **状态**：M3.1 完成根因定位；M3.2 部分完成（9 个 spec 已迁移）；M3.3 结论为 **PR 转 draft + backlog 登记**（2026-12-01）。
> **PR**：#754（nuxt 4.6.4 → 4.7.0），13 个测试文件失败（其中 9 个随 `#build/fetch` 修复转绿）、44 处 `FetchError 404` + 39 处断言失败。

## 1. 失败面

`Test` 任务报 13 个文件失败（226 通过），集中在：

| 文件 | 症状 |
| :--- | :--- |
| `tests/unit/composables/admin/use-application-management.spec.ts` 等 9 个 | 真实 `$fetch` 打到测试 Nitro，404 `Cannot find any path matching /api/...`；断言 `fetchMock` 未被调用（0 次） |
| `tests/unit/components/app-footer.spec.ts`、`tests/unit/components/admin/logs/login-events-panel.spec.ts` 等 | 断言侧的 `NuxtLink` stub 匹配不足（初判为 `mockNuxtImport` 未生效，§3 已证否）；DOM 文案与 href 实际正确 |

## 2. 根因 A：`$fetch` 的 mock 目标失效（已定位并复现）

- **变更**：Nuxt 4.7 新增按需安装 `$fetch` 全局的插件（`DollarFetchGlobalPlugin`，对应 nuxt/nuxt#35790「ofetch 在客户端不再无条件进入包」与 #36919「相对 `$fetch` 在进程内带 req context 处理」）。模块里出现未声明的 `$fetch` 时，插件注入 `import '#build/fetch-global'`，而 `fetch-global.mjs` 自身从 **`#build/fetch`** 取 `$fetch` 并挂到 `globalThis`。
- **测试侧**：受影响 spec 用 `vi.mock('#build/fetch.mjs', () => ({ $fetch: fetchMock }))`。4.7 下 `#build/fetch.mjs` 只是兼容模板（`dollarFetchCompatTemplate`），真实调用链走 `#build/fetch`，于是 mock 不再拦截，真实请求打到测试 Nitro 的 `/api/...` 并 404。
- **最小复现**（在 #754 分支的 worktree 内，nuxt 4.7.0 + @nuxt/test-utils 4.1.0）：
  - 原样：`pnpm vitest run tests/unit/composables/admin/use-application-management.spec.ts` → 12 个用例中 10 失败，日志出现 `404 Cannot find any path matching /api/admin/oauth/applications`。
  - 仅把该 spec 的 mock 目标从 `#build/fetch.mjs` 改为 `#build/fetch` → **12/12 通过**（其余代码不动）。
- **影响面**：`grep -rln "#build/fetch" tests` 命中 9 个 spec。
- **实际落地（M3.2）**：9 个 spec 直接改为 `vi.mock('#build/fetch')`（PR #754 `c9467de`）。未做「两条 id 同时 mock」：4.6.4 的 auto-import 同样指向 `#build/fetch`（`.nuxt/imports.d.ts` 一致），且该分支本身即 4.7 迁移；4.6.4 兼容性未在该提交上复验，属已知边界。不得改成 `experimental.globalFetch` 之类的产品侧开关来迁就测试。

## 3. 根因 B：`NuxtLink` stub 解析差异（已推翻「mockNuxtImport 失效」的初判）

初判「`mockNuxtImport('useI18n')` 失效」**已被证否**：最小复现显示（a）spec 内 `import { useI18n } from '#imports'` 的 mock 正常；（b）组件内自动导入的 `useI18n` 也被正常替换。app-footer 的 DOM 中所有链接文案（首页 / 隐私政策 / 服务条款 / 关于我们 / 联系我们 / 项目文档）均正确渲染。

真实差异在 **组件 stub 的匹配**：

| 文件 | 症状 | 证据 |
| :--- | :--- | :--- |
| `tests/unit/components/app-footer.spec.ts` | `findAllComponents(NuxtLinkStub)` 只返回 4/9 | `wrapper.findAll('a.app-footer__bottom-link')` 拿到 7 条正确文案 |
| `tests/unit/pages/login.spec.ts` | `findAllComponents({ name: 'NuxtLink' })` 只返回 2/4 | 注册 / 忘记密码链接实际存在，`to` 为 `localePath({path, query})` 的对象形态 |
| `tests/unit/components/admin/logs/login-events-panel.spec.ts` | `.link-stub` 未渲染 | 行内渲染的是真实 `NuxtLink`（`<a class="user-link">`），全局 stub 未命中 |

- **已排除**：升级 `@nuxt/test-utils` 4.1.0 → 4.4.0 后同一 spec 仍 5/5 失败，不是 test-utils 版本落后。
- **影响面**：仅影响以组件身份断言链接的 spec，不影响页面渲染本身；处置方式是改用 DOM 查询（`findAll('a')` + 文案 / href），语义不减弱。

## 4. 处置结论（M3.3）

- 已推送 `c9467de` 到 PR #754 分支：9 个 spec 的 `vi.mock('#build/fetch.mjs')` 改为 `vi.mock('#build/fetch')`；全量单测失败文件由 13 降到 3。
- 剩余 3 个文件属 stub 匹配口径问题，不在本阶段强行改写断言：**PR #754 转 draft 跟踪**，结论与触发条件登记 backlog §3.2「Nuxt 4.7 剩余 3 个 spec 的 stub 断言迁移」。
- 取消 draft 的条件：3 个 spec 改用 DOM 断言并通过全量 `test` / `typecheck` / `build`；届时按新规则（`Test` + `Visual Regression` 双绿）合入。
