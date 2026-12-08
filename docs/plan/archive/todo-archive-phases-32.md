# 阶段 32 归档：文档国际化首期

> 归档日期：2026-12-08；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-32](./roadmap-phases-32.md)，收口记录见 [2026-12-08-phase32-closure](../../design/governance/2026-12-08-phase32-closure.md)。

- **阶段**：阶段 32「文档国际化首期」/ 2026-12-07 经用户选择立项（D165–D169）→ 2026-12-08 收口
- **大条目**：M1 双语结构与治理（已闭环）/ M2 英文 README（已闭环）/ M3 英文部署文档（已闭环）/ M4 英文使用文档（已闭环）/ M5 收口（已闭环）
- **提交清单**：M1 `528c553`、`933a846`；M2 `dd0fef0`；M3 `7484cdb`、`cac9418`、`14875e6`、`a9e7533`、`e8fa628`；M4 `af9a37c`、`8a143f6`、`64a37c2`、`3151cae`、`dc63238`；M5.1 `b9334e7`；回填 `54683648`、`906a3ef`；安全门禁修复 `8d7b6fd`；收口提交单列
- **质量门**：`lint`（0 error / 23 既有 warning）、`lint:css`、`ai:check`、`migration:check-imports`、`i18n:check`、`typecheck`、`build`、`migration:check-budget`、`test`（2027 用例）、`test:coverage`（statements 79.83% / branches 68.55% / functions 73.31% / lines 79.97%）、`lint:duplicate`（3.81% < 5%）、`docs:anchors`（M5.1 时点 266 文件、收口后 269 文件 / 18 链接）、`lint:md:check`、`docs:build`（英文 17 页）、`planning:check`、`audit:check`、`security:alerts`（high 22 全豁免 / medium 2）全部通过；CI（head `6e47064d`）Test（含 Visual Regression）/ Deploy VitePress / Publish Docker Image / TODO 全部 success
- **Review Gate**：M1.1 R1 Pass → R2 Pass；M1.2 R1 Reject → R2 Pass；M2.1 R1 Pass；M3.1 R1 Pass；M3.2 R1 Reject → R2 Pass；M3.3 R1 Pass；M3.4 R1 Pass；M3.5 R1 Pass；M4.1 R1 Pass；M4.2 R1 Pass；M4.3 R1 Pass；M4.4 R1 Pass；M4.5 R1 Pass；M5.1 R1 Pass；M5.2 R1 Reject → R2 Pass
- **未覆盖边界**：英文内容为 AI 起草，人工可读性校对不在阶段范围；`docs/deployment/integrations/`、`login-config/` 与 design / plan / standards / archive / development / api 不翻译；中文存量死链（约 67 处）仍由 `ignoreDeadLinks: true` 放行并登记 backlog；语言切换当前只回各语言首页（`i18nRouting: false`），按页映射登记 backlog

---

## 阶段 32：文档国际化首期

_目标：提供英文 README 与文档站英文首期（deployment 核心 + usage），建立双语文档治理与门禁；不翻译 design / plan / standards / archive / development / api 与 deployment/integrations。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 双语结构与治理 | 2/2 | 已闭环 | `528c553`（M1.1）、`933a846`（M1.2） | R1 Pass → R2 Pass（M1.1）；R1 Reject → R2 Pass（M1.2） | 2 → 2 |
| M2 英文 README | 1/1 | 已闭环 | `dd0fef0`（M2.1） | R1 Pass（M2.1） | 1 → 1 |
| M3 英文部署文档 | 5/5 | 已闭环 | `7484cdb`（M3.1）、`cac9418`（M3.2）、`14875e6`（M3.3）、`a9e7533`（M3.4）、`e8fa628`（M3.5） | R1 Pass（M3.1 / M3.3 / M3.4 / M3.5）；R1 Reject → R2 Pass（M3.2） | 5 → 5 |
| M4 英文使用文档 | 5/5 | 已闭环 | `af9a37c`（M4.1）、`8a143f6`（M4.2）、`64a37c2`（M4.3）、`3151cae`（M4.4）、`dc63238`（M4.5） | R1 Pass（M4.1 / M4.2 / M4.3 / M4.4 / M4.5） | 5 → 5 |
| M5 收口 | 2/2 | 已闭环 | `b9334e7`（M5.1）、收口提交 | R1 Pass（M5.1）；R1 Reject → R2 Pass（M5.2） | 2 → 2 |

- **执行顺序**：M1 → M2 → M3 → M4 → M5；M1 先落结构与门禁，M2–M4 可交错，每小条目单独提交。
- **不做范围**：5 语 App 文案翻译、caomei-ui 17 语言对齐、路径前缀回调修复、integrations 子目录、design / plan / standards / archive / development / api 翻译。
- **阶段外**：英文内容为 AI 起草 + 人工可读性校对；命令 / 代码块 / 环境变量不得翻译。

### M1 双语结构与治理（P1）

#### M1.1 VitePress locale、导航与语言切换

- 目标：英文站落 `docs/en/**`，VitePress 配置 root（zh-CN）+ en 两个 locale，英文 nav / sidebar 只列已翻译页面，头部提供语言切换。
- 验收标准：`pnpm docs:build` 双语通过；中英文首页可互相切换且不 404；英文侧栏无未翻译页面链接。
- 交付物：`.vitepress/config.ts`、`docs/en/index.md`、英文导航 / 侧栏配置。
- 依赖：无。

#### M1.2 术语表、链接规则与门禁

- 目标：建立 `docs/en/translation.md`（术语表 + 中文变更同步规则），把 `docs/en/**` 纳入 `docs:anchors` / `lint:md:check` / `docs:build` 门禁。
- 验收标准：英文页相对链接 / 侧栏条目死链可被门禁发现；锚点校验覆盖 `docs/en/**` 与 `README.en-US.md`；术语表覆盖认证、部署、数据库、OAuth、SSO 等高频词；同步规则与落后登记表可执行。
- 交付物：`docs/en/translation.md`、`scripts/quality` 的文件级链接检查（或扩展 `check-doc-anchors.mjs` + `SCAN_ROOTS` 加入 `README.en-US.md`）、`.vitepress/config.ts` 的 `ignoreDeadLinks` 收窄与 workflow 校验。
- 依赖：M1.1。

### M2 英文 README（P1）

#### M2.1 英文 README 与语言切换

- 目标：新增 `README.en-US.md`，覆盖中文 README 的功能、部署入口、命令、截图 / 链接；中文 README 顶部加入语言切换。
- 验收标准：命令、环境变量、相对链接逐条核对；中英文互链可用；`docs/en/**` 与 `README.en-US.md` 除代码块 / 行内代码外无 CJK 残留（可脚本检查）。
- 交付物：`README.en-US.md`、`README.md`。
- 依赖：M1.1。

### M3 英文部署文档（P1）

#### M3.1 deployment 首页、Node.js 与本地 HTTPS

- 目标：翻译 `deployment/index.md`、`nodejs.md`、`local-https.md`。
- 验收标准：命令、环境变量、证书步骤与中文一致；英文侧栏入口有效。
- 交付物：`docs/en/deployment/index.md`、`nodejs.md`、`local-https.md`。
- 依赖：M1.2。

#### M3.2 Docker 部署

- 目标：翻译 `deployment/docker.md`（616 行，独占本条）。
- 验收标准：compose / 镜像 / 环境变量 / 卷与中文一致；命令块逐条核对。
- 交付物：`docs/en/deployment/docker.md`。
- 依赖：M3.1。

#### M3.3 数据库配置

- 目标：翻译 `deployment/database.md`（568 行，独占本条）。
- 验收标准：SQLite / MySQL / PostgreSQL 配置、TLS、迁移步骤与中文一致。
- 交付物：`docs/en/deployment/database.md`。
- 依赖：M3.1。

#### M3.4 Vercel 部署

- 目标：翻译 `deployment/vercel.md`。
- 验收标准：环境变量、构建配置、域名与限制说明与中文一致。
- 交付物：`docs/en/deployment/vercel.md`。
- 依赖：M3.1。

#### M3.5 Cloudflare 部署

- 目标：翻译 `deployment/cloudflare.md`。
- 验收标准：Workers / Pages、绑定、兼容性说明与中文一致。
- 交付物：`docs/en/deployment/cloudflare.md`。
- 依赖：M3.1。

### M4 英文使用文档（P1）

#### M4.1 usage 首页与快速开始

- 目标：翻译 `usage/index.md`、`getting-started.md`。
- 验收标准：注册 / 登录 / 首次配置步骤可执行；英文侧栏入口有效。
- 交付物：`docs/en/usage/index.md`、`getting-started.md`。
- 依赖：M1.2。

#### M4.2 应用接入

- 目标：翻译 `usage/app-integration.md`（514 行，独占本条）。
- 验收标准：OAuth / OIDC 参数、回调地址、示例代码与中文一致。
- 交付物：`docs/en/usage/app-integration.md`。
- 依赖：M4.1。

#### M4.3 用户管理、演示与对比

- 目标：翻译 `usage/user-management.md`、`demo.md`、`comparison.md`。
- 验收标准：角色 / 权限、Demo 限制、对比表与中文一致。
- 交付物：`docs/en/usage/user-management.md`、`demo.md`、`comparison.md`。
- 依赖：M4.1。

#### M4.4 FAQ

- 目标：翻译 `usage/faq.md`（522 行，独占本条）。
- 验收标准：每条问题与答案对应；命令与配置块逐条核对。
- 交付物：`docs/en/usage/faq.md`。
- 依赖：M4.1。

#### M4.5 排障

- 目标：翻译 `usage/troubleshooting.md`（471 行，独占本条）。
- 验收标准：错误现象 / 原因 / 处理步骤与中文一致；日志与命令块逐条核对。
- 交付物：`docs/en/usage/troubleshooting.md`。
- 依赖：M4.1。

### M5 收口（P0）

#### M5.1 全量门禁与双语构建

- 目标：跑全量文档门禁与 VitePress 构建，复核中英文链接、命令块与导航完整性。
- 验收标准：`docs:anchors` / `lint:md:check` / `docs:build` / `planning:check` / `ai:check` / `audit:check` 全绿；英文侧栏无死链；VitePress 部署成功。
- 交付物：门禁证据、必要的链接修正。
- 依赖：M1–M4。

#### M5.2 归档与状态同步

- 目标：归档阶段正文、更新索引 / roadmap / backlog；确认无需修改 `AGENTS.md`。
- 验收标准：归档块 6 项齐全；索引 / roadmap / backlog 指针一致；阶段状态可发布。
- 交付物：归档分片、索引、roadmap、收口记录。
- 依赖：M5.1。
