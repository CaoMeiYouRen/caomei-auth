# 2026-12-26 周回归执行记录

> **触发**：用户 2026-12-26 要求执行周回归 / UI 审计 / 安全审计（阶段 42 8/8 本地交付后，HEAD `5976ee51`，本地领先 `origin/master` `8671b098` 15 个提交，未 push）。
> **方式**：按 `.github/workflows/regression-weekly.yml` 的 regression 与安全告警 job 步骤在本机逐项复现（不触发 workflow_dispatch / 推送 / 发布）；另参考最近一次 GitHub 定时周回归。
> **证据**：本机完整日志 `/tmp/opencode/p42-weekly-regression.log`（本机临时路径，非仓库内，不入库）；安全告警报告 `artifacts/security-audit/2026-12-26-alert-report.md` / `.json`（仓库 gitignored `artifacts/`）；审计提醒 `node scripts/quality/check-audit-cadence.mjs --weekly` 输出见 §3。

## 1. 执行环境

| 项 | 值 |
| :--- | :--- |
| HEAD | `5976ee51`（阶段 42 回填提交，授权 rebase 后等价提交；工作区干净） |
| origin/master | `8671b098`（本地未 push；领先 15 个提交，含并行 `33688986` axios 升级） |
| Node / pnpm | v26.13.1（本地）/ pnpm 11.17.0；CI workflow 固定 26.15.1 |
| 工作流模板 | `.github/workflows/regression-weekly.yml`（Release-equivalent Regression + Security Alert Gate + Weekly Audit Reminder） |

## 2. 本机回归结果（逐项真实执行）

| 步骤（workflow 对应） | 命令 | 结果 |
| :--- | :--- | :--- |
| Install dependencies | `pnpm i --frozen-lockfile --offline`（本机离线等价） | ✅ 通过 |
| Lint JS/TS/Vue | `pnpm run lint` | ✅ 0 error / 23 既有 warning |
| Lint styles | `pnpm run lint:css` | ✅ 通过 |
| Lint markdown | `pnpm run lint:md:check` | ✅ 通过 |
| AI governance | `pnpm run ai:check` | ✅ 通过 |
| Planning docs | `pnpm run planning:check` | ✅ 通过 |
| File size budget | `pnpm run quality:file-size` | ✅ 0 errors / 0 hints（阈值 600 行） |
| caomei-ui imports | `pnpm run migration:check-imports` | ✅ useToast / useConfirm 显式 import |
| i18n governance | `pnpm run i18n:check` | ✅ 17 语 / 1810 键、parity / provenance / fallback / source / hardcoded / lint:i18n / test:i18n（5 文件 / 40 用例）全通过 |
| Locale paths | `pnpm run locale-paths:check` | ✅ 0 处 / 基线 0 处 / 扫描 171 文件 |
| Typecheck | `pnpm run typecheck` | ✅ 通过 |
| Build | `pnpm run build` | ✅ 2m52s；client 10.19 MB / server 8.82 MB / Nitro 74.99 MB |
| Bundle budget | `pnpm run migration:check-budget` | ✅ 入口 CSS 399733 B → 428478 B（+7.19%，上限 +10%）；入口 JS 725148 B（记录） |
| Test with coverage | `pnpm run test:coverage` | ✅ **287 文件 / 2186 用例通过**；All files statements 80.56% / branches 69.28% / functions 74.51% / lines 80.73% |
| Coverage check | `pnpm run coverage:check` | ✅ 全局 80.57% / 69.29% / 74.52% / 80.73%；pages 73.54% ≥40%；plugins 97.89% ≥40%；关键页面 2/2 |
| Duplicate code | `pnpm run lint:duplicate` | ✅ 通过（jscpd 664 clones，总计 4.77% / 3.67%） |
| Build docs | `pnpm run docs:build` | ✅ 45.65s |
| Docs anchors | `pnpm run docs:anchors` | ✅ 369 文件 |
| Actions pinning / Mergify / Playwright image | `pnpm run quality:actions-pinning` / `quality:mergify-checks` / `quality:playwright-image` | ✅ 全部通过 |
| Audit cadence | `pnpm run audit:check` | ✅ 通过（执行时状态为 2026-12-20，无结构错误/逾期待更新） |
| 安全告警门禁（weekly scope） | `GH_TOKEN=… CODE_SCANNING_TOKEN=… node scripts/security/check-alerts.mjs --scope=weekly --report=… --json=…` | ✅ 通过：critical 0；high 25 全部豁免；medium 9 非阻塞；详情见 [2026-12-26 安全审计](./2026-12-26-security-audit.md) |

全部 22 个本地回归步骤退出码为 0（`/tmp/opencode/p42-weekly-regression.summary`）；安全告警门禁为另行列出的 `--scope=weekly` 单独执行项（已通过），两者合计覆盖 `regression-weekly.yml` 的 regression + security 两个 job。

## 3. GitHub 定时周回归与审计提醒

- 最近一次 GitHub **Weekly Regression**：run [`51782913972`](https://github.com/CaoMeiYouRen/caomei-auth/actions/runs/51782913972)（schedule，2026-12-25T12:10:36Z，head `8671b098`，conclusion **success**）。
- `node scripts/quality/check-audit-cadence.mjs --weekly`（2026-12-26）：`errors=[]`、`warnings=[]`、`overdue=false`；自 2026-12-20 起待审变更：安全敏感 25 文件、UI 影响 2 文件；工作流已生成 open issue **#789「审计追踪：周审计（安全 / UI）」**（本次审计执行后不回写/不关闭 GitHub issue，按流程留待推送与 workflow 刷新）。
- `origin/master`（`8671b098`）最近 push CI / 定时工作流（Test / Publish Docker / Deploy VitePress / CodeQL / Security Auto Fix / Weekly Regression）均 success；`Dependabot Updates` 失败为已知 domutils `security_update_not_possible` / dev 链噪声（未变）。

## 4. 未执行 / 环境差异与边界

- 未触发 `workflow_dispatch`、未 push、未发布（按用户 2026-12-26 规则）；因此 GitHub 端 Weekly Regression 最新证据仍是 `8671b098` 的定时运行，`5976ee51` 及后续提交的 CI 待用户授权推送后生成。
- 本地 `pnpm i --frozen-lockfile --offline` 与 workflow 的 `pnpm i --frozen-lockfile` 等价，且不访问 registry。
- 未构建 / 推送 Docker 镜像、未执行 semantic-release（回归工作流本身不包含这些步骤）。
- 未重跑固定容器全量 550 条像素视觉基线；本次 UI 审计使用真实浏览器定向验证（见 [2026-12-26 UI 审计](./2026-12-26-ui-audit.md)）。
- 本地 Node 为 v26.13.1（CI 固定 26.15.1），仅补丁差异；构建 / 测试 / 门禁均在同一提交树通过。
- 未读取 / 打印任何真实 secret、token 或生产数据。

## 5. 结论

- 周回归 **Pass**：全部本地质量门与安全告警门禁通过，无失败步骤；最近 GitHub 定时周回归 success。
- 覆盖范围与边界如上；无新增失败或需修复项。
