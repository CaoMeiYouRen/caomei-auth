# 阶段 34 归档：文档站质量收口与 i18n 语言面收尾

> 归档日期：2026-12-12；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-34](./roadmap-phases-34.md)，收口记录见 [2026-12-12-phase34-closure](../../design/governance/2026-12-12-phase34-closure.md)，范围登记见 [2026-12-09-phase34-registration](../../design/governance/2026-12-09-phase34-registration.md)。

- **阶段**：阶段 34「文档站质量收口与 i18n 语言面收尾」/ 2026-12-09 经用户选择立项（D175–D182）→ 2026-12-12 收口
- **大条目**：M1 文档死链清理与门禁（已闭环）/ M2 文档渲染与命令口径（已闭环）/ M3 i18n 语言面收尾（已闭环）/ M4 翻译基础设施（已闭环）/ M5 es-ES 试点（已闭环）/ M6 收口（已闭环）
- **提交清单**：M1.1 `87df21f5`、M1.2 `49fc103d`、M1.3 `d8cb4bd0`、M1.4a `e4c27810` + `59dce6d2`、M1.4b `0fe98270`、M2.1 `64b2b174`、M2.2 `915c515e`（含 `92dbb629` hash 回填）；M3.1 `7d3f28f4` + `859645c3`（门禁拆分）、M3.2 `9d7693b4`、M3.3 `4becdfd0` + `4d048e2f`；M4.1 `19f3c8ae` + `108b2e59` + `34db7c3c`（锚点断言）；M5.1 `3b1a3f0d`、M5.2 `cadccb04`、M5.3 `3aadee7e`；M6.1 `66082f21`、M6.2 本归档提交
- **容量**：`git diff --shortstat 2f08a9cc..66082f21` = 141 files / +4189 / −2209（M1–M6.1，含 es-ES 1810 键与 caomei-ui 1.7.0 插入任务；M6.2 归档提交另计）
- **质量门**：`lint`（0 error / 23 既有 warning）、`lint:css`、`ai:check`、`i18n:check`（6 语 / 10 目录 / 1810 键）、`typecheck`（含 docs vue-tsc）、`build`、`migration:check-budget`（入口 CSS +6.87%）、`test`（277 文件 / 2077 用例）、`test:coverage`（statements 79.93% / branches 68.65% / functions 73.42% / lines 80.07%）、`lint:duplicate`（4.12%）、`locale-paths:check`（172 文件 / 0 处）、`planning:check`、`docs:anchors`（279 文件）、`docs:build`、`lint:md:check`、`quality:file-size` 全部通过；CI 待推送后回填
- **Review Gate**：M1.1–M1.3 R1 Reject（B1）→ R2 Pass；M1.4a R2 Pass；M1.4b R3 Pass；M2.1 / M2.2 R1 Pass → R2 Pass；M3.1 R1 Reject → R2 Reject → R3 Pass；M3.2 R1 Pass；M3.3 R1 Pass；M4.1 R1 Pass（快速门）→ R2 Reject（B-01/B-02）→ R3 Pass；M5.1 / M5.2 / M5.3 R1 Pass；M6.1 本地门禁 Pass；M6.2 R1 Reject（B1）→ R2 Pass
- **未覆盖边界**：CI 未运行（未推送）；语言切换器 6 语像素回归依赖 CI Playwright 容器（本地仅 `--list` 与浏览器文案/链接核对）；M4.1 独立子代理复审曾超时，偏差记录在本地 `artifacts/review-gate/`；es-ES 母语审校与 `seo-ready` 升级留待后续

---

## 阶段 34：文档站质量收口与 i18n 语言面收尾

_目标：清理文档站死链并收窄门禁，修复文档渲染与命令口径；完成语言切换按页映射、Request 级 locale 解析上移与 caomei-ui 对齐评估；建立 10 语翻译流水线并交付 es-ES（第 6 语），其余 4 语留作阶段 35。不改默认语言、认证端点与路由前缀策略。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 文档死链清理与门禁 | 4/4 | 已闭环 | M1.1 `87df21f5`、M1.2 `49fc103d`、M1.3 `d8cb4bd0`、M1.4a `e4c27810`、`59dce6d2`、M1.4b `0fe98270` | R1 Reject（B1）→ R2 Pass（W2-1/W2-2 已修，W2-3 已补机检）→ M1.4b R3 Pass | 4 → 4 |
| M2 文档渲染与命令口径 | 2/2 | 已闭环 | M2.1 `64b2b174`、M2.2 `915c515e` | R1 Pass（M2.1 / M2.2）→ R2 Pass | 2 → 2 |
| M3 i18n 语言面收尾 | 3/3 | 已闭环 | M3.1 `7d3f28f4` + `859645c3`、M3.2 `9d7693b4`、M3.3 `4becdfd0` + `4d048e2f` | M3.1 R1 Reject → R2 Reject → R3 Pass；M3.2 R1 Pass；M3.3 R1 Pass | 3 → 3 |
| M4 翻译基础设施 | 1/1 | 已闭环 | `19f3c8ae` + `108b2e59` | R1 Pass（快速门）→ R2 Reject（B-01/B-02）→ R3 Pass | 1 → 1 |
| M5 es-ES 试点 | 3/3 | 已闭环 | `3b1a3f0d`、`cadccb04`、`3aadee7e` | M5.1 R1 Pass；M5.2 R1 Pass；M5.3 R1 Pass | 3 → 3 |
| M6 收口 | 2/2 | 已闭环 | M6.1 `66082f21`、M6.2 本归档提交 | M6.1 本地门禁 Pass；M6.2 R1 Reject（B1）→ R2 Pass | 2 → 2 |

- **执行顺序**：M1 → M2 → M3 → M4 → M5 → M6；M1.2 / M1.3 / M1.4 依赖前一批清理完成，M1.4 的门禁收窄依赖前三批清零；M5 依赖 M4。
- **实际顺序（2026-12-10）**：M1.4 的站点级收窄依赖 getting-started 的 5 处 `/docs/guides/*` 死链先清（属 M2.2），因此按 M1.1 → M1.2 → M1.3 → M2.1 → M2.2 → M1.4 落地；M1.4 分 M1.4a（批次 D + 中文门禁覆盖）与 M1.4b（撤回 `ignoreDeadLinks`）两次交付，详见该条备注。
- **不做范围**：其余 4 语翻译与母语审校、es-ES `seo-ready`、caomei-ui 17 语启用、Admin 数据表卡片化、日志过滤、`/sso-login` 暗色主题。
- **阶段外**：安全 / UI 周审计（`nextAudit=2026-12-11`）按 §7.6 节奏在阶段内照常执行，不单列条目。`AGENTS.md` 仅经用户授权改 1 行链接口径（第 207 行，规则正文不变），不作为本阶段的范围变更。

### M1 文档死链清理与门禁（P1）

#### M1.1 死链批次 A（8 文件）

- 目标：先落地 `artifacts/docs-dead-links.txt` 基线（临时关闭 `ignoreDeadLinks` 或复用扫描脚本），清理批次 A 的相对死链。
- 验收标准：基线清单内的 A 批链接全部可达；不改与死链无关的正文。
- 交付物：`docs/design/governance/` 的 phase29 / phase21 / phase26 / phase27 / phase23 / phase25 / m5-sso / phase22 共 8 个文件。
- 依赖：无。

#### M1.2 死链批次 B（8 文件）

- 目标：清理批次 B 的相对死链。
- 验收标准：基线清单内的 B 批链接全部可达。
- 交付物：`docs/design/governance/2026-12-02-phase24-closure.md`、`docs/design/governance/2026-12-06-phase30-registration.md`、`docs/design/security-observability.md`、`docs/design/governance/2026-11-20-phase9-closure.md`、`docs/design/governance/2026-11-29-phase20-registration.md`、`docs/development/best-practices.md`、`docs/development/index.md`、`docs/api/authentication.md`。
- 依赖：M1.1（同一基线）。

#### M1.3 死链批次 C（8 文件）

- 目标：清理批次 C 的相对死链，覆盖 `api/` 与 `plan/archive/` 的前半。
- 验收标准：基线清单内的 C 批链接全部可达。
- 交付物：`docs/api/admin.md`、`docs/api/file.md`、`docs/plan/archive/todo-archive-phases-24.md`、`docs/plan/archive/todo-archive-phases-23.md`、`docs/plan/archive/roadmap-phases-25.md`、`docs/plan/archive/roadmap-phases-26.md`、`docs/plan/archive/todo-archive-phases-15.md`、`docs/plan/archive/todo-archive-phases-16.md`。
- 依赖：M1.2。

#### M1.4 死链批次 D 与门禁收窄

- 目标：清理剩余 7 个归档文件的死链；移除 `ignoreDeadLinks`；`check-doc-anchors` 覆盖中文相对链接并补回归用例。
- 验收标准：`artifacts/docs-dead-links.txt` 清零；`pnpm docs:build` 零死链；新增用例能命中坏链、放行合法相对链接（三项均已达成）。
- 交付物：`docs/plan/archive/todo-archive-phases-17.md`、`docs/plan/archive/todo-archive-phases-18.md`、`docs/plan/archive/todo-archive-phases-19.md`、`docs/plan/archive/todo-archive-phases-20.md`、`docs/plan/archive/todo-archive-phases-25.md`、`docs/plan/archive/todo-archive-phases-26.md`、`docs/plan/archive/todo-archive-phases-27.md`、`docs/index.md`、`docs/design/index.md`、`docs/standards/documentation.md`、`.vitepress/config.ts`、`scripts/quality/check-doc-anchors.mjs`、`tests/unit/scripts/doc-anchors.spec.ts`、`scripts/quality/check-planning-docs.mjs`、`tests/unit/scripts/check-planning-docs.spec.ts`。
- **超阈值说明**：15 个文件超过单小条目 10 个的建议上限，但其中 9 个是 1 行的路径层级修订（7 个归档分片 + 2 个目录页），其余为门禁（含「单小条目交付物 >10 文件必须写超阈值说明」的机检，防止本条复发）与条款；按 [规划规范](../../standards/planning.md) §4「同一小条目可多次条目提交」分两次提交（死链与门禁 / 机检与条款），不拆分为新条目以免阶段小条目数超过 15 上限。
- **进度（2026-12-10，分两次交付）**：
    - **M1.4a 已交付**：批次 D 的 7 个归档文件 + `docs/index.md`（3 处目录式链接）+ `docs/design/index.md`；`check-doc-anchors` 门禁由「仅英文域」扩为 `docs/` + 两份 README，解析口径对齐站点（目录页必须带尾斜杠；围栏代码块按列表缩进 / 引用块归一化识别，未闭合时回退为正文校验以避免静默漏报；行内代码按 CommonMark 反引号长度配对后再豁免），补 11 条回归用例；`check-planning-docs` 增「单小条目交付物 >10 文件必须写超阈值说明」机检（复审 W2-3 的约束载体）；`artifacts/docs-dead-links.txt` 按新口径重扫为 0 处。
    - **M1.4b 已交付**：撤回 `ignoreDeadLinks` 后站点报的 8 处「非页面目标」按用户裁定口径（外链 + 文本）处理——`./LICENSE`×2 与 `.ai/overrides/skills/ui-validator.md` 改 GitHub 外链，`database/postgres/*.sql`×2 与 `http://localhost:3000`×2 改行内代码文本，`AGENTS.md` 的 Copilot 指令保留本地路径（行内代码，避免外链版本过期）；`.vitepress/config.ts` 移除 `ignoreDeadLinks`，`pnpm docs:build` 与 `pnpm docs:anchors` 双重阻断站点级与仓库级死链。
- 依赖：M1.1–M1.3。

### M2 文档渲染与命令口径（P0）

#### M2.1 模板插值转义与文档规范条款

- 目标：修复 `2026-11-15-m2-locale-modules.md` 的模板插值，构建期不再出现 `TypeError`；文档规范补「模板插值需转义」。
- 验收标准：`pnpm docs:build` 无该错误；规范条款可被后续文档引用。
- 交付物：目标文档、`docs/standards/documentation.md`。
- 依赖：无。

#### M2.2 docker 结构、getting-started 死链与命令口径

- 目标：修复 docker 空标题与四反引号围栏、getting-started 的 5 处 `/docs/guides/*` 死链；`createTransporter` 改为 `createTransport`；中英文 README 的 Node.js 要求与 `engines.node` 对齐。
- 验收标准：中英文同批一致；命令与环境变量不改变语义；示例代码可直接运行；`pnpm lint:md:check` 通过。
- 交付物：`docs/deployment/docker.md`、`docs/en/deployment/docker.md`、`docs/usage/getting-started.md`、`docs/en/usage/getting-started.md`、`docs/usage/troubleshooting.md`、`docs/en/usage/troubleshooting.md`、`README.md`、`README.en-US.md`。
- 依赖：无。

### M3 i18n 语言面收尾（P1）

#### M3.1 语言切换按页映射

- 目标：建立中文源 ↔ 英文路由映射，切换器按映射跳转；无映射时回退语言首页。
- 验收标准：中英互切不产生 `/en/docs/...` 死链；扫描到的中文页均有映射或明确回退；补导航单测。
- 交付物：`docs/en/translation.md`、`.vitepress/config.ts`、切换器相关测试。
- 依赖：M1（映射以死链清理后的路径为准）。

#### M3.2 Request 级 locale 解析上移

- 目标：把 `getRequestLocaleFromRequest` 与 Cookie / Accept-Language 解析迁到 `server/utils/i18n.ts`，邮件模块改为转调。
- 验收标准：`getRequestLocale` 与 `getRequestLocaleFromRequest` 口径一致；2FA / 邮件两组单测通过；认证模块不再静态依赖邮件语言包。
- 交付物：`server/utils/i18n.ts`、`server/utils/email/i18n.ts`、相关单测。
- 依赖：无。

#### M3.3 caomei-ui 17 语对齐评估

- 目标：对比 caomei-ui 17 语言与项目 10 语，给出对齐 / 不对齐的结论与差距清单。
- 验收标准：结论写入 backlog 或设计记录；不启用任何新语言。
- 交付物：评估记录（`docs/design/governance/`）。
- 依赖：无。

### M4 翻译基础设施（P0）

#### M4.1 10 语术语表、批次流程与启用口径修订

- 目标：扩展术语表为中英 + 目标语列；定义翻译批次（语言 × 6 模块）、provenance 字段与门禁清单；修订 i18n 规范 §13，使 `ui-ready` 允许机翻 + 术语表、`nativeReview=false` 启用，`seo-ready` 仍要求母语审校。
- 验收标准：流程覆盖 `translation-provenance.json` 必填字段与 `i18n:check-provenance`；§13 与 §5.1、ja-JP / ko-KR 现状一致；术语表可执行。
- 交付物：`docs/en/translation.md`、`docs/standards/i18n.md`、`i18n/translation-provenance.json`（结构说明）、必要脚本 / 单测、`docs/plan/backlog.md` 口径同步。
- 依赖：无。

### M5 es-ES 试点（P1）

#### M5.1 es-ES core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static` 六个模块。
- 验收标准：键与占位符和 zh-CN 同构；无 `TODO:` 残留；`pnpm i18n:check` 通过。
- 交付物：`i18n/locales/es-ES/` 对应 6 个 JSON。
- 依赖：M4。

#### M5.2 es-ES 业务 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email` 六个模块。
- 验收标准：同上；邮件与安全术语遵循术语表。
- 交付物：`i18n/locales/es-ES/` 对应 6 个 JSON。
- 依赖：M5.1。

#### M5.3 es-ES 管理端 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；登记 provenance；以 `ui-ready` 启用。
- 验收标准：18 模块 parity 通过；Registry `enabled` / `switchable` 生效；切换器与运行时 loader 单测通过；不进入索引。
- 交付物：`i18n/locales/es-ES/` 剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/translation-provenance.json`、相关测试。
- 依赖：M5.2。

### M6 收口（P0）

#### M6.1 全量门禁与 CI

- 目标：跑全量门禁与 CI，复核文档与 i18n 改动未影响既有语言。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `planning:check` 全绿；CI 全绿。
- 交付物：门禁证据、必要修正。
- 依赖：M1–M5。

#### M6.2 归档与状态同步

- 目标：归档阶段正文、更新索引 / roadmap / backlog；确认 `AGENTS.md` 无需变更。
- 验收标准：归档块 6 项齐全；索引 / roadmap / backlog 指针一致；阶段状态可发布。
- 交付物：归档分片、索引、roadmap、收口记录。
- 依赖：M6.1。
