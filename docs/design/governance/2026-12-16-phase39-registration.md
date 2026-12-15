# 2026-12-16 阶段 39 范围登记：英文文档优化（文档国际化第 2 期）

> **状态**：2026-12-16 经用户在范围选择页确认：英文文档优化（6 条英文待同步 + `login-config` 15 篇 + `api` 6 篇）；备注「A+B」，二次确认拆为两个连续阶段——本次只登记阶段 39 英文文档优化，UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH）列为之后优先方向，待阶段 39 收口后再登记下一阶段，不提前占号。
> **阶段编号**：**39**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：6 大条目 / 15 小条目（M1 待同步 2 + M2 基础登录配置 3 + M3 社交登录配置 4 + M4 api 3 + M5 英文站接入与门禁 1 + M6 收口 2）。
> **范围来源**：[backlog §2.7](../../plan/backlog.md#27-开发者生态长期方向)、[backlog §0](../../plan/backlog.md#0-优先级评分视图当前期)、[docs/i18n/translation.md](../../i18n/translation.md)、[文档规范 §5 / §6](../../standards/documentation.md)。开工时机：用户备注「等待下一个定时任务触发」；本次登记提交不写实现代码。

## 1. 目标

- 清掉 `docs/i18n/translation.md` §5 lag registry 的 6 条英文待同步：`docs/i18n/en-US/index.md`、`deployment/docker.md`、`deployment/database.md`、`usage/getting-started.md`、`usage/app-integration.md`、`usage/faq.md`（与阶段 37 改版后的中文源对齐）。
- 新增 `docs/i18n/en-US/login-config/` 15 篇英文文档（总览、匿名 / 邮箱 / 短信登录 + 11 个社交登录页）。
- 新增 `docs/i18n/en-US/api/` 6 篇英文文档（概览、认证、OAuth、用户管理、管理员、文件上传）。
- 把新增页面接入英文站：en-US 导航 / 侧栏（只列已翻译页）、`docs/i18n/translation.md` §1 / §5 / §7 页面映射与台账、`docs/standards/documentation.md` §6 英文导航说明，并完成文档门禁与 1440 / 390 浏览器验证。
- 不改产品运行时、i18n UI 语言包、认证端点、数据库、部署配置与 `AGENTS.md`；文档站维持 zh-CN + en-US 双语，不扩其他语种。

## 2. 决策记录（2026-12-16）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D215 | 阶段范围与 A+B 拆分 | 本阶段只登记英文文档优化（A）；用户备注 A+B 超出单阶段容量，二次确认拆为两个连续阶段：B（UI 语言面第二轮 4 语）写入 roadmap 后续优先方向，待阶段 39 收口后再登记下一阶段，**不提前占号** | 用户在范围选择页选英文文档优化并备注「A+B。开工时机等待下一个定时任务触发」；二次选择「拆为两个连续阶段」；规范要求阶段容量上限 8 大 / 建议 10–15 小 |
| D216 | 阶段容量 | 登记 **6 大 / 15 小**：M1 英文待同步 2、M2 基础登录配置 3、M3 社交登录配置 4、M4 api 3、M5 英文站接入与门禁 1、M6 收口 2 | 大条目 6 处于 3–8 区间，每个大条目 1–4 小条目（≤5）；小条目 15 处于 10–15 建议区间。文档译文按源页 1:1 同构：单页 `sms-login` 840 行、`api/admin` 999 行不可拆页；`api` 概览 / 认证 / 用户组合并 984 行与 `api` OAuth / 文件组合并 1045 行因 6 页仅拆 3 条，均为 2–3 文件小批，属单页 / 主题不可拆的正当理由 |
| D217 | docs-only 边界 | 只改 `docs/i18n/en-US/**`、`.vitepress/config.ts`（仅英文 nav / sidebar）、`docs/i18n/translation.md`、`docs/standards/documentation.md`（§6 英文导航说明）、相关测试与规划 / 收口文档；不改产品运行时、i18n locale JSON、部署配置与 `AGENTS.md` | 英文文档优化是文档资产批次，失败面为渲染、链接与导航；不混入运行时或语言包改动 |
| D218 | 同步与翻译口径 | 中文页为唯一事实源；英文页保留 `<!-- zh-source: docs/... -->`；逐段对齐正文，命令、代码块、环境变量、配置键、标识符、URL 与路径保持原样；沿用 `docs/i18n/translation.md` §4 术语表；英文正文除代码块 / 行内代码 / 语言切换器标签（`简体中文`）外无 CJK 残留；已存在 6 条待同步页完成后 §5 对应行改 `in sync` | translation.md §2 / §3 / §5 既有规则；阶段 32 / 35 / 37 文档翻译口径 |
| D219 | 英文导航与页面映射 | M5.1 统一补齐 en-US nav / sidebar（只列已翻译页）、`docs/i18n/translation.md` §7 页面映射（新增 21 行，中英一一映射）、§1 范围与 §5 台账，并更新 `docs/standards/documentation.md` §6「en-US 导航保持不动，待英文页面补齐后再统一」为当前结构 | `docs:anchors` 校验 nav / sidebar 条目与页面映射目标存在；英文侧栏不得列未翻译页面；避免翻译批次与导航批次混批 |
| D220 | 质量与验证口径 | 英文文档采用机器翻译 + 术语表 / 人工抽检（命令、链接、代码块逐条核对）；合并批次由 Review Gate 与 `docs:anchors` / `docs:build` / `docs:front-door`（warning-only）兜底；M5.1 在 1440 / 390 视口核验英文 nav / sidebar / 语言切换 / 页面映射落点 | 文档站无 UI `ui-ready` 分级；保留 warning-only 与浏览器证据，不额外引入前端运行时改动 |
| D221 | 不做什么 | 不翻译其余 4 语 UI 语言包、不翻译 `deployment/integrations/` 5 篇、不英译 `design/**` / `plan/**` / `standards/**` / `archive/**` / `development/**`；不改 hreflang / sitemap / 文档站语种；不把 `docs:front-door` 切 `--strict`；不做旧 5 项质量与安全候选 | 与用户 2026-12-15「文档站维持 zh-CN + en-US 双语」一致；旧候选保留 backlog，B 方向按 D215 另阶段 |
| D222 | 验证门禁 | 各翻译条目的最小门禁为 `lint:md:check` / `docs:anchors`（M5.1 加 `docs:build` / `docs:front-door` 与浏览器核验）；M6.1 跑全量 `lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `planning:check` / `ai:check` / `audit:check` 并确认 CI 全绿 | 沿用阶段 37 / 38 门禁口径 |
| D223 | 开工状态 | 本登记提交不写实现代码；按用户备注「开工等待下一个定时任务触发」，M1.1 在下一个定时任务周期开始；阶段状态标「已登记，待触发开工」 | 与阶段 38 登记口径一致；`.session` 指向 M1.1，避免定时任务误开工 |

## 3. 现状取证（2026-12-16）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| DOC-20 | `docs/i18n/en-US/**`、`docs/i18n/translation.md` §5 | 英文树 16 个文件（index + deployment 7 + usage 8）；lag registry 6 条 pending（首页、docker、database、getting-started、app-integration、faq） | `find docs/i18n/en-US -name '*.md'`；translation.md §5 |
| DOC-21 | `docs/login-config/**`、`docs/api/**` | `login-config` 15 篇 / 4392 行（sms-login 840 行最大）；`api` 6 篇 / 3028 行（admin 999 行最大） | `wc -l` |
| DOC-22 | `.vitepress/config.ts` | en-US nav 为 Home / Deployment / Usage / GitHub，sidebar 只列 Documentation / Usage / Deployment；尚未列 login-config 与 api | 配置行 273–322 |
| DOC-23 | `docs/i18n/translation.md` §1 / §7、`docs/standards/documentation.md` §6 | §1 明示 `login-config/` 与 `api/` 未翻译；§7 page map 只有既有 15 个英文页；文档规范 §6 写「en-US 导航保持不动，待英文页面补齐后再统一」 | 文件 |
| DOC-24 | `README.en-US.md` | 已在阶段 37 M1.1 与中文 README 同步（lag registry in sync）；本阶段不改 README | translation.md §5 |
| CI-5 | GitHub Actions / 本地 git | master `3a3b7208` 全绿（Test / Publish Docker / Deploy VitePress / Run TODO / CodeQL）；阶段 38 已收口，工作区干净 | `gh run list` / `git status` |
| GH-5 | GitHub | open PR 0；open issue：#783 阶段 37 提案（已交付，仍开启）、#114 讨论类；#784 未在 open 列表；无阻塞本阶段事项 | `gh api issues?state=open` / `gh pr list` |
| AUDIT-2 | `docs/design/governance/audit-status.md` | 最近安全 / UI 审计 2026-12-12 均为 `verified`；下次周审计 `2026-12-19`，无逾期 | 审计状态文件 / `pnpm audit:check` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | 英文待同步修正 | 2 | 首页 / usage 3 页、部署 / 应用接入 3 页对齐中文源与台账 |
| M2 | 基础登录配置英文翻译 | 3 | login-config 总览、匿名 / 邮箱 / 短信登录页翻译 |
| M3 | 社交登录配置英文翻译 | 4 | GitHub / Google / Microsoft / Apple / Twitter / Discord / Facebook / 微博 / QQ / 微信 / 抖音 11 页翻译 |
| M4 | api 英文翻译 | 3 | 概览 / 认证 / 用户 / OAuth / 管理员 / 文件 6 页翻译 |
| M5 | 英文站接入与门禁 | 1 | 英文 nav / sidebar / page map / 台账 / 规范说明 + 文档门禁与浏览器核验 |
| M6 | 收口 | 2 | 全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **6 大条目 / 15 小条目**：大条目 6 处于 3–8 区间；每个大条目 1–4 小条目（上限 5）；小条目 15 处于 10–15 建议区间。
- **commits 15–18**；文档译文约 7420 新增行（login-config 4392 + api 3028）+ 6 页待同步约 ±400 行；不新增代码文件（M5 只改 VitePress 配置与文档 / 测试）。
- **单小条目上限**：≤10 文件 / 800 行建议；文档翻译按页 1:1 同构，单页源文件最大 840 / 999 行不可拆页：`sms-login`（840，M2.3）与 `api/admin`（999，M4.3）单页成组；`api` 概览 / 认证 / 用户（984，3 文件，M4.1）与 OAuth / 文件（1045，2 文件，M4.2）因 6 页仅拆 3 条而按主题成组；其余 login-config 社交批次均 ≤800 行（M3.1 664 / M3.2 703 / M3.3 562 / M3.4 720）。超 800 行的四组均为 1–3 文件小批、单页或主题不可再拆的正当理由。
- **不做什么容量**：其余 4 语 UI 语言包、`deployment/integrations/`、design / plan / standards / archive / development 英译、文档站语种变化均不计入本阶段。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5 → M6。M2.2–M2.3 依赖 M2.1；M3.1 依赖 M2.1；M3.2–M3.4 依赖 M3.1；M4.1 依赖 M1.1，M4.2–M4.3 依赖 M4.1；M5.1 依赖 M1–M4；M6.1 依赖 M1–M5；M6.2 依赖 M6.1 与 CI 结论。

## 7. 不做什么

- 不做 UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH；按 D215 另阶段）。
- 不翻译 `docs/deployment/integrations/` 5 篇、不英译 `docs/design/**`、`docs/plan/**`、`docs/standards/**`、`docs/archive/**`、`docs/development/**`。
- 不改文档站语种（保持 zh-CN + en-US 双语）、hreflang / sitemap、SEO 口径；不改产品运行时、`i18n/locales/**`、认证端点、数据库、部署配置与 `AGENTS.md`。
- 不把 `docs:front-door` 切 `--strict`；不做旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 英文页与中文源逐段漂移 | 每页保留 `zh-source` 顶部注释，逐段核对命令 / 环境变量 / 代码块 / 链接；M1 同步 6 页时同步 `translation.md` §5 状态 |
| 英文页新增后 page map / 侧栏出现死链 | M5.1 统一补 page map 21 行与 nav / sidebar；`docs:anchors` 校验 nav / sidebar / page map 目标存在；`docs:build` 复验 |
| 英文导航只列已翻译页，避免半成品暴露 | nav / sidebar 只在 M5.1 补齐（M1–M4 全部页面完成后），不提前列未翻译页 |
| 大页翻译体量超出单条目 | 按主题分组且声明单页不可拆理由；每页独立提交 / Review Gate；翻译批次不做代码重构 |
| 长语言 / 文档新增模板导致构建失败 | 文档行内代码避免 Vue 模板插值与裸 HTML 标签；`lint:md:check` / `docs:anchors` / `docs:build` 全绿 |
| 阶段入口与 UI 第二轮混淆 | D215 明确 A+B 拆连续阶段，B 留 roadmap 后续优先方向且不提前占号；阶段 39 不改 i18n UI 语言包 |

## 9. 里程碑与验收

- **M1**：6 条英文待同步页与中文源结构 / 链接 / 命令一致，`translation.md` §5 对应行 `in sync`；`docs:anchors` / `lint:md:check` 通过。
- **M2**：`docs/i18n/en-US/login-config/` 总览、匿名、邮箱、短信 4 页与中文源同构、链接 / 环境变量 / 代码块正确；无 CJK 残留（除代码 / 语言切换器标签）。
- **M3**：`docs/i18n/en-US/login-config/social/` 11 个社交登录页与中文源同构；回调地址 / scope / 环境变量与中文源一致。
- **M4**：`docs/i18n/en-US/api/` 6 页与中文源同构；接口路径 / 参数 / 示例与中文源一致。
- **M5**：en-US nav / sidebar 只列已翻译页；`translation.md` §1 / §5 / §7 与 `docs/standards/documentation.md` §6 同步；`docs:build` / `docs:anchors` / `docs:front-door` / `lint:md:check` 通过；1440 / 390 浏览器核验 nav / sidebar / 语言切换 / page map 落点通过。
- **M6**：全量门禁与 CI 通过；归档分片、索引、roadmap、backlog 与 `.session` 同步。

## 10. 与后续方向的关系

- **UI 语言面第二轮（未授权，不提前占号）**：it-IT / nl-NL / pl-PL / th-TH 4 语已登记停用占位，当前 13 语启用；按用户 2026-12-16 决定与英文文档优化拆为两个连续阶段，待阶段 39 收口后优先规划下一阶段登记（预计仍为 5 大 / 15 小：4 语各 3 条 + 就绪度 / 收口 3 条）。
- **旧质量与安全候选组合（未授权）**：#784 忽略修复、css-what 8.1.0 override、站点可服务范围机检、caomei-ui `manualSorting` 采纳、SF-09 上传 key 随机段 5 项保留 [backlog §4.1](../../plan/backlog.md#41-候选组合状态未授权)。
- **文档站长期边界**：文档站维持 zh-CN + en-US 双语；`english docs` 以外的设计 / 规划 / 规范 / 归档 / 开发文档保持中文单语；`deployment/integrations/` 5 篇与 hreflang / sitemap 为可选后续。
