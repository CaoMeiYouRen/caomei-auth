# 阶段 24 归档：依赖收敛、Nuxt 4.7 迁移与覆盖补位

> 归档日期：2026-12-02；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-24](./roadmap-phases-24.md)，收口记录见 [2026-12-02-phase24-closure](../../design/governance/2026-12-02-phase24-closure.md)。

- **阶段**：阶段 24「依赖收敛、Nuxt 4.7 迁移与覆盖补位」/ 2026-12-01 经用户选择方案 A 立项 → 2026-12-02 本地收口（CI 待推送复核）
- **大条目**：M1 覆盖率口径与基线对齐（已闭环） / M2 Nuxt 4.7.0 迁移收尾（已闭环） / M3 Vite 8.4.0 合并与回归（已闭环） / M4 Playwright 1.65.1 与视觉基线重采（已闭环） / M5 测试与视觉覆盖补位（已闭环） / M6 治理收尾与阶段收口（已闭环）
- **提交清单**：M1 `b18f19a`；M2 `f307d3f`、`ae1178d`（+ 类型修复 `99150cc`）；M3 `eea5251`；M4 `9dc3225`、`c9d4960`；M5 `7944962`、`2e0af09`；M6 `ce73ae3`、`07e1c73`、`f87ebc0`、`a29c44c`、收口提交
- **质量门（本地）**：`lint`（0 error / 28 warning 均为既有）/ `lint:css` / `lint:md:check` / `typecheck` / `test`（245 文件 / 1849 用例）/ `test:coverage`（statements 79.35% / branches 67.25% / functions 72.30% / lines 79.52%，7504/4370/1423/7272）/ `coverage:check` / `test:visual`（415/415，Playwright 1.65.1 + chromium 1255 容器内）/ `build`（Nitro 68.79 MB）/ `migration:check-imports` / `migration:check-budget`（入口 CSS +5.03%，上限 +10%）/ `i18n:check` / `locale-paths:check` / `lint:duplicate`（3.73%）/ `ai:check` / `docs:anchors`/ `planning:check` / `quality:playwright-image` / `quality:actions-pinning` / `quality:mergify-checks` / `quality:file-size`
- **Review Gate**：R1 Reject → R2 Reject → R3 Pass（阶段共 3 轮，记录见 `artifacts/review-gate/2026-12-02-phase24-r{1,2,3}.md`，`artifacts/` 不入库）
- **未覆盖边界**：CI（`Test` / `Visual Regression`）需推送后复核；PR #754（nuxt 4.7）/ #771（vite 8.4）/ #775（playwright 1.65.1）的等价改动已落到 `master`，需所有者关闭而非合并；`.session` 为本地状态文件不入库

---

## 阶段 24：依赖收敛、Nuxt 4.7 迁移与覆盖补位（2026-12-01 登记）

_目标：把在途的三条依赖 PR（nuxt 4.7 / vite 8.4 / playwright 工具链）一次收敛，覆盖率口径改到可复算，补齐 Admin OAuth 对话框、长表单滚动区与改绑确认页三条覆盖缺口，并清掉 Mergify 机检与 `AGENTS.md` 两笔治理债。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 覆盖率口径与基线对齐 | 2/2 | 已闭环 | `b18f19a` | R1 Reject → R2 Reject → R3 Pass | 2 → 3 |
| M2 Nuxt 4.7.0 迁移收尾 | 3/3 | 已闭环 | `f307d3f`、`ae1178d` | R1 Reject → R2 Reject → R3 Pass | 3 → 4 |
| M3 Vite 8.4.0 合并与回归 | 2/2 | 已闭环 | `eea5251` | R1 Reject → R2 Reject → R3 Pass | 2 → 2 |
| M4 Playwright 1.65.1 与视觉基线重采 | 2/2 | 已闭环 | `9dc3225`、`c9d4960` | R1 Reject → R2 Reject → R3 Pass | 2–3 → 2 |
| M5 测试与视觉覆盖补位 | 3/3 | 已闭环 | `7944962`、`2e0af09` | R1 Reject → R2 Reject → R3 Pass | 3 → 4 |
| M6 治理收尾与阶段收口 | 3/3 | 已闭环 | `ce73ae3`、`07e1c73`、收口提交 | R1 Reject → R2 Reject → R3 Pass | 3 → 3 |

- **执行顺序**: M1 → M2 → M3 → M4；M5 与 M6.1 / M6.2 可与 M4 并行；M6.3 收口依赖全部结论。
- **执行进展（2026-12-02）**: M1–M5 与 M6.1 / M6.2 已完成，证据见 [阶段 24 执行记录](../../design/governance/2026-12-02-phase24-execution.md)；PR #754 / #771 的等价改动已直接落到 `master`，待所有者关闭对应 PR；CI 结果需推送后复核。
- **不做范围**: Nuxt 5 / Vite 9、i18n 10 语、Admin 数据表卡片化、`lib/auth.ts` 拆分、多实例缓存、OAuth web http 回环默认、2FA / captcha 视觉、semantic-release / Docker 发布流程改造。

### M1 覆盖率口径与基线对齐

- **目标**: 让工具链升级不再以「百分比回落」误伤覆盖率门禁。
- **优先级**: P1（阻塞 M2 / M3 的合并）。
- **范围**: `vitest.config.ts`、`scripts/quality/check-coverage.mjs`、`scripts/quality/coverage-baseline.json`、`docs/standards/testing.md`。
- **验收标准**: 覆盖率统计排除 `**/*.json`；排除后全量 `test:coverage` + `coverage:check` 通过；覆盖绝对数只增不减且不破 `GLOBAL_HARD_FLOOR`；规范写明排除范围与百分比复算方法。
- **不做什么**: 不下调门禁阈值、不删除模块下限、不为过门禁改动业务代码。
- **依赖**: 无。
- **交付物**: 配置与门禁脚本改动、基线重算、规范更新。
- **风险与缓解**: 分母骤降导致百分比上调 → 同步核对 covered 绝对数与硬下限，并在规范写清复算口径。

#### M1.1 覆盖率排除 JSON 并重算基线

- **目标**: 排除 JSON 模块后重算全局与模块覆盖率，门禁在全量套件上通过。
- **验收标准**: 同一提交上对比排除前后（JSON 语句 155 条全部 100% 覆盖）；`coverage:check` 通过；covered 绝对数不减。
- **交付物**: `vitest.config.ts`、`coverage-baseline.json`、比对记录。
- **依赖**: 无。

#### M1.2 覆盖率口径入规范

- **目标**: 把排除范围、复算方法与「基线随分母变化」的判定写进规范，避免下次升级再误判。
- **验收标准**: [测试规范](../../standards/testing.md) 的覆盖率条目写明 JSON 排除、绝对数校验与硬下限三件事，且不与门禁脚本描述冲突。
- **交付物**: 规范更新。
- **依赖**: M1.1。

### M2 Nuxt 4.7.0 迁移收尾

- **目标**: 把 PR #754 从 draft + 冲突推进到可合并。
- **优先级**: P1。
- **范围**: `pnpm-lock.yaml`、`tests/unit/components/app-footer.spec.ts`、`tests/unit/pages/login.spec.ts`、`tests/unit/components/admin/logs/login-events-panel.spec.ts`、PR 状态。
- **验收标准**: rebase 后锁文件冲突解决且保留 `@nuxt/test-utils` 4.1.0 与 cross-spawn 7.1.2；三个 spec 改 DOM 断言后全量 `test` / `typecheck` / `build` 通过；PR `Test` + `Visual Regression` 双绿并合入。
- **不做什么**: 不删用例、不放宽断言、不改测试环境到「不加载路由」的降级模式。
- **依赖**: M1。
- **交付物**: PR 修复提交、合并记录、根因记录补充。
- **风险与缓解**: 视觉漂移未知 → 先看结构差异，结构调整走代码修复而非重采。

#### M2.1 rebase 与依赖一致性复核

- **目标**: 解掉 `pnpm-lock.yaml` 冲突并确认补丁包版本一致。
- **验收标准**: rebase 到最新 master 无冲突；`--frozen-lockfile` 通过；`@nuxt/test-utils` 4.1.0 / cross-spawn 7.1.2 保留。
- **交付物**: rebase 提交。
- **依赖**: 无。

#### M2.2 三个 spec 改 DOM 断言

- **目标**: 把 `findAllComponents(NuxtLink)` 类断言改为 DOM 查询，语义不减弱。
- **验收标准**: app-footer / login / login-events-panel 三文件通过；断言仍覆盖链接文案与 href；全量 `test` 通过。
- **交付物**: 测试改动。
- **依赖**: M2.1。

#### M2.3 PR 合并与冒烟

- **目标**: 给 PR #754 结论并合入。
- **验收标准**: `Test` + `Visual Regression` 双绿；合并后 master `build` / `test` / `test:visual` 通过。
- **交付物**: PR 状态、冒烟记录。
- **依赖**: M2.2。

### M3 Vite 8.4.0 合并与回归

- **目标**: 给 PR #771 结论，并确认 Vite 8.4 在 master 上无回归。
- **优先级**: P2。
- **范围**: `pnpm-lock.yaml`、`package.json`、PR 状态。
- **验收标准**: rebase 后用 M1 的新口径复测覆盖率与构建；若 Nuxt 4.7 已携带同版本 Vite 则直接关闭 PR 并记录；master 冒烟通过。
- **不做什么**: 不为过门禁下调覆盖率基线；不顺手升级其它依赖。
- **依赖**: M1、M2（先 nuxt 后 vite，见 D108）。
- **交付物**: 复测记录、PR 结论。
- **风险与缓解**: 两条 PR 锁文件二次冲突 → 各自独立 rebase，不合并锁文件改动。

#### M3.1 rebase 复测覆盖率与构建

- **目标**: 在新口径下确认 Vite 8.4 无真实缺口。
- **验收标准**: `test:coverage` / `coverage:check` / `build` 通过；差额若仍存在需逐项归因。
- **交付物**: 复测记录。
- **依赖**: M1。

#### M3.2 PR 结论与合并冒烟

- **目标**: 合并或关闭 #771 并留痕。
- **验收标准**: 二选一结论 + 理由；master 冒烟通过。
- **交付物**: PR 状态、冒烟记录。
- **依赖**: M3.1。

### M4 Playwright 1.65.1 与视觉基线重采

- **目标**: 把工具链升到 1.65.1 并让 415 条视觉用例（210 张自基线）在新 Chromium 下可信。
- **优先级**: P2（工具链已落后一个补丁，且 #775 长期红）。
- **范围**: `package.json`、`pnpm-lock.yaml`、`.github/workflows/test.yml`、`tests/visual/__screenshots__/`、视觉文档。
- **验收标准**: 包 / `playwright-core` / 镜像三件一致且守卫通过；415 条视觉用例全绿；重采前后差异逐项归因（结构 / 字体 / 控件位置分开记录）。
- **不做什么**: 不改预算分级与允许清单的阈值（D109）；不把无法归因的整页漂移写进基线。
- **依赖**: 无（可与 M2 / M3 并行准备，但需在 M2 合并后提交避免基线冲突）。
- **交付物**: 依赖与镜像升级、基线重采提交、归因记录。
- **风险与缓解**: 重采耗时 → 分两次提交（升级 + 归因概述、基线与清单）；漂移噪声 → 先比对 `-diff.png` 再决定是否重采。

#### M4.1 三件同批升级

- **目标**: `@playwright/test` / `playwright-core` / 镜像 tag 一起升到 1.65.1。
- **验收标准**: `pnpm quality:playwright-image` 通过；容器内可启动浏览器。
- **交付物**: 依赖、锁文件、`test.yml`。
- **依赖**: 无。

#### M4.2 415 条视觉用例的基线重采与归因

- **目标**: 在新 Chromium 下重采并说明每一类差异。
- **验收标准**: `pnpm test:visual` 415/415 通过（210 张自基线）；`pnpm test:visual:update` 后必须再跑一次不带 update 的 verify；归因记录进入视觉基座文档。
- **交付物**: 基线 PNG、清单更新、归因记录。
- **依赖**: M4.1。

### M5 测试与视觉覆盖补位

- **目标**: 补三条已确认的覆盖缺口，回收覆盖率摊薄并消除视觉盲区。
- **优先级**: P2。
- **范围**: `components/admin/oauth/*.vue` 对应测试、SSO 创建对话框视觉、`/channel-change/[id]` 基线。
- **验收标准**: 三个对话框组件测试覆盖打开 / 校验 / 提交 / 关闭；长表单滚动区与改绑确认页基线入库且通过；覆盖率与视觉矩阵同步更新。
- **不做什么**: 不做 2FA / captcha 视觉（D110）；不造假夹具。
- **依赖**: 无。
- **交付物**: 测试、基线、文档更新。
- **风险与缓解**: 对话框内部滚动位置不稳定 → 固定滚动锚点并在断言中校验；基线漂移 → 与 M4 的重采合并成同一次容器运行。

#### M5.1 Admin OAuth 三个对话框组件测试

- **目标**: 覆盖 create / api-docs / application-secret 三个对话框的交互与边界。
- **验收标准**: 三文件新增测试；`pages` 覆盖率不低于现值，对话框语句覆盖显著提升。
- **交付物**: 组件测试。
- **依赖**: 无。

#### M5.2 长表单内部滚动区视觉

- **目标**: 让 SSO 创建对话框的内部滚动段进入视觉矩阵。
- **验收标准**: 滚动到 OIDC / SAML / 属性映射分段后截图（浅色 + 暗色或按预算取舍）；基线入库。
- **交付物**: 视觉用例与基线。
- **依赖**: M4.2（同批容器运行）。

#### M5.3 改绑确认页基线

- **目标**: 补 `/channel-change/[id]` 的桌面 / 移动 / 暗色基线。
- **验收标准**: 三种视口基线入库；页面级无横向溢出断言。
- **交付物**: 视觉用例与基线。
- **依赖**: M4.2。

### M6 治理收尾与阶段收口

- **目标**: 清掉两笔治理债并按规范归档。
- **优先级**: P1（收口门禁）。
- **范围**: `.github/mergify.yml` 与 workflow 校验脚本、`AGENTS.md` §7.3 / §7.3.4、`docs/plan/`、`.session/`。
- **验收标准**: Mergify 引用的 check 名与 workflow job 名机检通过并接入 `Test`；`AGENTS.md` 两处改为引用 Git 规范且不重复定义；归档、索引、roadmap、backlog、`.session` 全部同步。
- **不做什么**: 不改写 `completed-work.md` 正文；不扩大 `AGENTS.md` 改动面。
- **依赖**: M1–M5。
- **交付物**: 机检脚本、`AGENTS.md` 修订、归档分片、收口记录。
- **风险与缓解**: 归档遗漏 → 收口前跑 `pnpm planning:check` 与 `docs:anchors`。

#### M6.1 Mergify 必备 check 名机检

- **目标**: 防止 job 改名让自动合并静默停摆。
- **验收标准**: 新增机检断言 `mergify.yml` 引用的 check 名在 workflow 中作为 job 名存在；失败时非零退出；接入 `Test`；含正反用例。
- **交付物**: 机检脚本、单测、CI 接入。
- **依赖**: 无。

#### M6.2 `AGENTS.md` §7.3 / §7.3.4 对齐

- **目标**: 删除与 Git 规范重复的提交纪律定义，改为单点引用。
- **验收标准**: 两节改为引用 [Git 规范](../../standards/git.md) §3.1 / §3.2；`pnpm ai:check` 通过；无其它条款改动。
- **交付物**: `AGENTS.md` 修订。
- **依赖**: 用户授权（2026-12-01 已获）。

#### M6.3 归档与收口记录

- **目标**: 按规范归档并把阶段态同步到全部载体。
- **验收标准**: `pnpm planning:check` 通过；索引覆盖全部分片且倒序；收口记录含门禁结果、RG 轮次与未覆盖边界；`.session` 同步。
- **交付物**: 归档分片、索引行、收口记录。
- **依赖**: M1–M5 与 M6.1 / M6.2。
