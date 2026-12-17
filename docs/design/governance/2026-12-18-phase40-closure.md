# 2026-12-18 阶段 40 收口：UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）

> **状态**：阶段 40 的 M1–M5 全部 15 个小条目已闭环，CI 在 `a22109db` 全绿，阶段于 2026-12-18 归档。
> **范围**：[阶段 40 范围登记](./2026-12-17-phase40-registration.md)（D224–D232）
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-40.md)｜[里程碑](../../plan/archive/roadmap-phases-40.md)｜[索引](../../plan/todo-archive.md)｜[就绪度验收](./2026-12-18-phase40-readiness.md)｜[全量门禁证据](./2026-12-18-phase40-gates.md)

## 1. 交付结论

- **M1 it-IT 翻译与启用**：18 模块 / 1810 键按 core / business / admin 三批交付，术语表新增 Italiano 列与 tu / 祈使动作 / 意大利语拼写规则；以 `ui-ready`（不索引）启用并登记 provenance，语言面到 14 语启用。
- **M2 nl-NL 翻译与启用**：18 模块 / 1810 键三批交付，术语表新增 Nederlands 列与 je / 不定式动作 / 荷兰语拼写规则；以 `ui-ready` 启用，语言面到 15 语启用。
- **M3 pl-PL 翻译与启用**：18 模块 / 1810 键三批交付，术语表新增 Polski 列与 ty / 祈使动作 / 波兰语拼写规则；以 `ui-ready` 启用，语言面到 16 语启用。
- **M4 th-TH 翻译与启用**：18 模块 / 1810 键三批交付，术语表新增 ไทย (th-TH) 列与泰语 UI 风格规则；以 `ui-ready` 启用，17 个语言码全部启用、无停用占位。
- **M5 就绪度与收口**：17 语切换器 / loader / 邮件表 / fallback / noindex / SEO / caomei-ui 注册一致；新增 4 新语 390 / 1440 溢出与 noindex 矩阵（48 例，全阶段溢出 108 例、全量视觉 550 例通过）；全量门禁通过；归档、索引、roadmap、backlog 与 `.session` 同步。

## 2. 提交清单

| 条目 | 提交 |
| :--- | :--- |
| 阶段登记 | `4ff6d5d8` |
| M1.1 / M1.2 / M1.3 | `22fbaf58` / `34db7c94` / `f560a4e7` |
| M2.1 / M2.2 / M2.3 | `f8051200` / `fee26095` / `e7182a1b` |
| M3.1 / M3.2 / M3.3 | `8360b2cb` / `407bdbe5` / `891b8d03` |
| M4.1 / M4.2 / M4.3 | `482a9d2a` / `a2ba3e13` / `5933dee2` |
| M5.1 | `cf899a3f` |
| M5.2 | `a22109db`（CI 回填随 M5.3 收口提交） |
| M5.3 | 收口提交 |

`git diff --shortstat 4ff6d5d8^..a22109db` = **96 files / +7924 / −7385**（4 语 × 18 模块译文、启用联动、测试与文档；不含收口提交文档）。

## 3. 质量门

| 门 | 结果 |
| :--- | :--- |
| `eslint` | 0 error / 23 既有 warning；`lint:md:check` 通过 |
| `stylelint` | 0 error |
| `typecheck` | 通过（`nuxt typecheck` + `typecheck:docs`） |
| `test` | 280 文件 / 2132 用例通过 |
| `test:coverage` | Statements 79.97% / Branches 68.66% / Functions 73.58% / Lines 80.11% |
| `build` | 通过（Client 10.18 MB / gzip 3.82 MB；Server 8.81 MB；Nitro 72.08 MB） |
| `migration:check-budget` / `migration:check-imports` | 通过（入口 CSS +6.87%，上限 +10.00%；迁移守卫通过） |
| `i18n:check` / `test:i18n` | 通过（17 语全部启用 / 无停用占位；每语 18 模块 1810 键；`test:i18n` 5 文件 40 用例） |
| `locale-paths:check` | 通过（0 处，扫描 172 文件） |
| `lint:duplicate` | 通过（4.87% / 659 clones，阈值 5） |
| `docs:build` / `docs:anchors` | 通过（VitePress 38.91s；锚点与链接 342 文件） |
| `planning:check` / `ai:check` / `audit:check` | 通过 |
| 视觉定向 | `localized-overflow` 108/108（2.9m）；`localized-core` 14/14（17 语切换） |
| 视觉全量 | 固定 Playwright v1.65.1-noble 容器内 **550 passed**（15.0m） |
| 安全告警门禁 | 本地通过（已豁免 high 22 个，非阻塞 medium 5 个） |
| CI | **全绿**（`a22109db`：Test `50109685413` / Deploy VitePress `50109685222` / Publish Docker `50109685218` / Run TODO `50109685177` / CodeQL `50109684003`） |

## 4. Review Gate

| 条目 | 轮次与结论 |
| :--- | :--- |
| M1.1 | R1 Pass |
| M1.2 | R1 Pass |
| M1.3 | R1 Pass |
| M2.1 | R1 Pass |
| M2.2 | R1 Pass |
| M2.3 | R1 Pass |
| M3.1 | R1 Pass |
| M3.2 | R1 Pass |
| M3.3 | R1 Pass |
| M4.1 | R1 Pass |
| M4.2 | R1 Pass |
| M4.3 | R1 Pass |
| M5.1 | R1 Reject → R2 Pass |
| M5.2 | R1 Pass |
| M5.3 | R1 Reject → R2 Pass（收口提交） |

审计记录位于 gitignored 的 `artifacts/review-gate/2026-12-17-phase40-*.md` 与 `artifacts/review-gate/2026-12-18-phase40-*.md`；部分早期条目 R1 Pass 记录未落独立文件，结论以对应提交信息与阶段记录为准。

## 5. 偏差与决策

- **翻译批次与启用批次**：每语严格按 core / business / admin 三批，启用批次同步 Registry / loader / email / provenance / scaffold / 测试 / 文档；批次累计 27–28 文件超过 10 文件阈值但按阶段 40 登记 §5 与阶段 36 / 38 同口径处理。
- **Review Gate 修复**：M1.1 / M1.2 / M1.3 / M2.1 / M2.2 / M2.3 / M3.1 / M3.2 / M3.3 / M4.1 / M4.2 均在提交前修正译文语法 / 术语 / 计数 warning（如 nl-NL `en het`、pl-PL 格位与 2FA 正则、th-TH 密码规则等）；M5.1 首轮 Reject 后修正 readiness 记录的证据路径 / 用例计数 / 口径与 todo 审计列，R2 Pass。
- **视觉环境**：本地 `pnpm test:visual` 包装脚本在当前环境因容器内 `pnpm install` 重装 better-sqlite3 缺 `make` 失败，改用同源 `mcr.microsoft.com/playwright:v1.65.1-noble` 容器内 `nuxt build` + Playwright CLI 直接执行等价校验（`localized-core`、`localized-overflow` 与全量 550 passed）；CI 的 Visual Regression 沿用同镜像工作流。
- **自动化推进与阶段收口**：阶段 40 由 2026-12-17 18:00 定时任务启动并连续推进，2026-12-18 凌晨完成收尾；M5.2 后推送 master（`a22109db`），CI 全绿后由 M5.3 收口记录回填。
- **17 语全部启用**：阶段 38 留存的 it-IT / nl-NL / pl-PL / th-TH 停用占位全部翻译并启用，运行时 loader 不再有停用语言负向清单，scaffold 兜底 `TARGET_LOCALES=[]`；后续新增停用语言需同步恢复负向 glob 与占位门禁。

## 6. 未覆盖边界

- 17 语中的 15 个新语言仍为 `machine+glossary`、`nativeReview=false`、`ui-ready`；未做母语审校，不升级 `seo-ready`。
- 未新增新语像素基线；溢出矩阵只覆盖登录 / 注册 / SSO 登录与 Admin 三张表，不含全部 19 页。
- 不做阿拉伯语 / 印地语 / RTL；文档站维持 zh-CN + en-US，`deployment/integrations/` 5 篇与 hreflang / sitemap 保持可选后续。
- 旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）与英文文档长期边界保留 backlog；阶段结束后无已授权下一阶段。

## 7. 后续动作

1. 母语审校 / `seo-ready` 升级：按语言批次另行评估立项，完成母语审校与核心页视觉抽检后再接入 sitemap / hreflang。
2. 英文文档长期边界：按需评估 `deployment/integrations/` 5 篇与 hreflang / sitemap。
3. 旧质量与安全候选 5 项保留 backlog，按优先级重新评估；新增语种 / RTL 待 caomei-ui 支持后另行立项。
