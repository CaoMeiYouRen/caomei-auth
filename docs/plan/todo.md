# 项目待办 (Todo List)

本文档只承载已获授权启动的当前阶段的进度表与大 / 小条目；准入、粒度、进度表与归档规则见 [规划规范](../standards/planning.md)。已收口阶段的索引见 [阶段归档索引](./todo-archive.md)（阶段 1–9 的权威记录见 [规划规范](../standards/planning.md) §4，摘要见 [已完成工作归档](../archive/completed-work.md)），未完成候选统一见 [backlog.md](./backlog.md)。

## 当前状态

**当前阶段：阶段 36「10 语收尾（ru-RU / pt-BR）」进行中（M1 ru-RU / M2 pt-BR / M3 就绪度 / M4.1 门禁已闭环，M4.2 归档待完成，9 小条目）。** 范围登记见 [2026-12-13-phase36-registration](../design/governance/2026-12-13-phase36-registration.md)。上一阶段 35 已于 2026-12-12 收口，归档见 [todo-archive-phases-35](./archive/todo-archive-phases-35.md)、[里程碑](./archive/roadmap-phases-35.md)、[收口记录](../design/governance/2026-12-12-phase35-closure.md)。

未授权方向见 [roadmap.md](./roadmap.md)「后续方向」；候选与阶段顺序见 [backlog.md](./backlog.md)。

---

## 阶段 36：10 语收尾（ru-RU / pt-BR）

_目标：交付 ru-RU / pt-BR 两语（各 18 模块 / 1810 键），以 `ui-ready` 启用并完成 10 语就绪度验收。不改默认语言、认证端点与 SEO 索引口径。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 ru-RU 翻译与启用 | 3/3 | 已闭环 | `0d03934c`、`8880f270`、`151038ac` | R1 Pass | 3 → 3 commits |
| M2 pt-BR 翻译与启用 | 3/3 | 已闭环 | `23ae6a76`、`4e85f6a1` | R1 Pass | 3 → 3 commits |
| M3 10 语就绪度验收 | 1/1 | 已闭环 | — | R1 Reject → R2 Pass | 1 → — |
| M4 收口 | 1/2 | 进行中 | — | — | 2 → — |

- **执行顺序**：M1 → M2 → M3 → M4；每语言 18 模块清零后启用。
- **容量说明**：9 小条目低于 10 的建议下限；翻译原子单位为「语言 × 6 模块」，两语 6 条不可再合并，就绪度与收口各自独立，强行凑数只能拆小批次并违反 i18n §13.2。
- **不做范围**：母语审校 / `seo-ready`、文档国际化第 2 期、caomei-ui 多出的 7 语、Admin 数据表卡片化 / 日志过滤 / 浮动层级收敛。

### M1 ru-RU 翻译与启用（P1）

#### M1.1 ru-RU core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在术语表补 Русский 列并使用 «вы»。
- 验收标准：6 模块 656 叶子，`TODO:` 0、残留 CJK 0；键 / 占位符 / 类型与 zh-CN 同构。
- 交付物：`i18n/locales/ru-RU/` 对应 6 个 JSON、`docs/i18n/translation.md` 俄语列与风格规则、`tests/i18n/placeholder-locales.spec.ts`（模块级分批门禁）。
- 依赖：无。

#### M1.2 ru-RU business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/ru-RU/` 对应 6 个 JSON。
- 依赖：M1.1。

#### M1.3 ru-RU admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后以 `ui-ready` 启用并登记 provenance。
- 验收标准：635 叶子同构；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；email 消息表与运行时 loader 同步；`i18n:check` / `test:i18n` 通过。
- 交付物：剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`server/utils/email/i18n.ts`、`i18n/translation-provenance.json`、相关测试与文档。
- 依赖：M1.1 / M1.2。

### M2 pt-BR 翻译与启用（P1）

#### M2.1 pt-BR core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在术语表补 Português (Brasil) 列并使用 «você»。
- 验收标准：656 叶子同构，`TODO:` 0、CJK 0。
- 交付物：`i18n/locales/pt-BR/` 对应 6 个 JSON、`docs/i18n/translation.md` 葡语列。
- 依赖：M1.3。

#### M2.2 pt-BR business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整。
- 交付物：`i18n/locales/pt-BR/` 对应 6 个 JSON。
- 依赖：M2.1。

#### M2.3 pt-BR admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后以 `ui-ready` 启用并登记 provenance。
- 验收标准：635 叶子同构；Registry / loader / email / provenance 同步；完成后 10 语启用。
- 交付物：剩余 6 个 JSON、Registry / loader / email / provenance、相关测试与文档。
- 依赖：M2.1 / M2.2。

### M3 10 语就绪度验收（P1）

#### M3.1 切换器、loader、邮件与 SEO 口径

- 目标：验证 10 语在切换器、运行时 loader、邮件消息表、fallback、noindex 与 SEO 过滤中的一致行为；更新语言清单测试与 `ui-validator` override。
- 验收标准：切换器列出 10 语；`ensureLocaleMessageModules` / `EMAIL_MESSAGE_LOCALES` 覆盖 10 语；仅 zh-CN / en-US 可索引；`pnpm i18n:check` / `test:i18n` / 定向单测通过；俄 / 葡长文案在 390 / 1440 登录、注册、SSO、Admin 表格无横向溢出。
- 交付物：语言清单测试、`tests/unit/components/language-switcher.spec.ts`（如需要）、`.ai/overrides/skills/ui-validator.md`、必要的文档 / 审计记录。
- 依赖：M1.3 / M2.3。

### M4 收口（P0）

#### M4.1 全量门禁与 CI

- 目标：跑全量门禁与 CI，复核两语与 10 语就绪度未影响既有 8 语。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `planning:check` 全绿；CI 全绿。
- 交付物：门禁证据、必要修正。
- 依赖：M1–M3。

#### M4.2 归档与状态同步

- 目标：归档阶段正文、更新索引 / roadmap / backlog；确认 `AGENTS.md` 无需变更。
- 验收标准：归档块 6 项齐全；索引 / roadmap / backlog 指针一致；阶段状态可发布。
- 交付物：归档分片、索引、roadmap、收口记录。
- 依赖：M4.1。
