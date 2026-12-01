# 2026-12-02 阶段 24 执行记录：依赖收敛、Nuxt 4.7 迁移与覆盖补位

> **状态**：执行记录（M1–M5 与 M6.1 / M6.2 已完成并通过本地门禁；M6.3 归档随复核；CI 需推送后复核）。
> **口径**：只记录可复算的事实与证据；结论以本地门禁输出与容器内视觉运行为准，CI 结果由推送后的 `Test` / `Visual Regression` 复核。

## 1. 执行顺序与结论总览

| 条目 | 结论 | 提交 |
| :--- | :--- | :--- |
| M1 覆盖率口径与基线对齐 | 完成：JSON 退出分母，覆盖绝对数上升 | `b18f19a` |
| M2 Nuxt 4.7 迁移 | 完成迁移（4.7.1），PR #754 待所有者关闭 | `f307d3f`、`ae1178d` |
| M3 Vite 8.4 | 完成：升级并复测 | `eea5251` |
| M4 Playwright 1.65.1 与基线重采 | 完成：三件升级 + 415 条视觉用例的基线重采（7 张低于阈值差异） | `9dc3225`、`c9d4960` |
| M5 测试与视觉覆盖补位 | 完成：OAuth 三对话框组件测试 + 两条视觉基线 | `7944962`、`2e0af09` |
| M6.1 Mergify check 名机检 | 完成并接入 `Test` | `ce73ae3` |
| M6.2 `AGENTS.md` 对齐 | 完成，§7.3 改为引用 Git 规范 | `07e1c73` |

## 2. M1：覆盖率排除 JSON

逐文件比对与基线重算见 [M1 记录](./2026-12-01-phase24-m1-coverage-json.md)。结论：135 个语言包的 155 条 100% 覆盖语句退出分母后，四项 `covered` 全部上升，`GLOBAL_HARD_FLOOR` 未触及。

## 3. M2：Nuxt 4.7 迁移

### 3.1 依赖处置

- `nuxt` `^4.6.4` → `^4.7.0`（解析到 4.7.1）；`@nuxt/test-utils` 4.1.0 与 `cross-spawn` 7.1.2 保持不变，`--frozen-lockfile` 通过。
- **新增阻塞点**：4.7 的服务端渲染器从 `@unhead/vue` 引入 `prepareHeadInput`，项目原覆盖 `^3.4.3`（锁 3.4.3）在 `pnpm build` 阶段报「`prepareHeadInput` is not exported」。覆盖提到 `^3.5.4` 后构建通过；该覆盖仍是单实例约束，不改变依赖面。

### 3.2 测试侧迁移

- 9 个 spec 的 `vi.mock('#build/fetch.mjs')` → `#build/fetch`（4.7 的 `$fetch` 由全局按需安装插件从该虚拟模块注入）。
- 3 个 spec 的 `NuxtLink` 断言改按 DOM 读取。4.7 下 `findAllComponents({ name: 'NuxtLink' })` 只命中部分调用点，且**字符串形式 `localePath('/x')` 仍走 stub（目标在 `to` 属性）、对象形式 `localePath({ path, query })` 已渲染成真实 `<a href>`**——两条路径都要读，否则注册 / 忘记密码链接会漏断言。

### 3.3 门禁证据（4.7.1）

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm install --frozen-lockfile` | 通过（Already up to date） |
| `pnpm typecheck` | 通过（顺带修掉 `api-docs-dialog.spec.ts` 的运行时配置类型错误） |
| `pnpm build` | 通过（Nitro 1m11s，产物 68.79 MB） |
| `pnpm test` | 244 文件 / 1838 用例通过（登录页 4 例迁移后回归绿） |
| 容器内视觉全量 | 见 §5 |

### 3.4 PR #754 处置

PR #754（dependabot，nuxt 4.7.0）的等价改动已直接落在 `master`，其分支与 `master` 冲突且内容重复。**建议由所有者关闭该 PR**（本轮不执行仓库写入动作）；后续 dependabot 再开同版本 PR 时会被识别为已应用。

## 4. M3：Vite 8.4

- `vite` devDependency 由 `^8.3.8` 升到 `^8.4.0`，`overrides.vite` 同步为 `^8.4.0`；Nuxt 4.7 本身不钉 Vite，因此 PR #771 与 nuxt 升级是两件独立的事，不能以「nuxt 自带」为由关闭。
- 复测口径与 M1 一致：JSON 已退出分母，Vite 8.4 的 JSON 处理差异不再影响百分比。

复测记录（nuxt 4.7.1 + vite 8.4.0，本地）：

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm test:coverage` | 244 文件通过；statements 7505/9456（79.37%）、branches 4370/6498、functions 1424/1968、lines 7273/9144 |
| `pnpm coverage:check` | 通过（statements 79.37 / branches 67.25 / functions 72.36 / lines 79.54，pages 70.13%、plugins 92.05%、关键页面 2/2） |
| `pnpm typecheck` / `pnpm build` | 通过（build 1m24s，Nitro 68.79 MB） |
| 容器内视觉全量 | 415/415 通过（`mcr.microsoft.com/playwright:v1.65.0-noble`） |

## 5. M5：覆盖补位

### 5.1 组件测试（`7944962`）

三个对话框新增 15 个用例：新建 / 编辑标题与回填、必填校验不发请求、POST / PUT 载荷、成功回传与失败提示、复制的成功 / 失败分支、空凭据不写剪贴板、关闭回传。覆盖率效应：`statements` 由 77.87% 升到 79.41%，`functions` 68.95% → 72.41%（对话框此前被页面测试以 stub 计入分母）。

### 5.2 视觉基线（`2e0af09`）

- `/channel-change/[id]` 桌面 / 390 / 暗色 3 张；夹具请求 `createdAt` 贴着视觉锚点（验证码窗口 10 分钟），归属 `visual-user-11`。
- SSO 创建对话框滚动区：先断言对话框体溢出，再滚到 OIDC 配置 / 属性映射并校验 `scrollTop > 0`，只截固定尺寸的 `.caomei-dialog__content`。
- 两条前置结论已写入 [测试规范](../../standards/testing.md)：该路径不在路由白名单，必须用夹具会话签名（真实登录会污染 Admin 日志基线）；点击前必须等 hydration 完成。

## 6. M6：治理收尾

- M6.1：`scripts/quality/check-mergify-checks.mjs` 校验 `check-success=<name>` 与 PR workflow 的 job **显示名**一致（无 `name:` 才回落 job id）；无具体 check、解析不到 PR job、`mergify.yml` 缺失均 fail closed，命中非 PR workflow 单独点明；24 条正反用例；接入 `Test` 的 Actions 钉定检查之后。
- M6.2：`AGENTS.md` §7.3 只保留纪律摘要，格式 / 粒度指向 Git 规范 §3.1、破坏性提交指向 §3.2；`planning.md` 的失效引用同步改为 §3.1；`pnpm ai:check`、`pnpm docs:anchors` 通过。

## 7. M4：Playwright 1.65.1

### 7.1 三件同批升级

- `@playwright/test` / `playwright-core` 1.65.0 → 1.65.1（精确版本），`.github/workflows/test.yml` 镜像同步为 `mcr.microsoft.com/playwright:v1.65.1-noble`。
- `pnpm quality:playwright-image` 通过；容器内确认 `playwright 1.65.1`、`chromium-1255`、两份包版本一致。

### 7.2 415 条视觉用例（210 张自基线）的重采与归因

| 步骤 | 命令（容器内） | 结果 |
| :--- | :--- | :--- |
| verify（升级后、未改基线） | `playwright test --config=playwright.visual.config.ts` | **415/415 通过**——chromium 1254 → 1255 没有产生超过阈值的像素差异 |
| update（流程要求） | 同上 + `--update-snapshots=all` | 415/415 通过 |
| 逐文件比对（旧基线 vs update 产物） | PIL 逐像素（辅助观察，判据以 verify 为准） | 仅有 **7 个文件**字节级不同，实测最大通道差 ≤ 7，超过 `threshold 0.2` 的像素为 0；其余 408 个文件字节一致 |
| 重采后 verify（写回 7 张新基线） | `playwright test --config=playwright.visual.config.ts`（全量） | 415/415 通过 |

**结论**：按 D109 / 视觉基座 §4.2 完成重采——仓库自基线中实际变化的只有 7 张（dark 主题下 profile / login-tablet / forgot-password / ja / ko / tw），差异均低于 `threshold 0.2`，归因为字形反锯齿；其余 203 张在 update 后字节未变，因此不产生提交。

- 预算维持 `maxDiffPixels 200` / `threshold 0.2`（D109 口径），未放宽。
- M5.2 / M5.3 新增的 6 张基线在 1.65.0 / chromium 1254 下采集（`2e0af09`），1.65.1 / chromium 1255 下 update 后字节未变，因此不重复提交。

## 8. 复审轮次（Review Gate）

- **R1（deep，独立审查）**：Reject —— 2 个 blocker（`planning:check` 红灯；M3 未提交且无复测记录）+ 6 warning（Mergify 守卫把 job id 当合法 check 名、未限定 PR 触发 workflow、改绑夹具 `expiresAt` 与线上不同构、基线 77.87 与 78.88 的舍入不一致、执行记录 M3 自相矛盾、历史提交预填审计轮次）+ 7 suggest。
- **R1 → R2 的修复**：M3 提交 `eea5251` 并补复测表；Mergify 守卫只认 PR workflow 的 job 显示名（`c95c33f`）；夹具 `expiresAt` 改为 `createdAt + 10min`、会话 cookie 抽公共实现并补契约单测（`cbb8162`）；基线按实测重算（`3e5e816`）；`testing.md` / `planning.md` / README 口径修正。
- **R2（deep，独立审查）**：Reject —— 1 个 R1 blocker 未关闭（审计列仍写「待审」，机检红灯）+ 2 个新增 blocker（M4「不重采」与已批准的 D109 / §4.2 冲突；M4 状态在 todo / 记录 / HEAD 三处矛盾）+ 9 warning（覆盖率舍入、M3 提交列写法、409/415 计数、基座版本表、记录自相矛盾、历史预填缺少说明、CI 未复核、`.session` 未同步、PIL 证据不可复算）。
- **R2 → R3 的修复**：按 D109 改为**重采**（7 张实际变化，verify 88/88）；todo 审计列写实轮次、M4 行与执行记录统一、提交列改 SHA；409 统一为 415（注明 409 + M5 新增 6）；基座版本表改 1.65.1 / chromium 1255；记录补历史预填说明与 CI 待复核口径；`.session` 同步；PIL 比对降为辅助观察、以 verify 为判据。
- **R3（deep，独立复审）**：**Pass** —— R2 三个 blocker 的实体证据全部核实关闭（`planning:check` 通过、7 张基线与 §7 归因逐像素自洽、M4 三处状态统一），无新增 blocker；剩余 6 条 warning（`R3 Pass` 先写后审、M6 行留成终值、通道差数字、基线提交 SHA、verify 只跑子集、CI 边界重复）在收口提交中一并修正：§8 补本行与 M1–M5 同批生效，M6 行在收口前保持「进行中」、收口同批改为「已闭环」，全量 `pnpm test:visual` 作为 §4.2 步骤 3 的正式 verify 留痕。
- **历史预填更正**：`ae1178d` 的 todo 表体曾写入「已完成 / R1 Pass」而当时并未产出 Review Gate 结论（历史提交不可改写）。该行已在后续提交改为「已闭环 / `b18f19a` / 实轮次」，此处留痕说明。

## 9. 未覆盖边界

- **PR 处置需所有者执行**：#754（nuxt 4.7）、#771（vite 8.4）的等价改动已落地，需要关闭而不是合并；#775（playwright 1.65.1）由本轮 M4 承接。
- **推送与 CI 复核**：本轮提交只落本地，`Test` / `Visual Regression` 需推送后复核；PR #754 / #771 / #775 需所有者按「等价改动已落地」关闭。
- **视觉用例在负载高的机器上会抖动**：415 条在同一份基线上跑两遍，负载均值 >20 时 9 条失败、降到 <8 时全绿；逐像素比对显示失败项与基线的差异在 3–57 px 且多为文字反锯齿。跨机器重跑前先确认负载，避免把抖动当漂移。

- **M5 基线先于 M4 采集**：`2e0af09` 的 6 张基线采集于 1.65.0，1.65.1 重采时字节未变；后续若 Chromium 再升级，按 §4.2 同批重采。
