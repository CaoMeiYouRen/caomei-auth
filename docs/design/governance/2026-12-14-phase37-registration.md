# 2026-12-14 阶段 37 范围登记：文档前门与任务分层

> **状态**：2026-12-14 经用户在范围选择页确认：**只立项文档前门与任务分层（issue #783）**；质量与安全小额收口批次同批登记为**阶段 38 候选组合**（未授权）。
> **阶段编号**：**37**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 11 小条目（研判的 4 大 / 9 小交付条目 + M5 收口 2 条）。
> **范围来源**：[issue #783](https://github.com/CaoMeiYouRen/caomei-auth/issues/783)、[backlog §3.6](../../plan/backlog.md#36-文档与信息架构)、[2026-12-13 文档前门研判](./2026-12-13-docs-front-door-triage.md)（用户裁定 D1–D4）。

## 1. 目标

- 把文档站前门从「目录」改成「任务入口」：README 中英裁剪到 ≤200 行、`docs/index.md` 改为四入口、`getting-started` 改为应用接入最短路径。
- 顶部导航收敛为 5 项 + GitHub：「项目」以纯下拉承载全部维护者入口；en-US nav 保持不动。
- 6 个长 reference 页补 ≤10 行页首最短路径块，不拆分正文。
- 把「页面类型 / 长度预算 / 前门结构」写入文档规范，并新增 `docs:front-door` 门禁（warning-only）机检预算与结构。
- 不改产品运行时、i18n 语言包、认证端点、数据库与部署配置；不重写设计 / 规划 / 规范正文。

## 2. 决策记录（2026-12-14）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D197 | 阶段范围 | 采用方案 A：只做文档前门与任务分层（#783 P0 / P1 / P2）；#784 忽略修复、css-what override、昵称字符集、2FA 命名、站点可服务范围机检、manualSorting、SF-09 登记为阶段 38 候选组合，不并入本阶段 | 用户 2026-12-14 在范围选择页选择「文档前门与任务分层」；保持 docs-only 边界，避免文档改版与运行时 / 锁文件 / 10 语文案混批 |
| D198 | 阶段容量 | 登记 **5 大 / 11 小**：研判的 4 大 / 9 小交付条目 + M5 收口 2 条（全量门禁与 CI、归档与状态同步） | 收口工作量不含在研判的交付条目里；阶段 35 / 36 均单列收口条目，保持口径一致 |
| D199 | docs-only 边界 | P0 / P1 只动 `README*.md`、`docs/**`、`.vitepress/config.ts`；P2 动 `scripts/`、`package.json` 与 CI；不改 i18n locale JSON、认证运行时、数据库与部署配置 | 研判 Q10；文档前门的失败面是渲染与链接，不涉及运行时 |
| D200 | en-US 口径 | `README.en-US.md` 并入 M1.1 同批裁剪（≤200 行、同口径验收）；`docs/i18n/en-US/**` 不在本阶段重译，源页改版后按 `docs/i18n/translation.md` 台账标「中文源已改版，英文待同步」；不新建 en-US 页面 | 用户裁定 D3；英文正文同步另立候选，避免与翻译批次混提 |
| D201 | 「项目」入口 | 纯下拉 7 项（待办 / 路线图 / 规范 / 设计治理 / 归档 / 贡献 / 安全政策），不新建 `docs/project/index.md`；行为准则与更新日志不占一级导航 | 用户裁定 D2；`docs/design/governance/index.md` 已存在，直接作为「设计治理」落点 |
| D202 | 门禁口径 | 只新增 1 个 `docs:front-door`（`scripts/quality/check-docs-front-door.mjs`，warning-only），不接 `docs:build` 前置；切换 `--strict` 的条件是 P0 / P1 收口后连续两轮 CI 绿且无新增白名单项 | 研判 Q7；预算门禁在内容重构期会频繁误伤，先观察再收紧 |
| D203 | 审计口径 | 本阶段不改产品 UI；文档站导航变更做一次 `standard` 检查（`docs:build` + 1440 / 390 视口导航核验），不重采产品视觉基线；安全审计按周节奏执行，不单列条目 | `AGENTS.md` §7.6；docs 站导航属可见导航变更，需浏览器证据但不扩到产品矩阵 |
| D204 | 不做 | 不做 ADR 模板、en-US 全量同步、`llms.txt`、长页正文拆分、目录搬家、母语审校 / `seo-ready` | 研判 §4「P2-B 不并入」与 §7；这些均需另立候选或外部产能 |

## 3. 现状取证（2026-12-14）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| DOC-11 | `README.md` / `README.en-US.md` / `docs/index.md` | 345 / 346 / 46 行；首页 6 段中前 3 段为项目计划 / 规范 / 架构 | `wc -l`，与研判快照 `2ea151e0` 一致 |
| DOC-12 | `docs/usage/getting-started.md` 等 7 页 | getting-started 282；app-integration 514；api/admin 995；login-config/sms-login 836；deployment/docker 611；deployment/database 568；usage/faq 522 | `wc -l` |
| DOC-13 | `.vitepress/config.ts` | root nav 7 项（首页 / 部署 / 使用 / 登录配置 / 开发设计 / 项目计划 / 更多）；en-US nav 4 项 | 配置行 70–100 / 284–289 |
| DOC-14 | `scripts/quality/` | 现有 `docs:anchors` / `planning:check` / `quality:file-size`，无前门脚本；`docs:build` 不校验行数预算 | 目录与 `package.json` scripts |
| DOC-15 | `docs/standards/documentation.md` | 41 行，只有目录、格式、维护、风格、链接约定，缺页面类型与长度预算 | 文件 |
| DOC-16 | `docs/design/governance/index.md` | 存在，可作「项目」下拉「设计治理」落点 | 文件 |
| DOC-17 | `docs/i18n/en-US/**` | 英文页存在：usage/{getting-started,app-integration,faq}、deployment/{docker,database}；不存在：api/admin、login-config/sms-login | 目录核对 |
| DOC-18 | css-what override 探针（阶段 38 候选证据） | 副本项目加 `pnpm.overrides css-what=8.1.0` 后安装成功，`mjml` 邮件模板渲染冒烟通过；未做 `pnpm build` 与全量邮件回归，故只记为「可行性已验，未落地」 | 2026-12-14 隔离探针（`.session/tmp`，gitignored；不构成实施授权） |
| CI-3 | GitHub Actions | master `d6f73335` 全绿（Test / Publish Docker / Deploy VitePress / Run TODO / CodeQL）；本地领先 1 个 docs 提交（`195e0c04`，未推送） | `gh run list` / `git log` |
| GH-3 | GitHub | open PR 0；open issue：#783 本源提案、#784 自动误报（阶段 38 候选）、#114 讨论 | `gh pr list` / `gh issue list` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | 前门 | 3 | README 中英裁剪；`docs/index.md` 任务入口；`getting-started` 接入最短路径 |
| M2 | 导航与项目入口 | 2 | root nav 5 项 + GitHub；「项目」纯下拉 |
| M3 | 长页最短路径 | 2 | `api/admin` + `sms-login`；`docker` + `database` + `faq` + `app-integration` |
| M4 | 合同与门禁 | 2 | 文档规范补页面类型与预算；`docs:front-door` warning-only |
| M5 | 收口 | 2 | 全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **5 大条目 / 11 小条目**：大条目 5 处于 3–8 区间；小条目 11 处于 10–15 建议区间。
- 研判的 4 大 / 9 小为交付条目，低于 10 的建议下限；M5 收口按阶段 35 / 36 惯例单列 2 条，故登记为 11 条。9 条交付条目分四组，前门（3）、导航（2）、长页（2）、合同与门禁（2）各自可独立验收与回滚；长页批已 4–6 文件，无法再合并而不扩大单批影响面。
- **commits 11–14 / files 约 20 / 净增 ≤300 行**（以删除与搬移为主：README 约 −145 行，getting-started 约 −120 行；新增页首块约 60 行、门禁脚本约 150 行、规范约 40 行）。与研判的「14 文件 / ≤600 行」差异来源：研判只计 P0 / P1 / P2 交付文件，本登记另含 M5 收口的 9 个规划 / 归档文件与 M4 的脚本 / 单测 / CI 配置，故文件数约 20；净增因 README 与 getting-started 大幅删除而下降。
- **单小条目上限**：≤10 文件 / 800 行；M1.3 的 140 行示例搬移与 M3 的 6 页页首块均低于阈值。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。M4.2 的 `docs:front-door` 依赖 M1 / M2 / M3 的最终结构与预算；M5.1 依赖全部交付条目；M5.2 依赖 M5.1 与 CI 结论。

## 7. 不做什么

- 不做认证运行时、i18n 语言包、数据库、部署配置与 `AGENTS.md` 的任何改动。
- 不重写设计 / 规划 / 规范正文；不搬动 `docs/` 物理目录。
- 不做 ADR 模板、en-US 全量同步、`llms.txt`、长页正文拆分；不新增 `docs/project/index.md`。
- 不做阶段 38 候选组合内的任何条目（#784、css-what、昵称字符集、2FA 命名、站点可服务范围机检、manualSorting、SF-09）。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| README 裁剪丢失 GitHub 首页关键信息 | 保留 ≤12 条特性与快速开始（前 80 行）；技术栈与命令迁到 `docs/development/`，部署细节链到 `deployment/`；删除项逐条对照 `usage/comparison.md` 去重 |
| 导航重排产生站内死链 | `docs:anchors` + `docs:build` 全量校验；「项目」下拉逐项点击核对落点（含 `docs/design/governance/index.md`） |
| 预算门禁误报阻断开发 | 先 warning-only 并保留白名单；切 `--strict` 需连续两轮 CI 绿（D202） |
| 英文台账失真 | M1.2 / M1.3 / M3 改源页时同批更新 `docs/i18n/translation.md` 状态列，不留给后续批次猜测 |
| 长页页首块与现有目录 / 锚点冲突 | 只在 H1 后插入块，不重排既有标题；`docs:anchors` 复验锚点 |
| docs 站导航变更影响可访问性 | M2 交付前按 1440 / 390 视口核验键盘可达与折叠菜单，记录为 UI `standard` 检查证据（D203） |

## 9. 里程碑与验收

- **M1**：`README.md` 与 `README.en-US.md` ≤200 行，一级章节不含技术栈 / 功能列表 / 开发命令，快速开始在前 80 行内；`docs/index.md` ≤80 行且含快速开始 / 部署 / 登录配置 / 应用集成四入口，无 plan / standards / design / archive 目录段；`getting-started` ≤160 行、首个代码块 ≤25 行、标题与首段明确为应用接入，完整示例移入 `app-integration`；`docs/i18n/translation.md` 台账同步。
- **M2**：root nav 为 5 项 + GitHub（使用 / 部署 / 登录配置 / 开发 / 项目），「项目」为纯下拉 7 项且为唯一内部入口；en-US nav diff 为空；1440 / 390 视口导航可用。
- **M3**：6 页页首均有 ≤10 行最短路径块（3–5 个任务链接 + 一句前置条件 + 一句「完整参考在下方」）；正文未拆分；英文存在的页面台账标待同步。
- **M4**：`docs/standards/documentation.md` 写入页面类型（任务页 / 参考页 / 决策记录）、长度预算与前门结构；`pnpm docs:front-door` 可运行且为 warning-only，覆盖 README / 首页 / getting-started 预算与导航结构断言；接入 CI Test；单测覆盖通过 / 超预算 / 缺入口三类用例。
- **M5**：`lint` / `lint:css` / `typecheck` / `test` / `lint:md` / `docs:build` / `docs:anchors` / `planning:check` / `docs:front-door` 通过；CI 全绿；阶段正文迁入归档分片、索引倒序追加、roadmap 指针与 backlog 清理、`.session` 同步。

## 10. 与阶段 38 候选组合的关系

2026-12-14 同批登记**阶段 38 候选组合（未授权）**：质量与安全小额收口——#784 忽略修复（1/1）、css-what 8.1.0 override（medium）、昵称字符集提示与校验（2/2）、2FA 备份码 / 恢复码命名（2/1）、站点可服务范围机检（2/1）、caomei-ui `manualSorting` 采纳（2/1）、SF-09 上传 key 随机段（2/1）。组合与容量见 [backlog §4.1](../../plan/backlog.md#41-候选组合状态未授权)；启动须另行授权，本阶段不预写其条目与编号。
