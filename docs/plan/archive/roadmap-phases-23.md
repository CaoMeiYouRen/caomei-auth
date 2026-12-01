# 阶段 23 里程碑：依赖与 CI 供应链治理

> 归档日期：2026-12-01；阶段正文见 [todo-archive-phases-23](./todo-archive-phases-23.md)，收口记录见 [2026-12-01-phase23-closure](../../design/governance/2026-12-01-phase23-closure.md)。

## 里程碑概览

| 大条目 | 交付 | 提交 |
| :--- | :--- | :--- |
| M1 Playwright 版本联动与事故收口 | 回退 `@playwright/test` 到 1.65.0 恢复视觉门禁；`pnpm quality:playwright-image` 机检「包版本 / `playwright-core` / 镜像 tag」三件同版本并在 Test 任务阻断；视觉基座 §4.2 写明升级与回滚流程 | `d6bf0d2`、`374caa5`、`0acefe2`、`003bc8d` |
| M2 Dependabot 自动合并与分组治理 | 复盘确认视觉门禁在 PR 阶段已执行并失败、旧规则只读 `Test`；规则补 `Visual Regression` 双绿、`-draft`、排除 `semver-major`、工具链与 Actions 双条件排除；Git 规范新增分级表与失败即停 / 回滚口径；首个真实 PR #775 31 秒被守卫拦截 | `9d4637e`、`2eecaea`、`b32cdd4` |
| M3 Nuxt 4.7.0 升级跟进（**已阻塞**） | 定位 `$fetch` 全局按需安装导致 `#build/fetch.mjs` mock 失效，9 个 spec 迁移后失败文件 13 → 3；余 3 个 `NuxtLink` stub 断言问题转 PR #754 draft + backlog | `682c253`、`d20e0e5`、PR #754 `c9467de` |
| M4 Vite 8.4.0 与锁文件解析对齐 | 覆盖率差额归因为 JSON 模块语句计数（−155 条，非真实缺口）；锁文件改为消除「重建即失败」的补丁冲突（`@nuxt/test-utils` 精确 4.1.0），冷装与 `--frozen-lockfile` 复验 | `682c253`、`e137f7e` |
| M5 GitHub Actions 供应链钉定 | 8 个写权限 workflow 的 51 处远程 `uses:` 全部钉 40 位 SHA + 版本注释；`pnpm quality:actions-pinning` 文件粒度 fail closed（未声明权限 / `write-all` / 行注释均纳入）接入 Test | `a7f37ea` |
| M6 阶段收口 | 归档、索引、roadmap、backlog、`.session` 同步与收口记录 | 收口提交 |

## 指标

| 指标 | 阶段 22 收口 | 阶段 23 收口 | 说明 |
| :--- | :--- | :--- | :--- |
| 单测文件 / 用例 | 234 / 1738 | 240 / 1806 | 新增 `check-actions-pinning` 19 例、`todo-workflow` 断言升级、依赖修复相关用例 |
| 全局覆盖率 | 78.08 / 64.74 / 68.66 / 78.29 | 78.23 / 65.29 / 68.95 / 78.44 | 未改动分母口径；Vite 8.4 的 JSON 计数差异待「覆盖率排除 JSON」落地后统一 |
| 视觉用例 | 409 | 409 | 未新增基线，未重采 |
| 供应链门禁 | 镜像联动（阶段 23 内新增） | 镜像联动 + Actions SHA 钉定 | 两道机检均在 `Test` 任务内执行 |
| 重复代码 / 安全告警 | 445 clones / 豁免 high 1 | 445 clones / 豁免 high 1，无阻断 | `lint:duplicate`、`security:alerts` 均通过 |

## 遗留与下一步

- **M3 阻塞项**：PR #754 draft，余 3 个 spec 改用 DOM 断言后可取消 draft（backlog §3.2）。
- **Vite 8.4 / Nuxt 4.7 合入前置**：先把覆盖率统计的 JSON 排除落地，再用新基线合入（M4 记录 §4）。
- **Playwright 1.65.1 + Chromium 1255**：需单独窗口升级镜像并全量重采 409 条基线。
- **Mergify 必备 check 名机检**、**Dependabot SHA 升级行为验证** 已登记 backlog。
