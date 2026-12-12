# 2026-12-12 阶段 34 收口记录：文档站质量收口与 i18n 语言面收尾

> **状态**：已收口。阶段 34 于 2026-12-09 立项，2026-12-12 完成 M1–M6 与本地全量门禁；CI 待推送后回填。
> **范围登记**：[2026-12-09-phase34-registration](./2026-12-09-phase34-registration.md)（D175–D182）。
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-34.md)、[里程碑](../../plan/archive/roadmap-phases-34.md)、[索引](../../plan/todo-archive.md)。
> **门禁证据**：[本地质量门与实测](./2026-12-12-phase34-gate-evidence.md)。

## 1. 交付结论

- **文档站**：中文存量死链按 4 批清零，`ignoreDeadLinks` 移除；`docs:build` / `docs:anchors` 双重阻断站点级与仓库级死链。templates / docker / getting-started / nodemailer / README engines 等 M2 口径修复完成。
- **语言切换**：不再启用 VitePress 默认 `i18nRouting`；以 `docs/en/translation.md` 的「中文源 ↔ 英文路由」表为唯一事实源，自定义主题切换器按页跳转，无映射回退 `/en/` 或 `/`；覆盖桌面导航、768–1279 三点菜单与移动端抽屉，默认语言入口全部隐藏。
- **locale 解析归属**：`getRequestLocaleFromRequest` 与 Cookie / Accept-Language 解析迁入 `server/utils/i18n.ts`；邮件模块转调，认证 2FA 插件不再静态带入邮件语言包。
- **翻译基础设施**：新增 UI 术语表（中 / 英 / 西）与「语言 × 6 模块」三批流程；provenance 顶层 `policy` 与 `TRANSLATION_POLICY` 绑定，批次并集与 18 模块表机检；§13 明确 `ui-ready` 允许 `machine` / `machine+glossary` + `nativeReview=false`，`seo-ready` 仍要求母语终审并移出台账。
- **es-ES**：18 模块 / 1810 键全量机翻 + 术语表校订，以 `ui-ready` 启用（可切换、可访问、不索引）；邮件、loader、provenance、测试与语言清单同步到 6 语。
- **caomei-ui 对齐**：确认 1.7.0 的 17 语为项目 10 语超集；多出的 7 语不扩面，成本与阶段 35 顺序记录在 [评估](./2026-12-12-caomei-ui-locale-surface-assessment.md)。
- **阶段外插入**：caomei-ui 1.6.0 → 1.7.0 升级、Toast 排版基线重采与嵌套弹窗层级修复（`c9aac3d8`）在本阶段内完成并单独记录。
- **归档指针**：`roadmap.md` 顶部已链接 [roadmap-phases-34](../../plan/archive/roadmap-phases-34.md)、[todo-archive-phases-34](../../plan/archive/todo-archive-phases-34.md) 与本记录；`todo-archive.md` 阶段 34 行置顶。

## 2. 大条目交付

| 大条目 | 结果 |
| :--- | :--- |
| M1 文档死链清理与门禁 | 4/4；31 文件分 4 批清零；`check-doc-anchors` 覆盖 `docs/` + 两份 README，目录尾斜杠 / 围栏 / 行内代码 / 站点可服务范围均有守卫。 |
| M2 文档渲染与命令口径 | 2/2；模板插值、docker 结构、getting-started 死链、nodemailer 拼写、README engines 中英同步。 |
| M3 i18n 语言面收尾 | 3/3；按页映射 + 请求 locale 上移 + caomei-ui 对齐评估。 |
| M4 翻译基础设施 | 1/1；术语表、批次流程、provenance policy、i18n §13 修订。 |
| M5 es-ES 试点 | 3/3；core / business / admin 三批 1810 键，`ui-ready` 启用。 |
| M6 收口 | 2/2；本地全量门禁、归档 / 索引 / roadmap / backlog / `.session` 同步。 |

## 3. 质量门

- `lint`（0 error / 23 既有 warning，含 `lint:docs` 6 文件 0/0）、`lint:css`（含 docs 主题）、`ai:check`、`typecheck`（nuxt + docs vue-tsc）。
- `i18n:check`（6 语 / 10 目录 / 1810 键）、`test:i18n` 44/44、`locale-paths:check`（172 文件 / 0 处）。
- `test`（277 文件 / 2076 用例）、`test:coverage`（statements 79.93% / branches 68.65% / functions 73.42% / lines 80.07%）、`lint:duplicate`（4.12%）。
- `build`、`migration:check-budget`（入口 CSS +6.87%，上限 +10%）、`docs:build`、`docs:anchors`（279 文件）、`planning:check`、`lint:md:check`、`quality:file-size`（0 error / 0 提示）。
- 浏览器核对：文档站切换器 1440 / 1024 / 820 / 768 / 375 五档；中文 / 英文 / 未映射页 href 与默认语言入口隐藏符合 D179。
- **CI 未运行**：本地提交未推送，`Test` / `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` 待推送后回填。

## 4. Review Gate 轮次

| 条目 | 轮次 | 结论 / 处理 |
| :--- | :--- | :--- |
| M1.1–M1.3 | R1 Reject（B1）→ R2 Pass | 死链批次与门禁解析口径；R1 的 B1 已在 R2 关闭。 |
| M1.4a / M1.4b | R2 Pass / R3 Pass | `ignoreDeadLinks` 撤回与非页面目标口径；W2-1/W2-2 修复、W2-3 补机检。 |
| M2.1 / M2.2 | R1 Pass → R2 Pass | 模板插值转义、docker 结构、命令口径与 README engines。 |
| M3.1 | R1 Reject（B1/B2）→ R2 Reject（R2-B1/R2-W1/R2-W2）→ R3 Pass | 768–1279 默认语言入口残留、`.vitepress` lint/typecheck 缺口、门禁覆盖与解析器边界逐项关闭。 |
| M3.2 | R1 Pass | 行为等价、无循环依赖、认证插件源码守卫。 |
| M3.3 | R1 Pass | 17 vs 10 清单、成本与容量口径；W1–W3 已在 `4d048e2f` 修订。 |
| M4.1 | R1 Pass（快速门）→ R2 Reject（B-01/B-02）→ R3 Pass | §5.1/§13.3 口径冲突、质量门证据、批次覆盖与 policy 消费在 `108b2e59` 关闭；独立子代理超时偏差见门禁证据。 |
| M5.1 / M5.2 / M5.3 | 各 R1 Pass | 656 / 519 / 635 叶子同构；启用时点在 18 模块清零之后，Registry / loader / email / provenance 一致。 |
| M6.1 / M6.2 | 本地 Pass / R1 Reject（B1）→ R2 Pass | 全量门禁与归档同步；CI 待推送后回填。 |

## 5. 提交清单

- 阶段外插入：`c9aac3d8`（caomei-ui 1.7.0 + 嵌套弹窗层级）
- M1/M2：`87df21f5`、`49fc103d`、`d8cb4bd0`、`e4c27810`、`59dce6d2`、`0fe98270`、`64b2b174`、`915c515e`、`92dbb629`
- M3：`7d3f28f4` + `859645c3`、`9d7693b4`、`4becdfd0` + `4d048e2f`
- M4：`19f3c8ae` + `108b2e59` + `34db7c3c`
- M5：`3b1a3f0d`、`cadccb04`、`3aadee7e`
- M6：`66082f21`（M6.1 门禁证据）、本归档提交（M6.2）

**容量**：`git diff --shortstat 2f08a9cc..66082f21` = 141 files / +4189 / −2209（M1–M6.1，含 es-ES 1810 键与 caomei-ui 1.7.0 插入任务；M6.2 归档提交另计）；阶段登记估算 70–85 文件 / 1200–1800 行，翻译内容使行数超出估算，条目数维持 6 大 / 15 小。

## 6. 未覆盖边界与后续

- **CI 未运行**：本地全绿不等于 CI；推送后需回填 `Test`（含 Visual Regression）/ `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` 结论。
- **视觉回归（warning）**：`localized-core.visual.spec.ts` 已更新为 6 语并新增 es-ES noindex 断言，`playwright test --list` 通过；像素基线重采依赖 CI Playwright 容器，本地未新增 es-ES 专属截图。**补验触发条件**：下一次发版前必须跑完整的 `localized-core` 6 语用例；下一次 UI 审计前复核切换器列表与 `noindex`，未补验不得把该项记为已覆盖。
- **M4.1 复审偏差（warning，已关闭）**：两次独立子代理在读取阶段超时，主会话按检查表自查并以独立摘要复审补齐 R1/R2；R2 的 B-01/B-02 在 `108b2e59` 修复，R3 独立复审确认关闭。偏差记入门禁证据，不视为完整独立复审。
- **es-ES 质量**：`machine+glossary`、`nativeReview=false`，不得升级 `seo-ready`；术语（`apodo` / `bloquear` / `cambio de canal` / `Ámbitos`）待母语审校确认。**补验触发条件**：母语审校完成后再单独提交 `seo-ready`，同步 Registry、台账与 SEO 口径。
- **术语表分期（已授权）**：translation.md §8 当前只补 Español 列，其余 fr-FR / de-DE / ru-RU / pt-BR 列随阶段 35 翻译批次补充；分期依据为 [D176](./2026-12-09-phase34-registration.md#2-决策记录2026-12-09) 与用户 2026-12-09 对「10 语分两阶段」的确认。
- **后续**：阶段 35 候选为 fr-FR / de-DE / ru-RU / pt-BR 四语翻译（12 小条目）与 10 语切换器 / SEO 就绪度验收；caomei-ui 多出的 7 语为语言面第二轮候选。下一步规划需新阶段授权。
