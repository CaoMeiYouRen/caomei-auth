# 阶段 38 归档：UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径

> 归档日期：2026-12-15；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-38](./roadmap-phases-38.md)，收口记录见 [2026-12-15-phase38-closure](../../design/governance/2026-12-15-phase38-closure.md)，范围登记见 [2026-12-15-phase38-registration](../../design/governance/2026-12-15-phase38-registration.md)。

- **阶段**：阶段 38「UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径」/ 2026-12-15 登记 → 2026-12-15 收口
- **大条目**：M1 语言面基座与译前口径（已闭环）/ M2 id-ID 翻译与启用（已闭环）/ M3 vi-VN 翻译与启用（已闭环）/ M4 tr-TR 翻译与启用（已闭环）/ M5 就绪度与收口（已闭环）
- **提交清单**：登记 `2a3cfb87`；M1 `45fb76e6`、`f0c9b80f`、`cc554177`（回填 `cc7253a8`）；M2 `e05ad349`、`fb61a335`、`8f932ea6`（回填 `b9e567e5`）；M3 `bda46d3f`、`7af4b03c`、`3c68509c`（回填 `f225f547`）；M4 `eb6753a2`、`0e530687`、`3292e2c9`；M5 `461030b0`、`4b58ff76`（CI 回填 `8961be3a`）、收口提交
- **容量**：5 大条目 / 15 小条目；`git diff --shortstat 2a3cfb87^..461030b0` = 177 files / +16559 / −167（含 7 语 × 18 模块占位骨架与 3 语 × 18 模块译文等生成物；M5 收口文档与 CI 回填追加）
- **质量门**：`eslint`（0 error / 23 既有 warning）、`stylelint`、`typecheck`、`test`（280 文件 / 2136 用例）、`test:coverage`（79.98 / 68.65 / 73.7 / 80.13）、`build`、`i18n:check`（13 语启用 / 4 语停用占位；每语 18 模块 1810 键；`test:i18n` 5 文件 52 用例）、`locale-paths:check`、`lint:duplicate`（4.22%）、`docs:build`、`docs:anchors`（307 文件）、`planning:check`、`ai:check`、`audit:check`、`migration:check-budget` 全部通过；视觉定向 `localized-overflow` + `localized-core` 74/74 通过；CI 在 `4b58ff76` 全绿（Test `49576754238` / Publish Docker `49576754142` / Deploy VitePress `49576754069` / Run TODO `49576754078` / CodeQL `49576753120`；视觉回归 502 passed）
- **Review Gate**：M1.1 R1 Pass → R2 Pass；M1.2 R1 Pass；M1.3 R1 Pass → R2 Pass；M2.1 R1 Pass → R2 Pass；M2.2 R1 Pass → R2 Pass；M2.3 R1 Pass → R2 Pass；M3.1 R1 Pass → R2 Pass；M3.2 R1 Pass → R2 Pass；M3.3 R1 Pass → R2 Pass；M4.1 R1 Pass → R2 Pass；M4.2 R1 Pass → R2 Pass；M4.3 R1 Pass；M5.1 R1 Pass → R2 Pass；M5.2 R1 Pass → R2 Pass；M5.3 R1 Pass（收口提交）
- **未覆盖边界**：3 个新语与既有 ui-ready 语言仍为 `machine+glossary` / `nativeReview=false` / `ui-ready`，未升级 `seo-ready`；未新增新语像素基线；其余 4 语（it-IT / nl-NL / pl-PL / th-TH）保持停用占位；当前阶段结束后无已授权下一阶段

---

## 阶段 38：UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径

_目标：将目标语言面从 10 语扩到 17 码（7 个 caomei-ui 已支持的新语先登记停用并生成占位骨架），交付并启用 id-ID / vi-VN / tr-TR 三语（各 18 模块 / 1810 键，ui-ready、不索引）；在翻译新语种前统一昵称字符集（允许拉丁重音字母）与 2FA 备份码 / 恢复码命名，避免新语种继承旧口径。不改默认语言、SEO 索引口径、文档站语言面与认证端点。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 语言面基座与译前口径 | 3/3 | 已闭环 | `45fb76e6`、`f0c9b80f`、`cc554177` | R1 Pass → R2 Pass（M1.1）；R1 Pass（M1.2）；R1 Pass → R2 Pass（M1.3） | 3 → 3 commits |
| M2 id-ID 翻译与启用 | 3/3 | 已闭环 | `e05ad349`、`fb61a335`、`8f932ea6` | R1 Pass → R2 Pass（M2.1）；R1 Pass → R2 Pass（M2.2）；R1 Pass → R2 Pass（M2.3） | 3 → 3 commits |
| M3 vi-VN 翻译与启用 | 3/3 | 已闭环 | `bda46d3f`、`7af4b03c`、`3c68509c` | R1 Pass → R2 Pass（M3.1）；R1 Pass → R2 Pass（M3.2）；R1 Pass → R2 Pass（M3.3） | 3 → 3 commits |
| M4 tr-TR 翻译与启用 | 3/3 | 已闭环 | `eb6753a2`、`0e530687`、`3292e2c9` | R1 Pass → R2 Pass（M4.1）；R1 Pass → R2 Pass（M4.2）；R1 Pass（M4.3） | 3 → 3 commits |
| M5 就绪度与收口 | 3/3 | 已闭环 | `461030b0`、`4b58ff76`、收口提交 | R1 Pass → R2 Pass（M5.1）；R1 Pass → R2 Pass（M5.2）；R1 Pass（M5.3，收口提交） | 3 → 3 commits |

- **执行顺序**：M1 → M2 → M3 → M4 → M5。M1.2 / M1.3 须在 M2 之前完成；M2–M4 各自按 core → business → admin 三批，18 模块 `TODO:` 清零后才启用该语言；M5.1 依赖三语全部启用，M5.2 依赖全部交付条目，M5.3 依赖 M5.2 与 CI 结论。
- **容量说明**：15 小条目处于 10–15 建议区间；M1 三条（基座 / 昵称 / 2FA 命名）失败面与回滚面独立，不合并；每语三条由 i18n 规范 §13.2 的「语言 × 6 模块」批次固定；M5 就绪度 / 门禁 / 归档按阶段 35 / 36 惯例单列。
- **不做范围**：其余 4 语翻译或启用、母语审校 / `seo-ready`、新语像素基线；文档站语言面与英文正文（6 条待同步 + login-config / api / integrations）；旧候选组合其余 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）；默认语言、认证端点、路由前缀策略、部署配置与 `AGENTS.md`。

### M1 语言面基座与译前口径（P1）

#### M1.1 语言面基座（17 码 Registry、映射与占位骨架）

- 目标：在 `LOCALE_CODES` / `LOCALE_REGISTRY` 登记全部 17 码，新增 id-ID / it-IT / nl-NL / pl-PL / th-TH / tr-TR / vi-VN 7 码先以 `enabled=false` / `readiness=draft` / `switchable=false` / `indexable=false`（`fallbackChain` 为自身 → en-US → zh-CN，`routePrefix` 为 `/<code>`）；同步 BCP 47 映射、auth 边界别名、caomei-ui locale 映射与插件加载器、运行时 loader 语言负向清单；用 `pnpm i18n:scaffold-placeholders` 生成 7 语 × 18 模块占位骨架；更新受影响的语言清单 / 占位 / 就绪度 / 切换器 / 插件 / SEO 测试与文档语言表。
- 验收标准：`pnpm i18n:check` / `test:i18n` 通过；7 新码为停用且 18 模块全 `TODO:` 同构；运行时 loader 负向清单与停用语言一致、构建不产出停用语言懒加载 chunk；现有 10 语的启用面、切换器与可索引口径不变；caomei-ui 映射与加载器类型覆盖全部 17 码；`docs/standards/i18n.md` 与 `.ai/overrides/skills/ui-validator.md` 标注 17 码 / 当前启用集。
- 交付物：`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`utils/shared/seo.ts`、`composables/utils/use-caomei-locale.ts`、`plugins/caomei-locale.ts`、`scripts/i18n/scaffold-placeholder-locales.mjs`、`i18n/locales/<7 语>/**`（生成物）、相关测试与文档。
- 依赖：无。

#### M1.2 昵称字符集策略与提示统一

- 目标：按 D208 放宽 `nicknameSchema` 与 `nicknameValidator`，允许拉丁重音字母（`U+00C0–U+00FF` 字母放行，保留控制字符、空格、NBSP 等排除）；把 zh-CN / zh-TW / ja-JP / ko-KR 的「中英文 / 日语英语 / 韩文英文」提示统一为「字母、数字与常见标点」口径，其余已有语种提示与字符集语义对齐；补重音昵称通过测试与禁用字符拒绝测试。
- 验收标准：`João` / `Conceição` 等重音昵称通过 schema 与 validator；控制字符、普通空格、NBSP 仍被拒绝；长度 2–36 规则不变；zh-CN / zh-TW / ja-JP / ko-KR 提示与其余语种口径一致；`pnpm i18n:check` / 定向单测通过。
- 交付物：`utils/shared/validators.ts`、`utils/shared/validate.ts`、`i18n/locales/{zh-CN,zh-TW,ja-JP,ko-KR}/profile.json`、`tests/unit/utils/shared/validators.spec.ts`、`tests/unit/utils/validate.spec.ts`。
- 依赖：无（须早于 M2–M4 的翻译源文）。

#### M1.3 2FA 备份码 / 恢复码命名统一

- 目标：按 D209 统一 2FA 文案为「备份码 / backup codes」，独立邮箱恢复功能保留「恢复码 / recovery codes」；先修 zh-CN / en-US 源，再同步受影响的 de-DE / ru-RU 等既有译文；补或更新 2FA 文案断言，防止再次混用。
- 验收标准：zh-CN `security.twoFactor.*` 与 `auth.login.twoFactor.*` 统一使用「备份码」；en-US 使用 backup codes，不再出现 "Backup recovery codes"；de-DE / ru-RU 等译文不再出现两套名字；独立 `recoveryCodes.*` 与错误文案中的「恢复码」不被改动；`pnpm i18n:check` / 定向测试通过。
- 交付物：`i18n/locales/{zh-CN,en-US,de-DE,ru-RU}/security.json`（及受影响模块）、相关文案断言测试、`docs/i18n/translation.md` 术语表补注（如需）。
- 依赖：无（须早于 M2–M4 的翻译源文）。

### M2 id-ID 翻译与启用（P1）

#### M2.1 id-ID core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在 `docs/i18n/translation.md` §8 补 Bahasa Indonesia 列并约定人称 / 风格规则。
- 验收标准：6 模块 656 叶子，`TODO:` 0、中文残留 0；键 / 占位符 / 类型与 zh-CN 同构。
- 交付物：`i18n/locales/id-ID/` 对应 6 个 JSON、`docs/i18n/translation.md` 印尼语列与风格规则。
- 依赖：M1.1–M1.3。

#### M2.2 id-ID business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/id-ID/` 对应 6 个 JSON。
- 依赖：M2.1。

#### M2.3 id-ID admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后将 id-ID 以 `ui-ready` 启用并登记 provenance，同步 Registry / 运行时 loader 负向清单 / 邮件消息表 / caomei-ui 注册与测试。
- 验收标准：635 叶子同构、`TODO:` 0；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；邮件表与运行时 loader 覆盖 id-ID；`pnpm i18n:check` / `test:i18n` 与定向单测通过。
- 交付物：剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`server/utils/email/i18n.ts`、`i18n/translation-provenance.json`、相关测试与文档。
- 依赖：M2.1 / M2.2。

### M3 vi-VN 翻译与启用（P1）

#### M3.1 vi-VN core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在 `docs/i18n/translation.md` §8 补 Tiếng Việt 列并约定人称 / 风格规则。
- 验收标准：6 模块 656 叶子，`TODO:` 0、中文残留 0；键 / 占位符 / 类型同构。
- 交付物：`i18n/locales/vi-VN/` 对应 6 个 JSON、`docs/i18n/translation.md` 越南语列与风格规则。
- 依赖：M2.3。

#### M3.2 vi-VN business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/vi-VN/` 对应 6 个 JSON。
- 依赖：M3.1。

#### M3.3 vi-VN admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后将 vi-VN 以 `ui-ready` 启用并登记 provenance，同步 Registry / 运行时 loader 负向清单 / 邮件消息表 / caomei-ui 注册与测试。
- 验收标准：635 叶子同构、`TODO:` 0；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；邮件表与运行时 loader 覆盖 vi-VN；`pnpm i18n:check` / `test:i18n` 与定向单测通过。
- 交付物：剩余 6 个 JSON、Registry / loader / 邮件表 / provenance、相关测试与文档。
- 依赖：M3.1 / M3.2。

### M4 tr-TR 翻译与启用（P1）

#### M4.1 tr-TR core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`；在 `docs/i18n/translation.md` §8 补 Türkçe 列并约定人称 / 风格规则。
- 验收标准：6 模块 656 叶子，`TODO:` 0、中文残留 0；键 / 占位符 / 类型同构。
- 交付物：`i18n/locales/tr-TR/` 对应 6 个 JSON、`docs/i18n/translation.md` 土耳其语列与风格规则。
- 依赖：M3.3。

#### M4.2 tr-TR business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/tr-TR/` 对应 6 个 JSON。
- 依赖：M4.1。

#### M4.3 tr-TR admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后将 tr-TR 以 `ui-ready` 启用并登记 provenance，同步 Registry / 运行时 loader 负向清单 / 邮件消息表 / caomei-ui 注册与测试。
- 验收标准：635 叶子同构、`TODO:` 0；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；完成后 13 语启用、其余 4 语保持停用占位；`pnpm i18n:check` / `test:i18n` 与定向单测通过。
- 交付物：剩余 6 个 JSON、Registry / loader / 邮件表 / provenance、相关测试与文档。
- 依赖：M4.1 / M4.2。

### M5 就绪度与收口（P1）

#### M5.1 13 语就绪度验收

- 目标：验证 13 语在切换器、运行时 loader、邮件消息表、fallback、noindex 与 SEO 过滤 / caomei-ui 注册中的一致行为；更新语言清单测试、`docs/standards/i18n.md`、`docs/i18n/translation.md` 与 `.ai/overrides/skills/ui-validator.md`；为 id-ID / vi-VN / tr-TR 补 390 / 1440 登录、注册、SSO 与 Admin 表格无横向溢出及 noindex 断言。
- 验收标准：切换器列出 13 个启用语言（保持既定顺序）；`ensureLocaleMessageModules` / `EMAIL_MESSAGE_LOCALES` 覆盖 13 语；仅 zh-CN / en-US 可索引；`pnpm i18n:check` / `test:i18n` / 定向单测与视觉溢出断言通过；17 总码中 4 个停用语言仍通过占位门禁。
- 交付物：语言清单测试、`tests/visual/baseline/localized-overflow.visual.spec.ts`（扩展或新增 3 语 390 / 1440 用例）、`tests/visual/baseline/localized-core.visual.spec.ts`（切换器 13 语断言）、文档语言表与 `ui-validator` override。
- 依赖：M4.3。

#### M5.2 全量门禁与 CI

- 目标：运行全量门禁并处理回归；推送后确认 master CI 全绿。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `planning:check` / `ai:check` / `audit:check` 全部通过；CI 在收口 head 全绿（Test / Deploy VitePress / Publish Docker / Run TODO / CodeQL）。
- 交付物：门禁证据（收口记录）。
- 依赖：M1–M4、M5.1。

#### M5.3 归档与状态同步

- 目标：阶段正文迁入归档分片、索引倒序追加、roadmap 指针与状态、backlog 清理、`.session` 同步、收口记录。
- 验收标准：`todo.md` 只留当前状态（或下一阶段登记时更新）；索引覆盖新分片；roadmap 指针正确；backlog 移除已交付的 3 语并保留 4 语 / 英文文档候选；`.session` 与规划载体一致。
- 交付物：`docs/plan/archive/todo-archive-phases-38.md`、`docs/plan/archive/roadmap-phases-38.md`、`docs/plan/todo.md`、`docs/plan/todo-archive.md`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`、`docs/design/governance/2026-12-15-phase38-closure.md`（日期按实际收口日）、`.session/current-task.yaml`、`.session/runtime-state.json`。
- 依赖：M5.2。
