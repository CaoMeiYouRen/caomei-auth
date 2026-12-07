# 2026-12-07 阶段 32 范围登记：文档国际化首期

> **状态**：2026-12-07 经用户明确选择立项：阶段 32 只做「英文 README + 文档站英文首期（部署 / 使用）」，其余 i18n 需求保留在 backlog。
> **阶段编号**：**32**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 15 小条目。
> **范围来源**：[backlog §2.7](../../plan/backlog.md#27-开发者生态长期方向)、[阶段 31 收口](./2026-12-07-phase31-closure.md)。

## 1. 目标

- 提供可独立阅读的英文 README，并在中英文 README 之间提供语言切换。
- 文档站支持中英双语：英文首期覆盖 `deployment/`（核心 7 篇）与 `usage/`（8 篇），导航 / 侧栏 / 语言切换可用，无死链。
- 建立双语文档治理：目录策略、术语表、链接规则、门禁与构建纳入 CI。
- 不翻译 `design/`、`plan/`、`standards/`、`archive/`、`development/`、`api/`，不翻译 `deployment/integrations/`。

## 2. 决策记录（2026-12-07）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D165 | 阶段范围 | 英文 README + 文档站英文首期（deployment 核心 + usage）；不含 5 语 App 文案翻译、caomei-ui 17 语言对齐、路径前缀回调修复 | 用户 2026-12-07 选择「文档国际化首期」；其余三项保留 backlog，避免内容与代码混阶段 |
| D166 | 英文目录策略 | 英文站放 `docs/en/**`，VitePress 用 `locales`（root=zh-CN、en）切换；不使用同目录 `.en.md` | 与 VitePress 原生 locale 路由一致，避免 243 篇中文文档双份文件名；英文页面只收录已翻译范围 |
| D167 | 翻译治理 | 每篇英文页保留代码块 / 命令 / 环境变量 / 表格结构不变，只翻译说明文字；维护 `docs/en/translation.md` 术语表与「中文变更 → 英文同步」规则 | 避免命令被翻译导致不可执行；术语一致；后续中文改动有同步依据 |
| D168 | 门禁 | `docs:anchors` 递归覆盖 `docs/en/**` 的锚点；`lint:md:check` 纳入英文页；`pnpm docs:build` 构建双语。**现状文件级死链无门禁**（`check-doc-anchors.mjs` 不校验文件是否存在，VitePress `ignoreDeadLinks: true`），M1.2 必须补英文相对链接 / 侧栏条目检查，并收窄 `ignoreDeadLinks`（或写明放行范围）。`README.en-US.md` 需加入 `SCAN_ROOTS` | 防止「门禁全绿但英文页死链」；现状口径写入 §3 |
| D169 | 不做什么 | 不翻译 design/plan/standards/archive/development/api、deployment/integrations、login-config；不引入机器翻译流水线；不改中文文档结构；不做 hreflang / sitemap（另立候选，首期只保证语言切换可用） | 控制首期范围与审校成本；login-config 体量大且与后台 UI 强耦合；多语言 SEO 需单独验证 |

## 3. 现状取证（2026-12-07）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 文档站 | VitePress 单语 `lang: 'zh-CN'`，无 `locales`；243 篇 markdown | `.vitepress/config.ts:8`、`git ls-tree -r HEAD --name-only docs` |
| README | 341 行，无英文版 | `README.md` |
| 待翻译范围 | deployment 12 篇（核心 7 + integrations 5）、usage 8 篇；login-config 15 篇不在首期 | `find docs/deployment docs/usage docs/login-config -name '*.md'` |
| 英文首期行数 | README 341 + deployment 核心 7 篇约 2450 行 + usage 8 篇约 2570 行，合计约 5360 行 | `wc -l` |
| 现有门禁 | `docs:anchors` 只校验锚点、不校验文件是否存在；`ignoreDeadLinks: true`；`README.en-US.md` 未在扫描根 | `scripts/quality/check-doc-anchors.mjs:94-97`、`.vitepress/config.ts:16` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 双语结构与治理 | 2 | VitePress locales / 导航 / 语言切换 + 术语表与链接规则 |
| M2 | 英文 README | 1 | `README.en-US.md` + 中文 README 语言切换与链接核对 |
| M3 | 英文部署文档 | 5 | deployment 核心 7 篇（index / nodejs / local-https / docker / database / vercel / cloudflare） |
| M4 | 英文使用文档 | 5 | usage 8 篇（index / getting-started / app-integration / user-management / demo / comparison / faq / troubleshooting） |
| M5 | 收口 | 2 | 全量门禁与构建；归档、索引、roadmap、backlog |

## 5. 容量基线

- **commits 15–18 / files 25–33 / 内容行 5200–6200**（文档翻译内容为主，代码行预算不适用；生成物与配置不计入内容行；文件数含配置、导航与收口载体）。
- 单个小条目 ≤10 文件 / 800 行新增；超过时拆分（deployment docker、database，usage faq、troubleshooting 各自单独成条）。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。M1 先落结构与门禁，避免后续每篇英文文档重复调整导航；M2 / M3 / M4 可交错推进，但每次只提交一个小条目；M5 最后统一门禁、部署验证与归档。

## 7. 不做什么

- 不做 5 个 draft 语言包的 App 文案翻译与启用（backlog「语言选择器与语言包对齐」）。
- 不做 caomei-ui 17 语言对齐（backlog「caomei-ui 新增语言对齐」）。
- 不做路径前缀回调语言丢失修复（backlog「路径前缀 i18n 的三处语言丢失」，已有调研，另立代码阶段）。
- 不翻译 `design/`、`plan/`、`standards/`、`archive/`、`development/`、`api/`、`deployment/integrations/`、`login-config/`。
- 不做多语言 hreflang / sitemap；首期只保证 VitePress 语言切换与英文页面可访问。
- 不引入自动翻译流水线或第三方翻译平台；英文内容由 AI 起草 + 人工可读性校对，命令与代码块逐条核对。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 英文页与中文源内容漂移 | M1 术语表与同步规则；每篇英文页头部记录对应中文路径；中文改动需同批更新英文或登记落后 |
| 命令 / 环境变量被误翻译 | D167 规定只翻译说明文字；M5 逐篇核对命令块与 `code` 行 |
| 英文导航出现死链 | M1 只把已翻译页面加入英文 sidebar；M5 用 `docs:anchors` + `docs:build` 全量校验 |
| 范围膨胀到 integrations / design | D169 明确排除；新增范围必须用户授权并另立阶段 |
| 翻译体量超出单条容量 | 按 §5 拆分；单篇超 800 行时独占一条 |
| 文档构建阻塞主站 | 英文站与中文站共用一次 VitePress build；M1 先验证 `docs:build` 双语通过再批量翻译 |

## 9. 里程碑与验收

- **M1**：`docs/en/` 结构、VitePress `locales`、英文导航 / 侧栏 / 语言切换可用；`docs:build` 双语通过；术语表与同步规则落库。
- **M2**：`README.en-US.md` 完整覆盖中文 README 的功能 / 部署 / 命令 / 链接；中英文可互相切换。
- **M3**：deployment 核心 7 篇英文与中文内容一致，命令与配置块逐条核对；英文侧栏链接有效。
- **M4**：usage 8 篇英文完成；FAQ / 排障的可执行步骤与中文一致。
- **M5**：`docs:anchors`、`lint:md:check`、`docs:build`、`planning:check`、`ai:check` 全绿；VitePress 部署成功；阶段归档与 `AGENTS.md` 无需变更。
