# 2026-12-17 阶段 39 收口：英文文档优化（文档国际化第 2 期）

> **状态**：阶段 39 的 M1–M6 全部 15 个小条目已闭环，CI 在 `6df5d53b` 全绿，阶段于 2026-12-17 归档。
> **范围**：[阶段 39 范围登记](./2026-12-16-phase39-registration.md)（D215–D223）
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-39.md)｜[里程碑](../../plan/archive/roadmap-phases-39.md)｜[索引](../../plan/todo-archive.md)｜[全量门禁证据](./2026-12-17-phase39-gates.md)

## 1. 交付结论

- **M1 英文待同步修正**：英文首页对齐中文任务入口；getting-started 改为应用接入最短路径并补 S256 PKCE 流程；FAQ 补主题索引并将 Node.js 版本对齐 `package.json` `engines`；docker / database / app-integration 补页首任务入口、完整 HTML 单文件示例与移动端 PKCE FAQ；`translation.md` §5 的 6 条 pending 全部清零。
- **M2 基础登录配置英文翻译**：`docs/i18n/en-US/login-config/` 交付总览、匿名、邮箱、短信 4 篇英文文档，与中文源逐段同构并保留 `zh-source`（短信源页 840 行单页成组）。
- **M3 社交登录配置英文翻译**：`docs/i18n/en-US/login-config/social/` 交付 GitHub / Google / Microsoft / Apple / Twitter / Discord / Facebook / 微博 / QQ / 微信 / 抖音 11 篇，回调域 / scope / 环境变量 / 控制台步骤与中文源一致。
- **M4 api 英文翻译**：`docs/i18n/en-US/api/` 交付概览 / 认证 / 用户 / OAuth / 文件 / 管理员 6 篇，保持端点路径、参数、示例、状态码与 SSO 凭据脱敏口径（管理员源页 999 行单页成组）。
- **M5 英文站接入与门禁**：en-US nav 增 Login configuration / API，侧栏补 6 组 37 链接（只列已翻译页）；`translation.md` §1 范围、§5 台账 21 行、§7 页面映射 21 行与 `documentation.md` §6 同步；清理英文页与 `README.en-US.md` 指向已翻译页的中文旧链接；`docs:anchors` / `docs:build` / `docs:front-door`（warning-only）与 1440 / 390 浏览器核验通过。
- **M6 收口**：全量本地门禁通过；master CI 在 `6df5d53b` 全绿；阶段正文、索引、roadmap、backlog、收口记录与 `.session` 同步。

## 2. 提交清单

| 条目 | 提交 |
| :--- | :--- |
| 阶段登记 | `289bcbec` |
| M1.1 / M1.2 | `58276702` / `903995a3` |
| M2.1 / M2.2 / M2.3 | `ecdcea90` / `894db033` / `ce56c6a5` |
| M3.1 / M3.2 / M3.3 / M3.4 | `2de8109b` / `b0eab1fd` / `31651ce0` / `fe993261` |
| M4.1 / M4.2 / M4.3 | `f3d4e8af` / `9d9a2aa8` / `d61bbbc4` |
| M5.1 | `ca50edef` |
| M6.1 | `6df5d53b` |
| M6.2 | 收口提交（含门禁证据 CI 回填） |

`git diff --shortstat 289bcbec^..6df5d53b` = **38 files / +8110 / −231**（英文文档 37 页、en-US 导航 / 侧栏、台账 / 规范与规划同步；不含收口提交文档与 `.session`）。

## 3. 质量门

| 门 | 结果 |
| :--- | :--- |
| `eslint` | 0 error / 23 既有 warning；`lint:md:check` 通过 |
| `stylelint` | 0 error |
| `typecheck` | 通过（`nuxt typecheck` + `typecheck:docs`） |
| `test` | 280 文件 / 2136 用例通过 |
| `test:coverage` | Statements 79.96% / Branches 68.65% / Functions 73.65% / Lines 80.11%；`coverage:check` 通过（79.97 / 68.65 / 73.66 / 80.11） |
| `build` | 通过（Client 9.84 MB / gzip 3.73 MB；Nitro 71.51 MB） |
| `migration:check-budget` / `migration:check-imports` | 通过（入口 CSS +6.87%，上限 +10.00%；迁移守卫通过） |
| `i18n:check` / `test:i18n` | 通过（13 语启用 / 4 语停用占位；每语 18 模块 1810 键；`test:i18n` 5 文件 52 用例） |
| `locale-paths:check` | 通过（0 处，扫描 172 文件） |
| `lint:duplicate` | 通过（4.78% / 648 clones，阈值 5；增长来自英文文档示例代码块） |
| `docs:build` / `docs:anchors` | 通过（VitePress 33.36s；锚点与链接 333 文件） |
| `docs:front-door` | 通过（warning-only，检查 5 个目标无告警） |
| 定向测试 | 4 文件 / 63 用例通过（`i18n-page-map` / `doc-anchors` / `check-docs-front-door` / `locale-paths`） |
| 浏览器核验 | Chromium 1440 / 390：en-US nav 6 项、侧栏 6 组 37 链接、语言切换 `/en-US/api/oauth` ↔ `/docs/api/oauth` 往返正确、无横向溢出；截图见 gitignored `artifacts/phase39-m5-1/` |
| `planning:check` / `ai:check` / `audit:check` | 通过 |
| 安全告警门禁 | 本地通过（已豁免 high 22 个，非阻塞 medium 5 个；CI Publish Docker 同样通过） |
| CI | **全绿**（`6df5d53b`：Test `49843615083` / Publish Docker `49843615033` / Deploy VitePress `49843614948` / Run TODO `49843614852` / CodeQL `49843610414`） |

## 4. Review Gate

| 条目 | 轮次与结论 |
| :--- | :--- |
| M1.1 | R1 Pass |
| M1.2 | R1 Pass |
| M2.1 | R1 Pass |
| M2.2 | R1 Pass |
| M2.3 | R1 Pass |
| M3.1 | R1 Pass |
| M3.2 | R1 Pass |
| M3.3 | R1 Pass |
| M3.4 | R1 Pass |
| M4.1 | R1 Pass |
| M4.2 | R1 Pass |
| M4.3 | R1 Pass |
| M5.1 | R1 Reject → R2 Pass |
| M6.1 | R1 Pass |
| M6.2 | R1 Pass（收口提交） |

## 5. 偏差与决策

- **页面映射随条目落地**：`docs:anchors` 要求每个英文页都有映射，21 行映射随 M2–M4 各翻译条目分批登记，M5.1 统一接入导航并复核 37 页覆盖与 section 声明。
- **M5.1 首轮 Review Reject**：en-US 侧栏 Social login 漏列已翻译页 Facebook，R1 退回后补入并复验 37 链接（1440 / 390）；同时修正 `documentation.md` §6 分组罗列。
- **链接一致性清理**：前序 M4.2 / M4.3 Review 指出已翻译页仍留中文 `/docs/api` 旧链接；M5.1 一并清理英文页与 `README.en-US.md` 的中文旧链接（提交 11 文件 / +77/−18，略超 10 文件建议，均为 1 行级清理）。
- **M6 回填合并**：CI 在 `6df5d53b` 全绿后将门禁证据 CI 行回填与阶段归档、收口记录放在同一收口提交（未单列回填提交）。
- **安全告警门禁与推送**：以 `gh auth token` 提供 `GH_TOKEN` 在本地通过安全告警门禁后推送 master（`3a3b7208..6df5d53b`），token 未写入仓库；推送触发 Publish Docker Image 与其余 master 工作流。
- **覆盖率与重复率口径**：`test:coverage` 79.96 / 68.65 / 73.65 / 80.11 与 `coverage:check` 79.97 / 68.65 / 73.66 / 80.11 的 0.01–0.02 差异为既有计数时点行为；`lint:duplicate` 4.78% 低于阈值 5，新增重复来自英文文档示例代码块。
- **中文侧栏既有漏列 Facebook**：D217 限定仅改英文 nav / sidebar，本轮未修改中文侧栏；登记为既有问题留待后续评估。

## 6. 未覆盖边界

- 英文译文为机器翻译 + 术语表 / 人工抽检（D220），未做母语审校。
- `docs/deployment/integrations/` 5 篇与 `docs/design/**`、`docs/plan/**`、`docs/standards/**`、`docs/archive/**`、`docs/development/**` 保持中文单语；hreflang / sitemap 未做。
- `docs:front-door` 保持 warning-only，未切 `--strict`（D221）。
- UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH）未启动（D215 拆为后续阶段，需用户授权后登记，不提前占号）。
- 旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）保留 backlog；中文侧栏漏列 Facebook 留待后续。
- 浏览器核验在本地 `vitepress preview` + Chromium 完成；线上部署由 CI Deploy VitePress 验证。

## 7. 后续动作

1. UI 语言面第二轮 4 语作为下一阶段优先候选，待用户授权后按规划规范登记（不提前占号）。
2. 英文文档长期边界：如需继续，评估 `deployment/integrations/` 5 篇与 hreflang / sitemap。
3. 旧候选组合 5 项保留 backlog，按优先级重新评估；若需英文译文母语审校，可按页抽检。
4. `docs:front-door` 切 `--strict` 条件按规范另行评估。
