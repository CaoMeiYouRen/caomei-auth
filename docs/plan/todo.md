# 项目待办 (Todo List)

本文档只承载已获授权启动的当前阶段的进度表与大 / 小条目；准入、粒度、进度表与归档规则见 [规划规范](../standards/planning.md)。已收口阶段的索引见 [阶段归档索引](./todo-archive.md)（阶段 1–9 的权威记录见 [规划规范](../standards/planning.md) §4，摘要见 [已完成工作归档](../archive/completed-work.md)），未完成候选统一见 [backlog.md](./backlog.md)。

## 当前状态

**当前阶段：阶段 39「英文文档优化（文档国际化第 2 期）」进行中（M1–M5 已闭环，M6 1/2，15 小条目）。** 范围登记见 [2026-12-16-phase39-registration](../design/governance/2026-12-16-phase39-registration.md)。上一阶段 38「UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径」已于 2026-12-15 收口，归档见 [todo-archive-phases-38](./archive/todo-archive-phases-38.md)、[里程碑](./archive/roadmap-phases-38.md)、[收口记录](../design/governance/2026-12-15-phase38-closure.md)。后续未授权方向：UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH，阶段 39 收口后优先规划，不提前占号）；旧质量与安全候选 5 项见 backlog。

未授权方向见 [roadmap.md](./roadmap.md)「后续方向」；候选与阶段顺序见 [backlog.md](./backlog.md)。

---

## 阶段 39：英文文档优化（文档国际化第 2 期）

_目标：清掉 `docs/i18n/translation.md` 的 6 条英文待同步，翻译并接入 `login-config/` 15 篇与 `api/` 6 篇英文文档（英文页与中文源逐段同构、保留 `zh-source` 标注与术语表口径）；补齐 en-US 导航 / 侧栏 / 页面映射 / 台账与文档门禁，文档站维持 zh-CN + en-US 双语。不改产品运行时、i18n UI 语言包、认证端点、数据库、部署配置与 `AGENTS.md`；不做 UI 语言面第二轮 4 语（按 D215 拆为阶段 39 收口后的下一阶段，不提前占号）。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 英文待同步修正 | 2/2 | 已闭环 | — | R1 Pass（M1.1）；R1 Pass（M1.2） | 2 → — |
| M2 基础登录配置英文翻译 | 3/3 | 已闭环 | — | R1 Pass（M2.1）；R1 Pass（M2.2）；R1 Pass（M2.3） | 3 → — |
| M3 社交登录配置英文翻译 | 4/4 | 已闭环 | — | R1 Pass（M3.1）；R1 Pass（M3.2）；R1 Pass（M3.3）；R1 Pass（M3.4） | 4 → — |
| M4 api 英文翻译 | 3/3 | 已闭环 | — | R1 Pass（M4.1）；R1 Pass（M4.2）；R1 Pass（M4.3） | 3 → — |
| M5 英文站接入与门禁 | 1/1 | 已闭环 | — | R1 Reject → R2 Pass（M5.1） | 1 → — |
| M6 收口 | 1/2 | 进行中 | — | R1 Pass（M6.1） | 2 → — |

- **执行顺序**：M1 → M2 → M3 → M4 → M5 → M6。M2.2–M2.3 依赖 M2.1；M3.1 依赖 M2.1，M3.2–M3.4 依赖 M3.1；M4.1 依赖 M1.1，M4.2–M4.3 依赖 M4.1；M5.1 依赖 M1–M4；M6.1 依赖 M1–M5；M6.2 依赖 M6.1 与 CI 结论。
- **容量说明**：15 小条目处于 10–15 建议区间，每个大条目 1–4 小条目（≤5）；文档译文按源页 1:1 同构，单页 `sms-login` 840 行、`api/admin` 999 行不可拆页，`api` 概览 / 认证 / 用户（984 行）与 OAuth / 文件（1045 行）为 6 页仅拆 3 条的主题分组，均为 1–3 文件小批、不可拆页的正当理由。
- **不做范围**：UI 语言面第二轮 4 语（阶段 39 收口后另阶段）；`deployment/integrations/` 5 篇；`design/**` / `plan/**` / `standards/**` / `archive/**` / `development/**` 英译；文档站语种 / hreflang / sitemap；产品运行时、i18n locale JSON、认证端点、部署配置与 `AGENTS.md`；`docs:front-door` 切 `--strict`；旧质量与安全候选 5 项。

### M1 英文待同步修正（P1）

_目标：把 `docs/i18n/translation.md` §5 的 6 条 pending 英文页与阶段 37 改版后的中文源对齐，并把对应台账行改回 `in sync`。_

#### M1.1 英文首页与 usage 待同步

- 目标：同步 `docs/i18n/en-US/index.md`、`docs/i18n/en-US/usage/getting-started.md`、`docs/i18n/en-US/usage/faq.md` 与当前中文源（首页四入口 / 不列内部目录、getting-started 改为应用接入最短路径、FAQ 页首最短路径与 Node 版本口径），同步 `docs/i18n/translation.md` §5 对应 3 行为 `in sync`。
- 验收标准：三页与中文源结构 / 链接 / 命令一致且保留正确 `zh-source`；英文正文除代码块 / 行内代码 / 语言切换器标签外无 CJK 残留；`translation.md` 对应行 in sync；`pnpm lint:md:check` / `pnpm docs:anchors` 通过。
- 交付物：`docs/i18n/en-US/index.md`、`docs/i18n/en-US/usage/getting-started.md`、`docs/i18n/en-US/usage/faq.md`、`docs/i18n/translation.md`。
- 依赖：无（开工由下一个定时任务触发）。

#### M1.2 英文部署与应用接入待同步

- 目标：同步 `docs/i18n/en-US/deployment/docker.md`、`docs/i18n/en-US/deployment/database.md`、`docs/i18n/en-US/usage/app-integration.md` 与当前中文源（页首最短路径块、完整 HTML 示例与 S256 PKCE、环境变量 / 命令块），同步 §5 对应 3 行为 `in sync`。
- 验收标准：三页命令、环境变量、Compose / SQL / TLS 步骤与 API 示例与中文源一致；`zh-source` 标注正确；无 CJK 残留（允许范围同上）；台账 3 行 in sync；`lint:md:check` / `docs:anchors` 通过。
- 交付物：`docs/i18n/en-US/deployment/docker.md`、`docs/i18n/en-US/deployment/database.md`、`docs/i18n/en-US/usage/app-integration.md`、`docs/i18n/translation.md`。
- 依赖：无。

### M2 基础登录配置英文翻译（P1）

_目标：在 `docs/i18n/en-US/login-config/` 下交付总览、匿名、邮箱、短信登录 4 篇英文文档，与中文源逐段同构、沿用术语表；不接入英文 nav / sidebar（由 M5.1 统一接入）。_

#### M2.1 login-config 总览与匿名登录

- 目标：翻译 `docs/i18n/en-US/login-config/index.md`、`docs/i18n/en-US/login-config/anonymous-login.md`（新建）。
- 验收标准：两页与 `docs/login-config/` 对应源文结构 / 链接 / 环境变量一致；保留 `<!-- zh-source: ... -->`；无 CJK 残留（允许范围同上）；`pnpm lint:md:check` / `pnpm docs:anchors` 通过。
- 交付物：`docs/i18n/en-US/login-config/index.md`、`docs/i18n/en-US/login-config/anonymous-login.md`。
- 依赖：无。

#### M2.2 邮箱登录配置

- 目标：翻译 `docs/i18n/en-US/login-config/email-login.md`（新建），对齐邮箱 + 密码 / 邮箱验证码登录与 SMTP 配置说明。
- 验收标准：环境变量、配置优先级、邮件服务步骤与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：`docs/i18n/en-US/login-config/email-login.md`。
- 依赖：M2.1。

#### M2.3 短信登录配置

- 目标：翻译 `docs/i18n/en-US/login-config/sms-login.md`（新建，源页 840 行，单页成组）。
- 验收标准：短信服务配置、模板变量、环境变量、页首最短路径与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：`docs/i18n/en-US/login-config/sms-login.md`。
- 依赖：M2.1。

### M3 社交登录配置英文翻译（P1）

_目标：在 `docs/i18n/en-US/login-config/social/` 下交付 11 个社交登录页英文文档，与中文源逐段同构、沿用术语表与回调地址 / scope / 环境变量口径。_

#### M3.1 国际社交登录（GitHub / Google / Microsoft）

- 目标：翻译 `docs/i18n/en-US/login-config/social/{github,google,microsoft}.md`（新建），对齐各平台创建应用 / 回调地址 / 环境变量 / 权限范围步骤。
- 验收标准：三页环境变量、回调地址、scope、控制台步骤与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：3 个新英文社交登录页。
- 依赖：M2.1。

#### M3.2 国际社交登录（Apple / Twitter / Discord / Facebook）

- 目标：翻译 `docs/i18n/en-US/login-config/social/{apple,twitter,discord,facebook}.md`（新建），对齐各平台配置步骤与注意事项。
- 验收标准：四页环境变量、回调地址、平台配置与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：4 个新英文社交登录页。
- 依赖：M3.1。

#### M3.3 社交登录（微博 / QQ）

- 目标：翻译 `docs/i18n/en-US/login-config/social/{weibo,qq}.md`（新建），对齐区域社交平台的应用创建与回调配置。
- 验收标准：两页环境变量、回调地址、控制台步骤与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：2 个新英文社交登录页。
- 依赖：M3.1。

#### M3.4 社交登录（微信 / 抖音）

- 目标：翻译 `docs/i18n/en-US/login-config/social/{wechat,douyin}.md`（新建），对齐微信 / 抖音开放平台的配置与限制说明。
- 验收标准：两页环境变量、回调地址、平台限制与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：2 个新英文社交登录页。
- 依赖：M3.1。

### M4 api 英文翻译（P1）

_目标：在 `docs/i18n/en-US/api/` 下交付 6 篇英文 API 参考文档，保持接口路径、参数、示例与状态码与中文源一致；不接入英文 nav / sidebar（由 M5.1 统一接入）。_

#### M4.1 API 概览、认证与用户管理

- 目标：翻译 `docs/i18n/en-US/api/{index,authentication,users}.md`（新建），对齐 better-auth 端点、会话 / 验证码 / 社交登录、用户管理端点与通用规范。
- 验收标准：接口路径、方法、请求 / 响应示例、状态码与中文源一致；保留 `zh-source`；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：3 个新英文 API 页面。
- 依赖：M1.1（术语与英文风格基线）。

#### M4.2 OAuth 与文件 API

- 目标：翻译 `docs/i18n/en-US/api/{oauth,file}.md`（新建），对齐 OAuth 2.0 / OIDC 端点与文件上传端点契约。
- 验收标准：OAuth 授权 / 令牌 / userinfo / 发现端点与文件上传请求 / 响应示例与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：2 个新英文 API 页面。
- 依赖：M4.1。

#### M4.3 管理员 API

- 目标：翻译 `docs/i18n/en-US/api/admin.md`（新建，源页 999 行，单页成组），对齐登录事件、日志、OAuth / SSO / 注册规则等管理端端点。
- 验收标准：全部端点路径、查询参数、权限、响应示例与中文源一致；`zh-source` 正确；无 CJK 残留；`lint:md:check` / `docs:anchors` 通过。
- 交付物：`docs/i18n/en-US/api/admin.md`。
- 依赖：M4.1。

### M5 英文站接入与门禁（P1）

#### M5.1 英文导航、页面映射、台账与回归门禁

- 目标：在 `.vitepress/config.ts` 的 en-US nav / sidebar 中补齐 login-config 与 API 入口（只列已翻译页）；在 `docs/i18n/translation.md` §1 更新范围、§5 补登录配置 / API 台账、§7 页面映射新增 21 行（21 个英文页一一映射）；把 `docs/standards/documentation.md` §6「en-US 导航保持不动，待英文页面补齐后再统一」更新为当前结构；按需同步门禁 / 映射回归测试。
- 验收标准：`docs:anchors`（nav / sidebar / page map 目标存在、英文页覆盖完整）、`docs:build`、`lint:md:check`、`docs:front-door`（warning-only）通过；1440 / 390 视口浏览器核验英文 nav / sidebar / 语言切换与页面映射落点正常；英文正文除允许范围外无 CJK 残留。
- 交付物：`.vitepress/config.ts`、`docs/i18n/translation.md`、`docs/standards/documentation.md`、相关测试（`tests/unit/scripts/doc-anchors.spec.ts` / `tests/unit/vitepress/i18n-page-map.spec.ts` 如需）。
- 依赖：M1 / M2 / M3 / M4（全部英文页完成）。

### M6 收口（P0/P1）

#### M6.1 全量门禁与 CI

- 目标：运行全量门禁并处理回归；推送后确认 master CI 全绿。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `docs:front-door`（warning-only）/ `planning:check` / `ai:check` / `audit:check` 全部通过；CI 在收口 head 全绿（Test / Deploy VitePress / Publish Docker / Run TODO / CodeQL）。
- 交付物：门禁证据（收口记录）。
- 依赖：M1–M5。

#### M6.2 归档与状态同步

- 目标：阶段正文迁入归档分片、索引倒序追加、roadmap 指针与状态、backlog 清理、`.session` 同步、收口记录。
- 验收标准：`todo.md` 只留当前状态（或下一阶段登记时更新）；索引覆盖新分片；roadmap 指针正确；backlog 移除英文文档优化并保留 UI 语言第二轮 4 语与旧 5 项候选；`.session` 与规划载体一致。
- 交付物：`docs/plan/archive/todo-archive-phases-39.md`、`docs/plan/archive/roadmap-phases-39.md`、`docs/plan/todo.md`、`docs/plan/todo-archive.md`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`、`docs/design/governance/2026-12-16-phase39-closure.md`（日期按实际收口日）、`.session/current-task.yaml`、`.session/runtime-state.json`。
- 依赖：M6.1（含 CI 结论）。
