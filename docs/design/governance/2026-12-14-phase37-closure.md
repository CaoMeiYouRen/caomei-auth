# 2026-12-14 阶段 37 收口：文档前门与任务分层

> **状态**：阶段 37 的 M1–M5 全部 11 个小条目已闭环，CI 在 `dc5048d3` 全绿，阶段于 2026-12-14 归档。
> **范围**：[阶段 37 范围登记](./2026-12-14-phase37-registration.md)（D197–D204）｜**研判**：[2026-12-13 文档前门研判](./2026-12-13-docs-front-door-triage.md)
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-37.md)｜[里程碑](../../plan/archive/roadmap-phases-37.md)｜[索引](../../plan/todo-archive.md)

## 1. 交付结论

- **M1 前门**：`README.md` / `README.en-US.md` 345 / 346 → 158 / 160 行；`docs/index.md` 46 → 20 行（部署 / 应用接入 / 登录配置 / 选型参考）；`getting-started` 282 → 147 行，完整 HTML 示例迁入 `app-integration` 并补 S256 PKCE；技术栈与命令迁入 `docs/development/`。
- **M2 导航与项目入口**：root nav 收敛为使用 / 部署 / 登录配置 / 开发 / 项目 + GitHub；「项目」纯下拉 7 项；en-US nav 不动；1440 / 390 视口实测无溢出。
- **M3 长页最短路径**：6 个长页页首加 ≤10 行任务入口块；FAQ 的 Node 版本改为 `engines` 口径，并同步部署概览 / Node.js 部署 / debug-build 的中英文。
- **M4 合同与门禁**：`docs/standards/documentation.md` 增补页面类型、预算、前门结构与内容去向；新增 `docs:front-door`（warning-only）+ 15 个单测，接入 CI Test。
- **M5 收口**：全量本地门禁通过；文件规模门禁补 `.husky` / `.session` / `artifacts` 忽略；归档、索引、roadmap、backlog 与 `.session` 同步。

## 2. 提交清单

| 条目 | 提交 |
| :--- | :--- |
| 阶段登记 | `f80a220a` |
| M1.1 | `ea45ad34` |
| M1.2 | `7ca2b9ae` |
| M1.3 | `cf066495` |
| M2.1 | `ad830316` |
| M2.2 | `abf6aff4` |
| M3.1 | `656e2e55` |
| M3.2 | `4701d840` |
| M4.1 | `586b7e67` |
| M4.2 | `f2eb2b22` |
| M5.1 | `677da9ab` |
| M5.2 | 收口提交 |

`git diff --shortstat f80a220a^..677da9ab` = **29 files / +1186 / −766**。

## 3. 质量门

| 门 | 结果 |
| :--- | :--- |
| `eslint` | 0 error / 23 既有 warning |
| `stylelint` | 0 问题 |
| `typecheck` | 通过 |
| `test` | 279 文件 / 2089 用例通过（250.77s） |
| `build` | 通过（Client 22.8s / Server 22.4s / Nitro 1m08s） |
| `lint:md` | 通过 |
| `docs:build` | 通过 |
| `docs:anchors` | 通过（304 文件） |
| `docs:front-door` | 通过（5 目标，warning-only） |
| `planning:check` | 通过 |
| `quality:file-size` | 通过（0 错误） |
| `i18n:check` / `locale-paths:check` | 通过 |
| `ai:check` / `audit:check` / `lint:duplicate` / `migration:check-budget` | 通过（重复率 4.17%） |
| `test:coverage` | 本地未跑（CI Test 已覆盖） |
| CI | **全绿**（`dc5048d3`：Test `49325304454` / Docker `49325304381` / Docs `49325304216` / TODO `49325304550` / CodeQL `49325301920`；Docker manifest 因阿里云 registry 两次 30 分钟超时，第 3 次重跑通过） |

## 4. Review Gate

| 条目 | 轮次与结论 |
| :--- | :--- |
| M1.1 | R1 Reject → R2 Pass |
| M1.2 | R1 Pass |
| M1.3 | R1 Reject → R2 Pass |
| M2.1 | R1 Pass |
| M2.2 | R1 Pass |
| M3.1 | R1 Pass → R2 Pass |
| M3.2 | R1 Reject → R2 Pass |
| M4.1 | R1 Reject → R2 Pass |
| M4.2 | R1 Pass → R2 Pass |
| M5.1 | R1 Reject → R2 Pass |
| M5.2 | R1 Reject → R2 Pass（收口提交） |

审计记录位于 gitignored 的 `artifacts/review-gate/2026-12-14-phase37-*.md`。

## 5. 偏差与决策

- **M1.2 首页入口措辞**：研判写「快速开始 / 应用集成」，实现为「部署 / 应用接入 / 登录配置 / 选型参考」；`getting-started` 作为应用接入入口并链到 `app-integration` 完整示例，规范与门禁按实现标签判定（M4.1 已对齐）。
- **M1.3 示例补 PKCE**：迁移时发现 better-auth 公开客户端强制 PKCE，原示例在任何配置下都跑不通；完整示例与既有 SPA 示例均补 S256 PKCE，并纠正创建应用字段与 FAQ 口径。
- **M3.2 范围小幅扩展**：按研判 §2 的「前门漂移」一并修正部署概览 / Node.js 部署 / debug-build 的 Node 版本，中英文同批同步，避免同一事实在四处漂移。
- **M5.1 插入修复**：`quality:file-size` 因本地 `.session` 探针误报，按 AGENTS §5.1.2「阻塞当前交付」补 `.husky` / `.session` / `artifacts` 忽略，未改阈值与基线。
- **容量偏差**：登记估算「commits 11–14 / files 约 20 / 净增 ≤300 行」；实际 12 个提交、29 个文件、+1186/−766（净增 420 行）。偏差来自 M4 未预估的门禁脚本（328 行）与单测（199 行）及收口文档，README 与 getting-started 的删减只抵消了一部分。
- **Docker manifest 重跑**：`dc5048d3` 的 Publish Docker Image 首次与第 2 次尝试都在推送阿里云 tag 时无进度直至 30 分钟超时（ghcr.io 的 tag 已成功），第 3 次重跑在 5 分钟内完成；属 registry 侧瞬时不可用，非 workflow 或代码缺陷。

## 6. 未覆盖边界

- `docs:front-door` 仍为 **warning-only**；切 `--strict` 前须关闭三组审计问题：顶层导航项计数（当前只查标签与项目链接）、复用 `check-doc-anchors` 的解析（reference-style 链接 / 未闭合围栏等边界）、复合禁用标题 / 列表标记 / GitHub 绝对直链的匹配。
- `docs/i18n/en-US/` 首页与 getting-started、app-integration、faq、docker、database 五个英文页按 D200 标为 **待同步**，未重译。
- 本地未跑 `test:coverage`（CI Test 已覆盖）；CI 已在 `dc5048d3` 全绿。
- issue #784（TODO-to-Issue 误报）与 #783（本源提案）未关闭；#784 的修复合入后关闭。
- 阶段 38 候选组合（#784、css-what override、昵称字符集、2FA 命名、站点可服务范围机检、manualSorting、SF-09）已登记但**未授权**。

## 7. 后续动作

1. 阶段 38 候选组合需用户授权后立项。
2. `docs:front-door` 的三组 strict 前置（顶层导航计数、解析复用、复合禁用标题 / 列表标记 / GitHub 直链）在下一阶段或独立分支收口。
3. `docs/i18n/en-US/` 的 6 个待同步页面按翻译批次处理。
