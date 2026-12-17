# 阶段 40 归档：UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）

> 归档日期：2026-12-18；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-40](./roadmap-phases-40.md)，收口记录见 [2026-12-18-phase40-closure](../../design/governance/2026-12-18-phase40-closure.md)，范围登记见 [2026-12-17-phase40-registration](../../design/governance/2026-12-17-phase40-registration.md)。

- **阶段**：阶段 40「UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）」/ 2026-12-17 登记 → 2026-12-18 收口
- **大条目**：M1 it-IT 翻译与启用（已闭环）/ M2 nl-NL 翻译与启用（已闭环）/ M3 pl-PL 翻译与启用（已闭环）/ M4 th-TH 翻译与启用（已闭环）/ M5 就绪度与收口（已闭环）
- **提交清单**：登记 `4ff6d5d8`；M1 `22fbaf58`、`34db7c94`、`f560a4e7`；M2 `f8051200`、`fee26095`、`e7182a1b`；M3 `8360b2cb`、`407bdbe5`、`891b8d03`；M4 `482a9d2a`、`a2ba3e13`、`5933dee2`；M5 `cf899a3f`、`a22109db`、收口提交
- **容量**：5 大条目 / 15 小条目；每语 3 批 18 模块 / 1810 键、4 语共 7240 键；`git diff --shortstat 4ff6d5d8^..a22109db` = 96 files / +7924 / −7385（4 语 × 18 模块译文、启用联动、测试与文档；不含收口提交文档）
- **质量门**：见 [全量门禁证据](../../design/governance/2026-12-18-phase40-gates.md)（lint / lint:css / typecheck / test / test:coverage / build / migration:check-budget / i18n:check / locale-paths:check / lint:duplicate / docs:build / docs:anchors / planning:check / ai:check / audit:check；视觉定向 `localized-overflow` 108/108 与 `localized-core` 14/14 通过；CI 在 `a22109db` 全绿（Test `50109685413` / Deploy VitePress `50109685222` / Publish Docker `50109685218` / Run TODO `50109685177` / CodeQL `50109684003`））
- **Review Gate**：M1.1 R1 Pass；M1.2 R1 Pass；M1.3 R1 Pass；M2.1 R1 Pass；M2.2 R1 Pass；M2.3 R1 Pass；M3.1 R1 Pass；M3.2 R1 Pass；M3.3 R1 Pass；M4.1 R1 Pass；M4.2 R1 Pass；M4.3 R1 Pass；M5.1 R1 Reject → R2 Pass；M5.2 R1 Pass；M5.3 R1 Reject → R2 Pass（收口提交）
- **未覆盖边界**：4 新语与既有 ui-ready 语言仍为 `machine+glossary` / `nativeReview=false` / `ui-ready`，未升级 `seo-ready`；未新增新语像素基线；不做母语审校 / 阿拉伯语 / 印地语 / RTL；文档站语言面与英文长期边界、旧质量与安全候选 5 项保留 backlog

---

## 阶段 40：UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）

_目标：将 UI 语言面从 13 语启用扩到 17 语全部启用——把阶段 38 以停用占位骨架登记的 it-IT / nl-NL / pl-PL / th-TH 4 语按「语言 × 6 模块」三批翻译（每语 18 模块 / 1810 键），以 `ui-ready`（不索引）启用并登记 provenance；完成 17 语就绪度与 4 新语 390 / 1440 溢出 / noindex 验收。不改默认语言、SEO 索引口径、认证端点、路由前缀、部署配置与 `AGENTS.md`；不做母语审校 / `seo-ready`、不新增像素基线、不做阿拉伯语 / 印地语 / RTL、不做文档站英文长期边界与旧质量与安全候选 5 项。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 it-IT 翻译与启用 | 3/3 | 已闭环 | `22fbaf58`、`34db7c94`、`f560a4e7` | R1 Pass（M1.1）；R1 Pass（M1.2）；R1 Pass（M1.3） | 3 → 3 commits |
| M2 nl-NL 翻译与启用 | 3/3 | 已闭环 | `f8051200`、`fee26095`、`e7182a1b` | R1 Pass（M2.1）；R1 Pass（M2.2）；R1 Pass（M2.3） | 3 → 3 commits |
| M3 pl-PL 翻译与启用 | 3/3 | 已闭环 | `8360b2cb`、`407bdbe5`、`891b8d03` | R1 Pass（M3.1）；R1 Pass（M3.2）；R1 Pass（M3.3） | 3 → 3 commits |
| M4 th-TH 翻译与启用 | 3/3 | 已闭环 | `482a9d2a`、`a2ba3e13`、`5933dee2` | R1 Pass（M4.1）；R1 Pass（M4.2）；R1 Pass（M4.3） | 3 → 3 commits |
| M5 就绪度与收口 | 3/3 | 已闭环 | `cf899a3f`、`a22109db`、收口提交 | R1 Reject → R2 Pass（M5.1）；R1 Pass（M5.2）；R1 Reject → R2 Pass（M5.3，收口提交） | 3 → 3 commits |

- **执行顺序**：M1 → M2 → M3 → M4 → M5。每语按 core → business → admin（含启用）三批，18 模块 `TODO:` 清零后才启用，不提前暴露 TODO；语种之间不混批；M5.1 依赖四语全部启用，M5.2 依赖全部交付条目，M5.3 依赖 M5.2 与 CI 结论。
- **容量说明**：5 大条目处于 3–8 区间、每大条目 3 小条目（≤5）；15 小条目处于 10–15 建议区间；每语 3 条由 i18n 规范 §13.2「语言 × 6 模块」批次固定；每语 1810 键、4 语共 7240 键，翻译批次每组 6 个 JSON；启用批次含 Registry / loader / 邮件 / provenance / 测试联动，按阶段 36 / 38 同口径；单小条目文件上限按阶段 36 / 38 同口径处理。
- **不做范围**：母语审校 / `seo-ready` 升级、阿拉伯语 / 印地语与 RTL；新增像素基线；文档站语种 / 英文长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap）；旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、`manualSorting`、SF-09）；默认语言、认证端点、`trustedOrigins`、路由前缀策略、部署配置与 `AGENTS.md`；`docs:front-door` 切 `--strict`。

### M1 it-IT 翻译与启用（P1）

#### M1.1 it-IT core 6 模块

- 目标：翻译 `i18n/locales/it-IT/` 的 `app` / `common` / `errors` / `validation` / `auth` / `static`；在 `docs/i18n/translation.md` §8 补 Italiano 列并约定人称 / 风格规则。
- 验收标准：6 模块 656 叶子，`TODO:` 0、中文残留 0；键 / 占位符 / 类型与 zh-CN 同构。
- 交付物：`i18n/locales/it-IT/` 对应 6 个 JSON、`docs/i18n/translation.md` 意大利语列与风格规则。
- 依赖：无（登记后由定时任务触发开工）。

#### M1.2 it-IT business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/it-IT/` 对应 6 个 JSON。
- 依赖：M1.1。

#### M1.3 it-IT admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后将 it-IT 以 `ui-ready` 启用并登记 provenance，同步 Registry / 运行时 loader 负向清单 / 邮件消息表 / caomei-ui 注册与测试。
- 验收标准：635 叶子同构、`TODO:` 0；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；邮件表与运行时 loader 覆盖 it-IT；`pnpm i18n:check` / `test:i18n` 与定向单测通过。
- 交付物：剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`server/utils/email/i18n.ts`、`i18n/translation-provenance.json`、相关测试与文档。
- 依赖：M1.1 / M1.2。

### M2 nl-NL 翻译与启用（P1）

#### M2.1 nl-NL core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在 `docs/i18n/translation.md` §8 补 Nederlands 列并约定人称 / 风格规则。
- 验收标准：6 模块 656 叶子，`TODO:` 0、中文残留 0；键 / 占位符 / 类型与 zh-CN 同构。
- 交付物：`i18n/locales/nl-NL/` 对应 6 个 JSON、`docs/i18n/translation.md` 荷兰语列与风格规则。
- 依赖：M1.3。

#### M2.2 nl-NL business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/nl-NL/` 对应 6 个 JSON。
- 依赖：M2.1。

#### M2.3 nl-NL admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后将 nl-NL 以 `ui-ready` 启用并登记 provenance，同步 Registry / 运行时 loader 负向清单 / 邮件消息表 / caomei-ui 注册与测试。
- 验收标准：635 叶子同构、`TODO:` 0；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；邮件表与运行时 loader 覆盖 nl-NL；`pnpm i18n:check` / `test:i18n` 与定向单测通过。
- 交付物：剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`server/utils/email/i18n.ts`、`i18n/translation-provenance.json`、相关测试与文档。
- 依赖：M2.1 / M2.2。

### M3 pl-PL 翻译与启用（P1）

#### M3.1 pl-PL core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在 `docs/i18n/translation.md` §8 补 Polski 列并约定人称 / 风格规则。
- 验收标准：6 模块 656 叶子，`TODO:` 0、中文残留 0；键 / 占位符 / 类型与 zh-CN 同构。
- 交付物：`i18n/locales/pl-PL/` 对应 6 个 JSON、`docs/i18n/translation.md` 波兰语列与风格规则。
- 依赖：M2.3。

#### M3.2 pl-PL business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/pl-PL/` 对应 6 个 JSON。
- 依赖：M3.1。

#### M3.3 pl-PL admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后将 pl-PL 以 `ui-ready` 启用并登记 provenance，同步 Registry / 运行时 loader 负向清单 / 邮件消息表 / caomei-ui 注册与测试。
- 验收标准：635 叶子同构、`TODO:` 0；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；邮件表与运行时 loader 覆盖 pl-PL；`pnpm i18n:check` / `test:i18n` 与定向单测通过。
- 交付物：剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`server/utils/email/i18n.ts`、`i18n/translation-provenance.json`、相关测试与文档。
- 依赖：M3.1 / M3.2。

### M4 th-TH 翻译与启用（P1）

#### M4.1 th-TH core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在 `docs/i18n/translation.md` §8 补 ไทย 列并约定人称 / 风格规则。
- 验收标准：6 模块 656 叶子，`TODO:` 0、中文残留 0；键 / 占位符 / 类型与 zh-CN 同构。
- 交付物：`i18n/locales/th-TH/` 对应 6 个 JSON、`docs/i18n/translation.md` 泰语列与风格规则。
- 依赖：M3.3。

#### M4.2 th-TH business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/th-TH/` 对应 6 个 JSON。
- 依赖：M4.1。

#### M4.3 th-TH admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后将 th-TH 以 `ui-ready` 启用并登记 provenance，同步 Registry / 运行时 loader 负向清单 / 邮件消息表 / caomei-ui 注册与测试。
- 验收标准：635 叶子同构、`TODO:` 0；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；邮件表与运行时 loader 覆盖 th-TH；`pnpm i18n:check` / `test:i18n` 与定向单测通过。
- 交付物：剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`server/utils/email/i18n.ts`、`i18n/translation-provenance.json`、相关测试与文档。
- 依赖：M4.1 / M4.2。

### M5 就绪度与收口（P1）

#### M5.1 17 语就绪度与溢出 / noindex 断言

- 目标：17 语全部启用后验证切换器、运行时 loader、邮件消息表、fallback、noindex 与 SEO 过滤 / caomei-ui 注册中的一致行为；更新语言清单测试、`docs/standards/i18n.md`、`docs/i18n/translation.md` 与 `.ai/overrides/skills/ui-validator.md` 的启用集说明（17 码全部启用）；为 it-IT / nl-NL / pl-PL / th-TH 补 390 / 1440 登录、注册、SSO 与 Admin 表格无横向溢出及 noindex 断言。
- 验收标准：切换器列出 17 个启用语言（保持既定顺序）；`ensureLocaleMessageModules` / `EMAIL_MESSAGE_LOCALES` 覆盖 17 语；仅 zh-CN / en-US 可索引；`pnpm i18n:check` / `test:i18n` / 定向单测与视觉溢出断言通过。
- 交付物：语言清单测试、`tests/visual/baseline/localized-overflow.visual.spec.ts`、`tests/visual/baseline/localized-core.visual.spec.ts`、`docs/standards/i18n.md`、`.ai/overrides/skills/ui-validator.md`、相关文档。
- 依赖：M4.3。

#### M5.2 全量门禁与 CI

- 目标：运行全量门禁并处理回归；推送后确认 master CI 全绿。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `planning:check` / `ai:check` / `audit:check` 全部通过；CI 在收口 head 全绿（Test / Deploy VitePress / Publish Docker / Run TODO / CodeQL）。
- 交付物：门禁证据（收口记录）。
- 依赖：M1–M4、M5.1。

#### M5.3 归档与状态同步

- 目标：阶段正文迁入归档分片、索引倒序追加、roadmap 指针与状态、backlog 清理、`.session` 同步、收口记录。
- 验收标准：`todo.md` 只留当前状态（或下一阶段登记时更新）；索引覆盖新分片；roadmap 指针正确；backlog 移除已交付的 4 语并保留旧质量与安全候选 5 项 / 英文文档长期边界；`.session` 与规划载体一致。
- 交付物：`docs/plan/archive/todo-archive-phases-40.md`、`docs/plan/archive/roadmap-phases-40.md`、`docs/plan/todo.md`、`docs/plan/todo-archive.md`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`、`docs/design/governance/2026-12-17-phase40-closure.md`（日期按实际收口日）、`.session/current-task.yaml`、`.session/runtime-state.json`。
- 依赖：M5.2。
