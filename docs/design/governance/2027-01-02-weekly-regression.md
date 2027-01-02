# 2027-01-02 周级回归与发布前检查（release-equivalent）

> **状态**：已完成，全部质量门通过；`HEAD=d5ea0dfe`（已包含 caomei-ui 1.9.2 升级提交与本地 SF-07 设计提交 `863ec8ec`），`origin/master=d5ea0dfe`，工作区干净。
> **触发**：用户 2027-01-02 指示 caomei-ui 1.9.2 下游升级完成后做发布前检查（周回归 / UI 审查 / 安全审查）；本次不发布（不打 tag、不触发 release / npm / Docker 发布类 workflow_dispatch）。
> **事实源**：`.github/workflows/regression-weekly.yml`、[规划规范](../../standards/planning.md)、[AGENTS §7.6](../../../AGENTS.md)；告警证据 `artifacts/security-audit/2027-01-02-alert-report.{md,json}`（gitignored）。

## 1. 范围与环境

- 分支 `master`，工作区干净；`git fetch` 后 `HEAD=origin/master=5daad86c..d5ea0dfe`（本地含 `863ec8ec` SF-07 设计文档与 `d5ea0dfe` caomei-ui 1.9.2 升级，均已推送，ahead/behind 0）。
- 按 `.github/workflows/regression-weekly.yml` 的 `Release-equivalent Regression` 与 `Security Alert Gate` / `Weekly Audit Reminder` 口径在本机逐项复现；Node 26.15.0、pnpm 11.17.0（CI 固定 26.15.1）。

## 2. 执行命令与结果

| 检查 | 命令 | 结果 |
| :--- | :--- | :--- |
| 依赖锁定 | `pnpm install --frozen-lockfile --offline` | 通过 |
| Lint JS/TS/Vue | `pnpm lint` | 通过：0 error / 23 既有 warning |
| Lint styles | `pnpm lint:css` | 通过 |
| Lint markdown | `pnpm lint:md:check` | 通过 |
| AI 治理 | `pnpm ai:check` | 通过（全局 skill 检查通过） |
| 规划文档 | `pnpm planning:check` | 通过 |
| 文件规模 | `pnpm quality:file-size` | 通过：0 error / 0 hint（阈值 600 行） |
| caomei-ui 导入守卫 | `pnpm migration:check-imports` | 通过（`useToast` / `useConfirm` 均显式 import） |
| i18n 治理 | `pnpm i18n:check` | 通过（17 语 / 含 test:i18n 5 文件 40 用例） |
| 路径守卫 | `pnpm locale-paths:check` | 通过：0 处（基线 0，扫描 174 文件） |
| 类型检查 | `pnpm typecheck` | 通过（Nuxt + vue-tsc docs） |
| 构建 | `pnpm build` | 通过：1m54s；client 10.21 MB / server 8.90 MB / Nitro 76.56 MB |
| 包体预算 | `pnpm migration:check-budget` | 通过：入口 CSS 399733 → 428733 B（+7.25%，上限 +10.00%）；入口 JS 735939 B（记录）；总 JS/CSS 4681301 / 1840601 B |
| 测试与覆盖率 | `pnpm test:coverage` | 通过：294 文件 / 2224 用例；Statements 80.79%（8228/10184）、Branches 69.74%（4927/7064）、Functions 74.76%（1603/2144）、Lines 80.96%（7975/9850） |
| 覆盖率门禁 | `pnpm coverage:check` | 通过：pages 73.54%（下限 40%）、plugins 97.89%（下限 40%）、关键页面 2/2 |
| 重复代码 | `pnpm lint:duplicate` | 通过：673 clones（jscpd） |
| 文档构建 | `pnpm docs:build` | 通过：54.29s |
| 文档锚点 / 前门 | `pnpm docs:anchors` / `pnpm docs:front-door` | 通过：锚点与链接扫描 381 文件；前门 warning-only 通过 |
| 质量 / 供应链守卫 | `pnpm quality:actions-pinning`、`pnpm quality:playwright-image`、`pnpm quality:mergify-checks` | 通过（写权限 workflow 均钉 SHA；Playwright 1.65.1 与镜像一致；Mergify 检查名一致） |
| 审计节奏 | `pnpm audit:check` / `node scripts/quality/check-audit-cadence.mjs --weekly` | 通过；周审计提示 `needsSecurityAudit=true`、`needsUiAudit=true`（见安全 / UI 审计记录） |
| 安全告警 | `node scripts/security/check-alerts.mjs --scope=weekly`（`GH_TOKEN`/`CODE_SCANNING_TOKEN`） | ✅ 通过：`passed=true`，blocking 0；total 54 = high 25（全部既有豁免）+ medium 22 + low 7；critical 0；staleExemptions 0 / configErrors 0 |
| 视觉 / UI | 见 [2027-01-02 UI 审计](./2027-01-02-ui-audit.md) | 通过：真实浏览器定向 `dialog-layers` 3 + `token-contract` 10 + UI-OBS-01 探针 2；CI Visual Regression 在本提交上 success |

## 3. CI 证据（HEAD `d5ea0dfe`）

| run | 工作流 | 结论 |
| :--- | :--- | :--- |
| [53287920839](https://github.com/CaoMeiYouRen/caomei-auth/actions/runs/53287920839) | Test（Test + Visual Regression） | completed / success（Test 10:59:59→11:09:01Z；Visual Regression 11:09:04→11:21:09Z） |
| [53287920797](https://github.com/CaoMeiYouRen/caomei-auth/actions/runs/53287920797) | Publish Docker Image（Security alert gate / Test / Build amd64 / arm64 / Publish multi-arch manifests / Deploy） | completed / success |
| [53287920782](https://github.com/CaoMeiYouRen/caomei-auth/actions/runs/53287920782) | Deploy VitePress site to Pages | completed / success |
| [53287920197](https://github.com/CaoMeiYouRen/caomei-auth/actions/runs/53287920197) | CodeQL | completed / success |
| 53288053170 / 53288063659 | Dependabot Updates | completed / success |

## 4. 发布预备（只读汇总，不触发发布）

- **上次发布**：GitHub Release / tag 最新为 `v1.23.0`（`2026-12-26T12:08:26Z`）；当前 `package.json` version `1.23.0`。
- **变更范围**：`v1.23.0..d5ea0dfe` 共 49 个提交（类型统计：feat 6 / fix 4 / docs 18 / test 5 / chore 16；无 `!` / `BREAKING CHANGE` / `Breaking-Review`）；包含阶段 42 全部交付、SF-03 / SF-06 / SF-10 实施与 SF-06 回滚、node-forge 1.5.0 / js-yaml 4.3.3 / ws 8.23.4 依赖安全修复、caomei-ui 1.9.1→1.9.2 升级、SF-07 设计文档、CI 修复与 Dependabot 小版本更新。
- **预期版本号**：按 Conventional Commits 与现有 semantic-release 配置，存在 `feat(security)` 新功能且无破坏性提交 → 预计 **minor**，下一版本 `1.24.0`（最终以 release workflow 的 semantic-release 计算为准；本次不触发 release）。
- **发布前置门禁核对**（release.yml 与 weekly 同等口径）：
  - 安全告警门禁：通过（0 critical / 0 未豁免 high / 22 medium + 7 low 非阻塞）；
  - 质量门：frozen-lockfile / lint / lint:css / i18n / locale-paths / typecheck / build / budget / file-size / test / docs 全部通过；
  - 审计证据：安全与 UI 周审计完成并更新 `audit-status`（本批审计提交后 `audit:release --strict` 通过）；视觉回归由 CI `Visual Regression` 通过；
  - 未触发 release / tag / npm / Docker 发布类 `workflow_dispatch`（`release.yml` push 触发已注释，仅 `workflow_dispatch` / 周六 schedule）。
- **下一版本 changelog 所需信息**：semantic-release 自动从 `fix` / `feat` 提交生成；发布说明可重点列出：
  - feat(security)：SF-03 默认关闭 SSO 属性直授管理员（`disabled` + allowlist / legacy 过渡）、SF-06 数据库 TLS 共享 helper / 兼容默认与回滚说明、SF-10 `/api` 默认隐藏版本与匿名 `includeDisabled` 限制；
  - fix(security)/fix(deps)：SF-06 默认收紧回滚（修复操作可用性）、node-forge 1.5.0、js-yaml 4.3.3 / ws 8.23.4、lru-cache 锁文件重复键修复；
  - chore(deps)：caomei-ui 1.9.2（含 UI-OBS-01 修复）、Vue / i18n / sentry 等 Dependabot 小版本更新；
  - docs：阶段 42 归档、SF-07 信封加密设计（待实施）、周回归 / 安全 / UI 审计记录。
  - 提醒：发布前需用户再次明确授权；发布后按 `audit-status` 与周审计继续复核豁免（tar / parse5 / domutils / Code Scanning #20）到期日 2027-03-31 / 2027-05-31。

## 5. 未覆盖边界

- 本机未运行固定容器全量 550 条像素视觉基线（本地 Chromium / 字体与容器存在差异），以同一提交的 CI Visual Regression success 为正式视觉证据；详见 UI 审计记录。
- 未执行真实发布流程、未打 tag、未触发 release / npm / Docker 发布类 workflow_dispatch。
