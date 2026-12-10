# 2026-12-01 阶段 23 收口记录：依赖与 CI 供应链治理

> **范围**：阶段 23「依赖与 CI 供应链治理」，2026-12-01 经用户选择方案 A 立项 → 2026-12-01 收口。
> **载体**：[阶段正文归档](../../plan/archive/todo-archive-phases-23.md)、[里程碑](../../plan/archive/roadmap-phases-23.md)、[范围登记](./2026-12-01-phase23-registration.md)、[M2 复盘](./2026-12-01-phase23-m2-dependabot-recap.md)、[M3 根因](./2026-12-01-phase23-m3-nuxt47-rootcause.md)、[M4 归因](./2026-12-01-phase23-m4-vite-attribution.md)。

## 1. 结果

| 大条目 | 状态 | 小条目 | 提交 |
| :--- | :--- | :--- | :--- |
| M1 Playwright 版本联动与事故收口 | 已闭环 | 3/3 | `d6bf0d2`、`374caa5`、`0acefe2`、`003bc8d` |
| M2 Dependabot 自动合并与分组治理 | 已闭环 | 3/3 | `9d4637e`、`2eecaea`、`b32cdd4` |
| M3 Nuxt 4.7.0 升级跟进 | **已阻塞** | 2/3 | `682c253`、`d20e0e5`、PR #754 `c9467de` |
| M4 Vite 8.4.0 与锁文件解析对齐 | 已闭环 | 2/2 | `682c253`、`e137f7e` |
| M5 GitHub Actions 供应链钉定 | 已闭环 | 2/2 | `a7f37ea` |
| M6 阶段收口 | 已闭环 | 2/2 | 收口提交 |

**容量偏差说明**：`682c253` 同时承载 M3.1 根因与 M4.1 归因两个小条目，属历史偏差（当时按「取证类」合并提交）；容量按各自大条目分别计入，总量不可直接相加。

**插队修复**（按 [AGENTS.md §5.1](../../../AGENTS.md) 的高风险安全项）：`8db28a2` 升级 cross-spawn 到 7.1.2，修复 critical 告警 #387（CVE-2026-137199，Windows 批处理命令注入），告警已转 `fixed`。

## 2. Review Gate 轮次

| 小条目 | 轮次与结论 | 主要问题 |
| :--- | :--- | :--- |
| M1.1 | R1 Pass | — |
| M1.2 | R1 Pass | — |
| M1.3 | R1 Reject → R2 Pass | 事故根因与 git 事实不符（`@playwright/test` 实为精确版本）、守卫注释未同步 |
| M2.1 | R1 Reject → R2 Pass | 事故根因与 git 事实不符（`@playwright/test` 实为精确版本） |
| M2.2 | R1 Reject → R2 Pass | 自动合并条件证据缺失；真实 PR 复核随后由 #775 回填 |
| M2.3 | R1 Reject → R2 Pass | 回滚演练需可独立复核 |
| M3.1 | R2 Reject → R3 Pass | M3 记录自相矛盾（「进行中」标题 vs 已证否的 `mockNuxtImport` 初判） |
| M3.2 | R2 Reject → R3 Pass | 同上；迁移 9 个 spec 后余 3 个转 draft |
| M3.3 | R2 Reject → R3 Pass | backlog 缺取消 draft 条件 |
| M4.1 | R1 Reject → R2 Pass | 覆盖率归因结论与验收口径未同步 |
| M4.2 | R2 Reject → R4 Pass | 状态预写「已闭环」、验收标准未在计划载体同步（R3 仅确认守卫与 M5，该口径块随收口补齐） |
| M5.1 | R2 Reject → R3 Pass | M5 状态预写「已闭环」 |
| M5.2 | R2 Reject → R3 Pass | 守卫 fail-open（`write-all` / 行注释 / 未声明权限漏检） |
| M6.1 | R4 Reject → R6 Pass | RG 记录区间压缩、`.session` 未同步、`backlog.md` 残留「进行中」 |
| M6.2 | R4 Reject → R6 Pass | 同上；M4.2 轮次标注与容量口径 |

## 3. 质量门（收口时本地全量）

| 检查 | 结果 |
| :--- | :--- |
| `pnpm lint` / `lint:css` / `lint:md:check` | 0 error（28 条存量 warning） |
| `pnpm typecheck` | 无输出 |
| `pnpm test` | 240 文件 / 1806 用例通过 |
| `pnpm test:coverage` + `coverage:check` | 78.23 / 65.29 / 68.95 / 78.44（covered 7519 / 4243 / 1357 / 7295），门禁通过 |
| `pnpm test:visual` | 409/409 通过（容器） |
| `pnpm build` | 通过（Σ 57.7 MB） |
| `migration:check-budget` | 入口 CSS +1.51%（上限 +10%） |
| `migration:check-imports` / `i18n:check` / `locale-paths:check` | 通过 |
| `lint:duplicate` | 445 clones（阈值内） |
| `ai:check` / `docs:anchors` / `planning:check` | 通过 |
| `quality:playwright-image` / `quality:actions-pinning` | 通过（新增两道供应链机检） |
| `security:alerts` | 通过（豁免 high 1，无阻断） |

## 4. 关键结论

1. **门禁 fail-open 是本次事故的决定性原因**：视觉回归在 PR 阶段确实执行并失败（#766、#758），但 Mergify 只读 `Test`；现已要求 `Test` + `Visual Regression` 双绿，工具链包与 Actions 升级改人工。
2. **版本载体必须由同一事实源驱动**：`@playwright/test` / `playwright-core` / 镜像 tag 三件同版本，由 `pnpm quality:playwright-image` 在 PR 阶段阻断；首个真实 PR #775 在 31 秒内被拦截。
3. **Nuxt 4.7 迁移已推进 9/12 个失败文件**：`$fetch` 全局按需安装使 `#build/fetch.mjs` mock 静默失效；余 3 个文件是 `NuxtLink` stub 匹配口径问题，转 PR draft，不为过门禁削弱断言。
4. **Vite 8.4 的覆盖率差额不是真实缺口**：−155 条语句全部来自 `*.json`（原本 100% 覆盖）；合入前需先落地「覆盖率统计排除 JSON」并重算基线。
5. **锁文件全量重建不可行**：`patchedDependencies` 与 `^4.1.0` 冲突 + 数百传递依赖漂移；改为精确锁定补丁包版本并显式说明 3 处解析收敛。

## 5. 未覆盖边界与后续

- M3.2 余 3 个 spec（backlog §3.2，PR #754 draft；取消 draft 条件已写明）。
- Playwright 1.65.1 / Chromium 1255 升级与 409 条基线重采（backlog §3.2）。
- 覆盖率统计排除 JSON（backlog §3.2，Vite 8.4 / Nuxt 4.7 合入前置）。
- Mergify 必备 check 名 ↔ workflow job 名机检、Dependabot 对 SHA-pin 的升级行为验证（backlog §3.2）。
- `AGENTS.md` §7.3 / §7.3.4 对齐仍待用户单独授权。
- 阶段 24 / 25 未授权，仅保留顺序：测试与视觉覆盖补位 → 安全凭据与会话收敛。
