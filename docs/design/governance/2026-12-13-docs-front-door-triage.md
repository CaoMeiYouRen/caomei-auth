# 2026-12-13 文档前门与任务分层研判（issue #783）

> **状态**：研判完成并经用户裁定 D1–D4（2026-12-13）：**阶段 36 收口后立项**；候选已登记 [backlog §3.6](../../plan/backlog.md#36-文档与信息架构)。本文记录研判、验收口径与裁定，不构成开工授权；立项时另写阶段登记。
> **来源**：[caomei-auth #783](https://github.com/CaoMeiYouRen/caomei-auth/issues/783)；上游提案 [2026-12-13-caomei-auth-docs-front-door](https://github.com/CaoMeiYouRen/cmyr-skills-agents/blob/3e0ca6d/docs/proposals/2026-12-13-caomei-auth-docs-front-door.md)（commit `3e0ca6d`）。
> **读数快照**：`2ea151e0`（2026-12-13），工作区干净、本地与远端一致。
> **方法**：逐条核对提案中的行数、导航项、页面职责与门禁现状；只采纳能被仓库证据支持的部分。

## 1. 结论摘要

接受「前门需要重构」与 P0 / P1 / P2 的分档，但需 4 处修正后才立项：

| 编号 | 结论 | 说明 |
| :--- | :--- | :--- |
| R1 | 接受「按读者分平面」，不接受「人类文档 / Agent 治理」的命名 | 内部文档读者是维护者，不只有 agent；用「用户文档 / 项目文档」定义，目录不搬家 |
| R2 | 接受 P0 四项，但「项目」入口必须有落点 | P0 用「项目」下拉菜单（§6-D2），不新建 `docs/project/index.md` |
| R3 | 修正 `getting-started` 的目标 | 现页是**应用接入**快速开始，不是自托管安装；改为「最短接入路径」，完整示例移入 `app-integration` |
| R4 | 修正「第一眼找不到用户入口」的判断 | 顶部导航第 2–4 项已是部署 / 使用 / 登录配置，英文首页已是任务型；真实缺陷是 `docs/index.md` 排序、README 过长、首页即 README 三者叠加 |

不做：重写设计 / 规划 / 规范正文；搬动目录；拆分长 reference；把 en-US 同步并入阶段 36 的 i18n 键批次。

## 2. 事实核对

| 提案陈述 | 仓库证据 | 结论 |
| :--- | :--- | :--- |
| `docs` 290 篇 / 42,267 行 | `find docs -name '*.md'` 290；分区行数与提案一致 | 成立 |
| 前 3 段是项目计划 / 规范 / 架构设计，用户手册第 4 段 | [docs/index.md](../../index.md) 6 段顺序完全一致 | 成立 |
| `docs/index.md` 46 行 | `wc -l` 46 | 成立 |
| README 345 行 | `wc -l` 345；一级章节 15 个 | 成立 |
| `getting-started.md` 282 行，含环境要求 / 安装 / 生产部署 | 首行为「5 分钟内完成基本集成」，正文是创建应用 → 授权码 → 换取令牌；无安装 / 生产部署段 | **不成立**，见 R3 |
| 顶部导航 7 项，其中 3 项为内部 / 混合入口 | `.vitepress/config.ts`：首页 / 部署 / 使用 / 登录配置 / 开发设计 / 项目计划 / 更多 | 成立 |
| 「第一眼找不到用户入口」 | 导航第 2–4 项即用户入口；en-US 首页已按部署 / 使用 / 登录配置组织 | **不成立**，见 R4 |
| 长页行数：FAQ 522 / app-integration 514 / Docker 611 / database 568 / SMS 836 / admin API 995 | 逐项 `wc -l` 一致 | 成立 |
| `docs/standards/documentation.md` 41 行，缺页面类型与前门合同 | 41 行，只有目录、格式、维护、风格、链接约定 | 成立 |
| `docs:build` 已移除 `ignoreDeadLinks`，`docs:anchors` 覆盖相对 / 绝对链接 | `.vitepress/config.ts` 注释与 `scripts/quality/check-doc-anchors.mjs` 一致 | 成立 |
| 没有 README / 首页 / getting-started 的行数门禁 | `quality:file-size` 只统计脚本与 SFC（`.ts` / `.vue` 等），不含 `.md` | 成立 |
| en-US 首页与本次改动前一致 | [en-US/index.md](../../i18n/en-US/index.md) 已是用户视角（部署 / 使用 / 登录配置），与中文首页顺序相反 | 成立；**改 root 反而与 en-US 更一致** |

顺带发现的前门漂移（并入 P1 候选，不单独立案）：

- `docs/deployment/index.md`、`docs/deployment/nodejs.md`、`docs/usage/faq.md` 仍写 Node.js >= 18，而 `package.json` engines 为 `^22.22.3 || ^24.15.0 || >=26.0.0`。
- `docs/i18n/translation.md` 第 94 行把 `docs/i18n/en-US/index.md` 标为「hub page, in sync」；root 首页改版后该状态会失真，必须同步改为待同步。
- `docs/usage/getting-started.md` 的完整 HTML 示例约 140 行，占全页一半；保留示例就必然突破 200 行预算。

## 3. 十个问题的研判

### Q1 两个平面

接受按读者分平面，但定义改为：

- **用户文档**：`usage` / `deployment` / `login-config` / `api`，面向自托管者、接入方与最终用户，承担「最短成功路径」；`development` 归入开发者子类（使用者视角的本地开发与调试），`api` 同时是对外契约。
- **项目文档**：`plan` / `standards` / `design` / `archive` / `design/governance`，以及 `i18n/translation.md`（翻译台账、页面映射与术语表），面向维护者与 agent，承担决策、约束与历史；`i18n/<locale>/**` 是对应语言面的用户文档镜像，随其源页面归类，不单独计入项目文档。

不搬目录：现有物理分区已经正确，缺的是前门与合同。需要把「页面类型（任务页 / 参考页 / 决策记录）+ 长度预算 + 前门结构」写入 [文档规范](../../standards/documentation.md)，否则新页仍会回到目录式写法。

### Q2 内部文档位置

继续公开，收进「项目」入口。理由：`AGENTS.md`、skills、代码注释、CI 脚本与 issue 模板都在引用 `docs/standards` / `docs/plan` / `docs/design`；搬私有会断链，`docs:anchors` 与 `docs:build` 已覆盖公开站点。搜索曝光如需收敛，后续对 `/docs/plan/` 与 `/docs/design/governance/` 加 `noindex`，不搬仓库。

### Q3 P0 是否足够

基本足够，但需补两个耦合点：

1. 「项目」入口的落点（见 R2）。
2. `README.en-US.md` 346 行与根 README 同构；只改根 README 会让中英前门分叉。已裁定并入 P0 同批裁剪（§6-D3），M1.1 扩为 2 个文件，不新增小条目。

不建议一次拆 usage / deployment 侧栏：usage 8 项已是任务型，deployment / login-config 侧栏分层清楚，拆只会扩大迁移面。

### Q4 行数预算

| 对象 | 提案 | 项目口径 | 理由 |
| :--- | :--- | :--- | :--- |
| README | ≤180，181–240 warning 但仍 fail | **≤200 硬线（用户裁定，§6-D4）；>200 fail** | 比提案宽松 20 行，保留更多首页信息；仍需移走技术栈表 45 行、功能列表 38 行、对比 22 行、开发命令 24 行、部署细节 21 行；对比与 `usage/comparison.md` 重复，属去重 |
| 文档首页 | ≤80 | 保留 ≤80，但验收改为结构断言 | 现在只有 46 行，长度不是问题；问题是 6 段里 3 段是内部目录 |
| getting-started | ≤200 且只看这页能本地启动 | 改为「接入最短路径 ≤160 行；第一个代码块 ≤25 行」 | 现页不是安装页；完整 HTML 示例移入 `app-integration` 后自然达标 |

三项预算应由同一脚本机检（见 Q7），不靠人眼。

### Q5 顶部导航

接受「使用 / 部署 / 登录配置 / 开发 / 项目 / GitHub」：

- 「登录配置」值得一级：15 篇，是部署后的第一任务。
- 「开发」下拉：开发指南 / API 参考 / 架构 / 数据库 / UI/UX 设计。
- 「项目」下拉：待办 / 路线图 / 规范 / 设计治理 / 归档 / 贡献 / 安全政策。
- 保留 GitHub；「首页」可去掉（站点 logo 已回首页）。
- en-US nav 不动，diff 为空可满足。

这样 P0 与 P1 都不需要落地页；后续若要补 `docs/project/index.md`，须另开候选并重新裁定。

### Q6 长 reference 页

接受「只加页首最短路径，不拆分」。优先级：`api/admin`（995）与 `sms-login`（836）先做，其次 `docker` / `database`，最后 `faq` / `app-integration`。统一块定义：3–5 个任务链接 + 一句前置条件 + 一句「完整参考在下方」，≤10 行；reference 页按「按任务找入口」写，不写成教程。`faq` / `troubleshooting` 已有主题分节，只补顶部索引即可。

### Q7 门禁

只加 1 个 `docs:front-door`（脚本 `scripts/quality/check-docs-front-door.mjs`，命名对齐 `docs:anchors` 与 `check-doc-anchors.mjs`），合并提案里的 front-door 与 human-docs；不接 `docs:build` 前置。先作为本地脚本 + CI Test 的 warning-only 跑一个阶段，P0 / P1 收口后切 `--strict`。理由：`docs:build` + `docs:anchors` 已覆盖链接与渲染；预算门禁在内容重构期会频繁误伤；两个门禁没有第二个独立价值。

### Q8 阶段 36 与 en-US

root-only 可以。需同步两处台账：

- `docs/i18n/translation.md` 第 94 行的 en-US 首页状态改为「中文源已改版，英文待同步」，避免下一轮翻译误判为 in sync。
- `README.en-US.md` 已裁定并入 P0 同批裁剪（§6-D3），P2 只保留翻译正文同步，不混入阶段 36 的 i18n 键批次。

### Q9 登记位置

符合。研判落在本文，backlog 只留候选与指针；用户授权立项后再写阶段登记记录，不复制上游提案正文，只引用 commit `3e0ca6d`。

### Q10 docs-only 边界

确认。P0 / P1 只动 `README.md`、`README.en-US.md`、`docs/index.md`、`docs/usage/*`、长页页首、`.vitepress/config.ts`、`docs/i18n/translation.md` 的台账行；P2 另动 `scripts/`、`package.json`、CI。不改 i18n locale JSON、认证运行时、数据库与部署配置。

## 4. 范围与容量

若立项，按 4 大 / 9 小条目登记（低于 10 需写明不合并理由）：

| 大条目 | 小条目 | 内容 | 交付物 |
| :--- | :---: | :--- | :--- |
| M1 前门 | 3 | README 裁剪（中英同批）；`docs/index.md` 改任务入口；`getting-started` 改接入最短路径 | `README.md`、`README.en-US.md`、`docs/index.md`、`docs/usage/getting-started.md`、`docs/usage/app-integration.md` |
| M2 导航与项目入口 | 2 | root 导航 5 项 + GitHub；「项目」纯下拉 | `.vitepress/config.ts` |
| M3 长页最短路径 | 2 | `api/admin` + `sms-login`；`docker` + `database` + `faq` + `app-integration` | 6 页页首块 |
| M4 合同与门禁 | 2 | 文档规范补页面类型与预算；`docs:front-door`（warning-only） | `docs/standards/documentation.md`、`scripts/quality/check-docs-front-door.mjs`、`package.json`、CI |

- **不合并理由**：两批长页按 reference 与任务页分组，各自可独立验收；前门与导航分开便于回滚（README 与 `config.ts` 是不同失败面）。
- **P2-B 不并入**：ADR 模板、en-US 全量同步、`llms.txt` 另立候选。
- **容量**：按小条目计，M1.1 改 `README.md` + `README.en-US.md` 2 个文件、M1.2 改 `docs/index.md` 1 个、M1.3 改 `getting-started` + `app-integration` 2 个、M2 1 个、M3 6 个、M4 3–4 个，均未超过 10 文件 / 800 行阈值。阶段总量约 14 个文件、净增 ≤600 行（以删除与搬移为主），是小条目之和，不适用单条目录阈值。

## 5. 验收口径调整

- README：≤200 行（§6-D4）；一级章节不含技术栈 / 功能列表 / 开发命令；快速开始在前 80 行内；`README.md` 与 `README.en-US.md` 同口径验收（§6-D3）。
- 文档首页：≤80 行；含快速开始 / 部署 / 登录配置 / 应用集成四个入口；无指向 plan / standards / design / archive 的目录段或直链；维护者入口由顶部导航「项目」下拉承担。
- `getting-started`：≤160 行；第一个代码块 ≤25 行；页面标题与首段明确是「应用接入」，自托管安装指向 README / `deployment/`。
- 导航：root 5 项 + GitHub；「项目」下拉为唯一内部入口；en-US nav diff 为空。
- 长页：6 页页首有 ≤10 行最短路径块；不拆分正文。
- 门禁：`pnpm docs:build`、`pnpm docs:anchors` 通过；`docs:front-door` 先 warning-only。

## 6. 用户裁定（2026-12-13）

| 编号 | 事项 | 裁定 | 影响 |
| :--- | :--- | :--- | :--- |
| D1 | 是否立项与排期 | **阶段 36 收口后立项**；本次只保留候选与研判，不写 todo、不分配阶段编号 | 阶段 36 按原计划开工；立项时再写阶段登记 |
| D2 | 「项目」入口形态 | **纯下拉**（待办 / 路线图 / 规范 / 设计治理 / 归档 / 贡献 / 安全政策），P0 不新建 `docs/project/index.md` | M2 只改 `.vitepress/config.ts`；P1 不再包含落地页 |
| D3 | `README.en-US.md` | **P0 同批裁剪**，与根 README 同口径验收；P2 只保留翻译正文同步 | M1.1 交付物含 `README.md` + `README.en-US.md`（2 文件） |
| D4 | README 行数预算 | **≤200 硬线**，>200 fail | 比提案的 ≤180 宽松，保留更多 GitHub 首页信息 |

裁定来自 2026-12-13 范围选择页；立项时以本节为准，不再重开讨论。
