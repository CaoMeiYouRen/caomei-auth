# 2026-12-08 阶段 32 收口记录：文档国际化首期

> **状态**：已收口。阶段 32 于 2026-12-07 立项，2026-12-08 完成 M1–M5 与全量门禁，CI 结果随收口提交记录。
> **范围登记**：[2026-12-07-phase32-registration](./2026-12-07-phase32-registration.md)（D165–D169）。
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-32.md)、[里程碑](../../plan/archive/roadmap-phases-32.md)、[索引](../../plan/todo-archive.md)。
> **门禁证据**：[双语与链接门禁](./2026-12-08-phase32-gate-evidence.md)。

## 1. 交付结论

- 文档站支持中英双语：`locales`（root `zh-CN` + `en`）+ `rewrites`（`docs/en/**` → `/en/**`），英文 17 页（入口 + 术语页 + deployment 7 + usage 8），中文 240+ 页路由不变；语言菜单只跳各语言首页，避免 253 个中文页指向不存在的 `/en/:path`。
- 英文内容：`README.en-US.md` 全量英译并与中文 README 互链；`deployment/` 7 篇、`usage/` 8 篇与中文源逐节 / 逐代码块一致（`artifacts/check-codeblocks.mjs` 比对围栏与命令，差异仅注释与人类可读输出）。
- 双语文档治理：`docs/en/translation.md` 术语表（30+ 词）、中文源同步规则（每页 `zh-source` HTML 注释 + 滞后登记表）、门禁清单；英文侧栏只收录已翻译页。
- 门禁增强：`check-doc-anchors` 增加英文文件级死链、HTML 相对链接、rewrites 路由解析、英文 nav / sidebar 条目校验，并把锚点解析改为复用候选规则（修复 cleanUrls 链接锚点漏检的 blocker）；`docs.yml` 在部署前执行链接门禁。
- 阶段收口：归档、索引、roadmap、backlog 同步；`AGENTS.md` 无需变更。

## 2. 大条目交付

| 大条目 | 结果 |
| :--- | :--- |
| M1 双语结构与治理 | locales / rewrites / 语言切换；`docs:anchors` 英文链接与侧栏门禁、`README.en-US.md` 纳入扫描；术语表、同步规则与滞后登记；单测 12 项。 |
| M2 英文 README | 覆盖特性、演示、快速开始、技术栈、功能、对比、命令、部署、贡献、许可；中英互链；语言切换标签登记为唯一 CJK 例外。 |
| M3 英文部署文档 | 7 篇；命令 / compose / wrangler / SQL 未改动；integrations 保留 `(Chinese)`；Docker 页保留 3 行双语 `grep` 模式（删除会改变语义）。 |
| M4 英文使用文档 | 8 篇；OAuth 参数、授权码流程、角色权限、Demo 限制、FAQ 与排障步骤一一对应；中文源 5 处 `/docs/guides/*` 死链在英文版改指并登记。 |
| M5 收口 | 全量文档门禁与双语构建通过；归档块 6 项、索引倒序、roadmap 指针与 backlog 清理经 `planning:check` 与 Review Gate 核验。 |

## 3. 质量门

- `lint`（0 error；23 条既有 warning）、`lint:css`、`ai:check`、`migration:check-imports`、`i18n:check`、`typecheck`、`build`、`migration:check-budget`、`test`（272 文件 / 2027 用例）、`test:coverage`（statements 79.83% / branches 68.55% / functions 73.31% / lines 79.97%）、`lint:duplicate`（3.81% < 5%）、`docs:anchors`（266 文件 / 18 链接）、`lint:md:check`、`docs:build`（英文 17 页）、`planning:check`、`audit:check`、`security:alerts`（critical 0 / high 22 全豁免 / medium 2）全部通过。
- CI（head `b9334e7`）：Deploy VitePress、Publish Docker Image、Run TODO to Issue、Push on master 通过；Test job 已通过，Visual Regression 在收口审查时仍在运行，推送后以新 run 为准。

## 4. Review Gate 轮次

| 条目 | 轮次 | 结论 / 处理 |
| :--- | :--- | :--- |
| M1.1 | R1 Pass → R2 Pass | 关闭「253 个中文页语言菜单指向 /en/{path}」；补 root `langMenuLabel`。 |
| M1.2 | R1 Reject → R2 Pass | blocker：cleanUrls 链接的锚点被静默跳过（英文站已有死锚点）；修复候选解析并补 2 条用例；`rewrites` 解析失败改为报错、HTML href 纳入检查。 |
| M2.1 | R1 Pass | 修正 Node 版本口径登记、CJK 例外与徽章 alt。 |
| M3.1 | R1 Pass | 补「集成概览」入口、锚点产物验证、代码块注释翻译规则。 |
| M3.2 | R1 Reject → 修复后通过 | 英文概览仍把 Docker 标为中文页（blocker）；改为英文页并修正 FAQ 锚点。 |
| M3.3 / M3.4 / M3.5 | R1 Pass | M3.4 补示例值引号；M3.5 保留与源文 1:1 的 `wrangler auth login` 差异。 |
| M4.1 / M4.2 / M4.3 / M4.4 / M4.5 | R1 Pass | M4.1 修正 MFA 锚文本错配；M4.4 同步把 FAQ / 账号安全链接切到英文页。 |
| M5.1 | R1 Pass | 修正锚点文件数（265 → 266）与 M5 进度口径。 |
| M5.2 | 随收口审查 | 归档块 6 项、索引 / roadmap / backlog 指针与 `planning:check` 一致。 |

## 5. 提交清单

- M1：`528c553`、`933a846`
- M2：`dd0fef0`
- M3：`7484cdb`、`cac9418`、`14875e6`、`a9e7533`、`e8fa628`
- M4：`af9a37c`、`8a143f6`、`64a37c2`、`3151cae`、`dc63238`
- M5.1：`b9334e7`
- 回填：`54683648`、`906a3ef`
- 安全门禁修复：`8d7b6fd`
- 收口：本提交

## 6. 未覆盖边界与后续

- 英文内容由 AI 起草，人工可读性校对不在阶段范围；首期未覆盖 `deployment/integrations/`（5 篇）与 `login-config/`（15 篇），已登记 backlog「文档国际化第 2 期」。
- 中文存量死链约 67 处仍由 `ignoreDeadLinks: true` 放行；收窄前需先清理并补中文文档回归门禁（backlog §3.2）。
- 语言切换只回各语言首页（`i18nRouting: false`）；按页映射需为每篇英文页维护中文源与英文路由，登记 backlog。
- 文档内模板插值未转义、docker / faq 源文结构缺陷、README 环境要求与 `engines` 不一致三项登记 backlog §3.2，修复时中英同批。
- 下一步规划需新阶段授权；当前 `todo.md` 无进行中阶段。
