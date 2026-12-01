# 2026-12-01 阶段 24 范围登记：依赖收敛、Nuxt 4.7 迁移与覆盖补位

> **状态**：2026-12-01 经用户在候选页选择方案 A「依赖收敛 + 迁移收尾 + 覆盖补位」立项，并同批授权 `AGENTS.md` §7.3 / §7.3.4 对齐。
> **阶段编号**：**24**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：6 大条目 / 15 小条目（[规划规范](../../standards/planning.md) §4）。

## 1. 目标

- **把在途依赖一次性收敛**：阶段 23 遗留的两条红 PR（#754 nuxt 4.7、#771 vite 8.4）与本轮新增的 #775（playwright 1.65.1 工具链）全部给出合入结论，不再留「红色但没人管」。
- **门禁口径可复算**：覆盖率统计排除 JSON 模块，使工具链升级不再以「百分比回落」的形式误伤门禁；同时保住覆盖绝对数与硬下限。
- **工具链升到当前版本**：Playwright 1.65.1 + Chromium 1255 与 415 条视觉基线（409 + 本阶段 M5 新增 6）同批升级，漂移逐项归因。
- **补上已知覆盖盲区**：Admin OAuth 三个对话框、长表单内部滚动区、改绑确认页三条视觉 / 组件测试缺口。
- **治理债清零**：Mergify 必备 check 名 ↔ workflow job 名机检；`AGENTS.md` §7.3 / §7.3.4 改为引用 Git 规范，删除重复定义。

## 2. 决策记录（2026-12-01）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D106 | 覆盖率口径 | **排除 `**/*.json` 后重算基线**，不下调基线数值；覆盖绝对数只增不减、不破 `GLOBAL_HARD_FLOOR` | Vite 8.4 起 JSON 不再产生语句计数（−155 条、原本 100% 覆盖），百分比回落属测量口径变化，见 [M4 归因](../governance/2026-12-01-phase23-m4-vite-attribution.md) |
| D107 | Nuxt 4.7 迁移 | 余 3 个 spec 改用 **DOM 断言**（`findAll('a')` + 文案 / href），不删用例、不放宽语义 | 4.7 下全局 `NuxtLink` stub 在部分调用点不命中（`findAllComponents` 只匹配 2/4、4/9），DOM 文案与 href 本身正确 |
| D108 | 两条依赖 PR 的合并顺序 | **先 Nuxt 4.7、后 Vite 8.4**，各自 rebase 与独立复测；不把两条 PR 的锁文件改动合并成一次 | Nuxt 4.7 自带 Vite 8.4，先合 nuxt 可让 vite PR 自然变空/可关；避免锁文件二次冲突 |
| D109 | Playwright 升级 | `@playwright/test` / `playwright-core` / 镜像 tag 三件同批升到 1.65.1，全量重采 415 条自基线并逐项归因；**预算分级维持现值**（`maxDiffPixels 200`） | 阶段 23 已建守卫，升级必须走 §4.2 流程；Chromium 158 → 159 有整页漂移，不能顺手写成基线 |
| D110 | 覆盖补位范围 | 只做三条可稳定构造的缺口：Admin OAuth 三对话框、SSO 创建对话框内部滚动区、改绑确认页基线；**2FA / captcha 视觉不上收** | 2FA / captcha 需要夹具与 provider 条件，不造假 fixture |
| D111 | `AGENTS.md` 对齐 | 仅把 §7.3 / §7.3.4 的提交纪律改为引用 [Git 规范](../../standards/git.md) §3.1 / §3.2，其余条款不动 | 用户 2026-12-01 授权；消除与 Git 规范的双写漂移 |
| D112 | 本阶段不做 | 不做 Nuxt 5 / Vite 9、不升 i18n 10 语、不做 DataTable 卡片化、不拆 `lib/auth.ts`、不做多实例缓存、不改 OAuth web 回环默认、不做 2FA / captcha 视觉、不改 semantic-release / Docker 流程 | 保持阶段聚焦，容量 ≤8 大条目 / 15 小条目 |

## 3. 现状取证（2026-12-01）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| master 状态 | `af5226b` 全绿（Test / Docker / VitePress / TODO to Issue） | CI 记录 |
| PR #754（nuxt 4.7.0） | **draft**、`CONFLICTING`、落后 master 10 个提交；Test 3 个文件 / 10 个用例失败 | `gh pr view 754`、CI run 46650078541 |
| PR #771（vite 8.4.0） | open；Test 失败于 `coverage:check`（77.89% < 78.01、78.09% < 78.21） | CI run 46547412098 |
| PR #775（playwright-toolchain） | open；Test 31 秒内被 `quality:playwright-image` 拦截（镜像 1.65.0 vs 包 1.65.1） | CI run 46631868565 |
| 覆盖率口径 | Vite 8.4 下 JSON 模块语句计数消失（−155 条，全部原本 100% 覆盖），非 JSON 源码覆盖无损 | 阶段 23 M4.1 逐文件比对 |
| 视觉基线 | 409 条视觉用例（M5 补 6 条后为 415，210 张自基线），采集于 chromium 1254（158.0.8127.18） | `tests/visual/__screenshots__/`、执行记录 §7 |
| 开放 issue | 仅 #114（交流群，非开发事项） | `gh issue list` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 覆盖率口径与基线对齐 | 2 | 排除 JSON、重算基线、口径入规范 |
| M2 | Nuxt 4.7.0 迁移收尾 | 3 | rebase 解冲突、3 个 spec 改 DOM 断言、合并与冒烟 |
| M3 | Vite 8.4.0 合并与回归 | 2 | 复测覆盖率与构建、合并与冒烟 |
| M4 | Playwright 1.65.1 与视觉基线重采 | 2 | 三件同批升级、415 条重采与逐项归因 |
| M5 | 测试与视觉覆盖补位 | 3 | Admin OAuth 三对话框、长表单滚动区、改绑确认页 |
| M6 | 治理收尾与阶段收口 | 3 | Mergify 机检、`AGENTS.md` 对齐、归档收口 |

## 5. 容量基线

- **commits 14–20 / files 30–45 / 行 400–900**；渲染产物（`pnpm-lock.yaml`、415 张基线 PNG）不计入行数但必须与代码同提交。
- 单小条目 ≤10 文件 / 800 行；M4.2 的基线重采单独成提交，便于回退。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M6.1 / M6.2 与 M5 可并行 → M6.3。

- M1 先行：否则 M2/M3 的 Test 会卡在 `coverage:check`。
- M2 依赖 M1；M3 在 M2 合并后 rebase（Nuxt 4.7 自带 Vite 8.4，若 #771 变空则直接关闭）。
- M4 与 M5 只动视觉与测试，可与 M6.1/M6.2 并行。
- M6.3 收口依赖全部条目结论。

## 7. 不做什么

- 不升 Nuxt 5 / Vite 9，不做跨 major 迁移。
- 不做 i18n 10 语翻译与母语审校、Admin 数据表卡片化、`lib/auth.ts` 拆分、多实例缓存。
- 不改 OAuth web http 回环默认、不做 2FA / captcha 视觉、不改 semantic-release / Docker 发布流程。
- 不为过门禁删除或放宽任何既有断言。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 415 条基线重采耗时超单轮 | 按「先跑自基线得到实际图 → 逐项归因 → 再 update」的顺序，必要时拆两次提交；漂移归因噪声记入报告 |
| Nuxt 4.7 渲染变化导致视觉大面积漂移 | 先只看 `-diff.png` 的结构性差异；整页字体 / 反锯齿类漂移与结构调整分开处理，结构调整必须走代码修复而非重采 |
| 排除 JSON 后分母骤降、基线需上调 | 同步核对覆盖绝对数（covered 只增不减）与 `GLOBAL_HARD_FLOOR`，并在规范里写清「百分比基线随分母变化」的复算方法 |
| #754 rebase 锁文件冲突 | 以 master 锁文件为基准重生成，保留 `@nuxt/test-utils` 4.1.0 精确锁定与 cross-spawn 7.1.2 |

## 9. 里程碑与验收

- M1：`pnpm test:coverage` + `coverage:check` 在全量套件上通过；规范写明排除范围与复算方法。
- M2：PR #754 的 `Test` + `Visual Regression` 双绿并合入，master 冒烟（build / test / visual）通过。
- M3：PR #771 有明确结论（合并或关闭），master 覆盖率与构建无回归。
- M4：`@playwright/test` / `playwright-core` / 镜像三件一致；415 条基线全绿并附逐项归因记录。
- M5：三条缺口的测试 / 基线落地，覆盖率与视觉矩阵相应更新。
- M6：`AGENTS.md` 与 Git 规范单点一致；Mergify check 名机检接入 `Test`；阶段 24 归档与收口记录完成。
