# 项目待办 (Todo List)

本文档只承载已获授权启动的当前阶段的进度表与大 / 小条目；准入、粒度、进度表与归档规则见 [规划规范](../standards/planning.md)。已收口阶段的索引见 [阶段归档索引](./todo-archive.md)（阶段 1–9 的权威记录见 [规划规范](../standards/planning.md) §4，摘要见 [已完成工作归档](../archive/completed-work.md)），未完成候选统一见 [backlog.md](./backlog.md)。

## 当前状态

**当前阶段：阶段 37「文档前门与任务分层」进行中（11 小条目，M1–M4 已闭环）。** 范围登记见 [2026-12-14-phase37-registration](../design/governance/2026-12-14-phase37-registration.md)。上一阶段 36「10 语收尾（ru-RU / pt-BR）」已于 2026-12-13 收口，归档见 [todo-archive-phases-36](./archive/todo-archive-phases-36.md)、[里程碑](./archive/roadmap-phases-36.md)、[收口记录](../design/governance/2026-12-13-phase36-closure.md)。

未授权方向见 [roadmap.md](./roadmap.md)「后续方向」；候选与阶段顺序见 [backlog.md](./backlog.md)。

---

## 阶段 37：文档前门与任务分层

_目标：把文档站前门从目录改为任务入口——README 中英 ≤200 行、首页四入口、getting-started 接入最短路径、导航 5 项 + 「项目」下拉、6 长页页首最短路径，并把页面类型 / 预算 / 前门结构写入规范与 warning-only 门禁。不改产品运行时与 i18n 语言包。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 前门 | 3/3 | 已闭环 | `ea45ad34`、`7ca2b9ae`、`cf066495` | R1 Reject → R2 Pass（M1.1）；R1 Pass（M1.2）；R1 Reject → R2 Pass（M1.3） | 3 → 3 commits |
| M2 导航与项目入口 | 2/2 | 已闭环 | `ad830316` | R1 Pass（M2.1）；R1 Pass（M2.2） | 2 → 2 commits |
| M3 长页最短路径 | 2/2 | 已闭环 | `656e2e55` | R1 Pass → R2 Pass（M3.1）；R1 Reject → R2 Pass（M3.2） | 2 → 2 commits |
| M4 合同与门禁 | 2/2 | 已闭环 | `586b7e67` | R1 Reject → R2 Pass（M4.1）；R1 Pass → R2 Pass（M4.2） | 2 → 2 commits |
| M5 收口 | 1/2 | 进行中 | — | R1 Reject → R2 Pass（M5.1） | 2 → — |

- **执行顺序**：M1 → M2 → M3 → M4 → M5。M4.2 依赖 M1–M3 的最终结构与预算；M5.1 依赖全部交付条目。
- **容量说明**：11 小条目处于 10–15 建议区间；交付条目按前门 / 导航 / 长页 / 合同四组各可独立验收与回滚，M5 收口按惯例单列。
- **不做范围**：产品运行时 / i18n 语言包 / 数据库 / 部署配置；ADR 模板、en-US 全量同步、`llms.txt`、长页正文拆分、目录搬家；阶段 38 候选组合内的全部条目。

### M1 前门（P1）

#### M1.1 README 中英裁剪

- 目标：把 `README.md` 与 `README.en-US.md` 裁剪为 GitHub 首页视图（≤200 行）：保留项目定位、≤12 条特性、快速开始（前 80 行内）、文档入口、贡献与许可；技术栈与开发命令迁入 `docs/development/index.md`，部署细节链到 `docs/deployment/`，方案对比删除（`docs/usage/comparison.md` 已覆盖）。
- 验收标准：两文件均 ≤200 行；一级章节不含技术栈 / 功能列表 / 开发命令；快速开始在前 80 行内；中英结构、链接与命令一一对应；`lint:md` 通过。
- 交付物：`README.md`、`README.en-US.md`、`docs/development/index.md`。
- 依赖：无。

#### M1.2 文档首页改任务入口

- 目标：把 `docs/index.md` 的 6 段目录改为任务入口（≤80 行）：项目定位一句 + 快速开始 / 部署 / 登录配置 / 应用集成四入口；维护者入口交给顶部「项目」下拉；同批更新英文首页台账状态。
- 验收标准：≤80 行；四入口可点击且无死链；无指向 plan / standards / design / archive 的目录段或直链；`docs/i18n/translation.md` 的 `docs/i18n/en-US/index.md` 行改为「中文源已改版，英文待同步」。
- 交付物：`docs/index.md`、`docs/i18n/translation.md`。
- 依赖：无。

#### M1.3 getting-started 改接入最短路径

- 目标：把 `docs/usage/getting-started.md` 收窄为「应用接入最短路径」（≤160 行），完整 HTML 示例（约 140 行）移入 `docs/usage/app-integration.md`；标题与首段明确为应用接入，自托管安装指向 README / `deployment/`。
- 验收标准：≤160 行；首个代码块 ≤25 行；创建应用 → 授权码 → 换取令牌主链完整；`app-integration` 示例可运行性口径不变；英文页台账标待同步。
- 交付物：`docs/usage/getting-started.md`、`docs/usage/app-integration.md`、`docs/i18n/translation.md`。
- 依赖：M1.2（首页「应用集成」入口与页面标题一致）。

### M2 导航与项目入口（P1）

#### M2.1 root 导航收敛为 5 项 + GitHub

- 目标：root nav 改为使用 / 部署 / 登录配置 / 开发 / 项目 + GitHub；去掉「首页」；「开发」下拉保留开发指南 / API 参考 / 架构 / 数据库 / UI-UX 设计；en-US nav 不动。
- 验收标准：root nav 为 5 项 + GitHub，无「更多」「项目计划」一级项；en-US nav diff 为空；`docs:build` / `docs:anchors` 通过。
- 交付物：`.vitepress/config.ts`。
- 依赖：M1（前门页面与导航目标稳定）。

#### M2.2 「项目」纯下拉

- 目标：「项目」下拉登记 7 项——待办 / 路线图 / 规范 / 设计治理 / 归档 / 贡献 / 安全政策，并确认每个落点存在。
- 验收标准：7 项可点击无死链；`docs/design/governance/index.md` 落点生效；1440 / 390 视口键盘可达、折叠菜单可用；不新建 `docs/project/index.md`。
- 交付物：`.vitepress/config.ts`、`docs/design/governance/index.md`。
- 依赖：M2.1。

### M3 长页最短路径（P1）

#### M3.1 api/admin 与 sms-login 页首最短路径

- 目标：两页 H1 后插入 ≤10 行最短路径块（3–5 个任务链接 + 一句前置条件 + 一句「完整参考在下方」）。
- 验收标准：两块各 ≤10 行；链接与锚点有效；正文标题层级与既有锚点不变。
- 交付物：`docs/api/admin.md`、`docs/login-config/sms-login.md`。
- 依赖：M1.2（与「按任务找入口」口径一致）。

#### M3.2 docker / database / faq / app-integration 页首最短路径

- 目标：四页页首补最短路径块；`faq` 只补顶部主题索引，不重排既有分节；`app-integration` 承接 M1.3 搬入的完整示例。
- 验收标准：四块各 ≤10 行；不拆分正文；英文存在的页面（docker / database / faq / app-integration）在台账标待同步。
- 交付物：`docs/deployment/docker.md`、`docs/deployment/database.md`、`docs/usage/faq.md`、`docs/usage/app-integration.md`、`docs/i18n/translation.md`。
- 依赖：M3.1（统一块定义）。

### M4 合同与门禁（P2）

#### M4.1 文档规范补页面类型与预算

- 目标：`docs/standards/documentation.md` 增补页面类型（任务页 / 参考页 / 决策记录）、长度预算（README ≤200、首页 ≤80、getting-started ≤160）、前门结构（导航 5 项 +「项目」下拉）与内容去向规则（长内容进 reference、维护者内容进项目文档）。
- 验收标准：规范可执行且与 M1–M3 实际结构一致；不与 `planning.md` 冲突；`lint:md` 通过。
- 交付物：`docs/standards/documentation.md`。
- 依赖：M1–M3。

#### M4.2 docs:front-door warning-only 门禁

- 目标：新增 `scripts/quality/check-docs-front-door.mjs` 与 `pnpm docs:front-door`，机检 README / 首页 / getting-started 预算、首页四入口与导航结构；默认 warning-only，失败不阻断；接入 CI Test。
- 验收标准：通过 / 超预算 / 缺入口三类用例单测通过；CI 中 warning-only 不红；脚本无外部依赖、可离线运行；`--strict` 仅预留开关，本阶段不切换。
- 交付物：`scripts/quality/check-docs-front-door.mjs`、`tests/unit/scripts/check-docs-front-door.spec.ts`、`package.json`、`.github/workflows/test.yml`。
- 依赖：M4.1、M1–M3。

### M5 收口（P1）

#### M5.1 全量门禁与 CI

- 目标：运行全量门禁并处理回归；推送后确认 master CI 全绿。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `lint:md` / `docs:build` / `docs:anchors` / `planning:check` / `docs:front-door` 全部通过；CI 在收口 head 全绿（Test / Deploy VitePress / Publish Docker / Run TODO / CodeQL）。
- 交付物：门禁证据（收口记录）。
- 依赖：M1–M4。

#### M5.2 归档与状态同步

- 目标：阶段正文迁入归档分片、索引倒序追加、roadmap 指针与状态、backlog 清理、`.session` 同步、收口记录。
- 验收标准：`todo.md` 只留当前状态；索引覆盖新分片；roadmap 指针正确；backlog 移除已交付候选并更新候选组合；`.session` 与规划载体一致。
- 交付物：`docs/plan/archive/todo-archive-phases-37.md`、`docs/plan/archive/roadmap-phases-37.md`、`docs/plan/todo.md`、`docs/plan/todo-archive.md`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`、`docs/design/governance/2026-12-14-phase37-closure.md`、`.session/current-task.yaml`、`.session/runtime-state.json`。
- 依赖：M5.1。
