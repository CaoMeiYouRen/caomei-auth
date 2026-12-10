# 2026-12-02 阶段 24 收口记录：依赖收敛、Nuxt 4.7 迁移与覆盖补位

> **状态**：本地收口（CI 待推送复核）。
> **归档**：[todo-archive-phases-24](../../plan/archive/todo-archive-phases-24.md)、[roadmap-phases-24](../../plan/archive/roadmap-phases-24.md)；执行过程见 [执行记录](./2026-12-02-phase24-execution.md)。

## 1. 交付结论

| 大条目 | 结论 | 提交 |
| :--- | :--- | :--- |
| M1 覆盖率口径与基线对齐 | 已闭环 | `b18f19a`、`a29c44c` |
| M2 Nuxt 4.7.0 迁移收尾 | 已闭环（PR #754 待关闭） | `f307d3f`、`ae1178d`、`99150cc` |
| M3 Vite 8.4.0 合并与回归 | 已闭环（PR #771 待关闭） | `eea5251` |
| M4 Playwright 1.65.1 与基线重采 | 已闭环（PR #775 待关闭） | `9dc3225`、`c9d4960` |
| M5 测试与视觉覆盖补位 | 已闭环 | `7944962`、`2e0af09` |
| M6 治理收尾与阶段收口 | 已闭环 | `ce73ae3`、`c95c33f`、`07e1c73`、`f87ebc0`、收口提交 |

## 2. 质量门（本地）

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm lint` / `lint:css` / `lint:md:check` | 通过（ESLint 0 error，28 warning 均为既存） |
| `pnpm typecheck` | 通过 |
| `pnpm test` | 245 文件 / **1849** 用例通过 |
| `pnpm test:coverage` + `coverage:check` | statements 79.35%（7504/9456）/ branches 67.25% / functions 72.30% / lines 79.52%；pages 70.13%、plugins 92.05%、关键页面 2/2 |
| `pnpm test:visual` | **415/415**（`mcr.microsoft.com/playwright:v1.65.1-noble`，chromium 1255） |
| `pnpm build` | 通过（Nitro 68.79 MB） |
| `migration:check-imports` / `migration:check-budget` | 通过（入口 CSS +5.03%，上限 +10%） |
| `i18n:check` / `locale-paths:check` | 通过 |
| `lint:duplicate` | 3.73%（阈值 5%） |
| `ai:check` / `docs:anchors` / `planning:check` | 通过（锚点扫描 205 文件） |
| `quality:playwright-image` / `quality:actions-pinning` / `quality:mergify-checks` / `quality:file-size` | 通过 |

## 3. Review Gate 轮次

| 轮次 | 结论 | 主要内容 |
| :--- | :--- | :--- |
| R1 | Reject | `planning:check` 红灯；M3 未提交无复测；Mergify 守卫 fail-open（job id / 非 PR workflow）；夹具 `expiresAt` 不同构；基线舍入 |
| R2 | Reject | 审计列仍 `待审`；M4「不重采」与 D109 冲突；M4 三处状态矛盾；9 条 warning（舍入、409/415、基座版本表、`session` 未同步等） |
| R3 | Pass | R2 三个 blocker 的实体证据核实关闭；6 条 warning 在收口提交中一并修正（`R3 Pass` 与 §8 的 R3 行同批生效，M6 行在收口前保持「进行中」） |

审查记录：`artifacts/review-gate/2026-12-02-phase24-r{1,2,3}.md`（`artifacts/` 不入库）。

## 4. 关键事实

- 同一提交连跑两次覆盖率，`covered` 会有 ±1 波动（随机夹具分支）；基线取实测下界并留 2 条余量，避免门禁自身抖动（`a29c44c`）。
- 视觉全量在同一份基线上：负载均值 >20 时出现 9 条失败、<8 时 415/415 全绿；逐像素比对为 3–57 px 的反锯齿差异。高负载机器上的视觉失败先复跑再判定漂移。
- Playwright 1.65.1 升级只写回 7 张自基线（其余 203 张 update 后字节未变），归因见 [执行记录 §7](./2026-12-02-phase24-execution.md#7-m4playwright-1651)。
- `/channel-change/[id]` 不在路由白名单，视觉用例用夹具 token 签名登录；改成真实登录会让 Admin 日志基线随用例顺序漂移（测试规范已记录）。

## 5. 未覆盖边界

- **CI 未复核**：本轮全部提交只落本地；`Test` / `Visual Regression` 需推送后确认。
- **PR 需所有者关闭**：#754（nuxt 4.7）、#771（vite 8.4）、#775（playwright 1.65.1）的等价改动已在 `master`，合并会产生重复改动。
- **`.session` 不入库**：阶段态已同步到 `.session/current-task.yaml` 与 `runtime-state.json`。
- **本轮不做**：2FA / captcha 视觉、i18n 10 语、Admin 数据表卡片化、`lib/auth.ts` 拆分、多实例缓存、OAuth 回环默认值。
