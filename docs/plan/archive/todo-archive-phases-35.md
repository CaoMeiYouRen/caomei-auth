# 阶段 35 归档：文档站 i18n 路径统一与 fr-FR / de-DE 翻译

> 归档日期：2026-12-12；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-35](./roadmap-phases-35.md)，收口记录见 [2026-12-12-phase35-closure](../../design/governance/2026-12-12-phase35-closure.md)，范围登记见 [2026-12-12-phase35-registration](../../design/governance/2026-12-12-phase35-registration.md)。

- **阶段**：阶段 35「文档站 i18n 路径统一与 fr-FR / de-DE 翻译」/ 2026-12-12 经用户选择方案 C 立项（D183–D190）→ 2026-12-12 收口
- **大条目**：M1 文档站 i18n 路径统一（已闭环）/ M2 fr-FR（已闭环）/ M3 de-DE（已闭环）/ M4 8 语就绪度（已闭环）/ M5 收口（已闭环）
- **提交清单**：M1 `1351a674`、`96ce1c96`、`2fe36ac8`；M2 `d5c43dcf`、`1b07d159`、`b48143e7`（fr-FR static 随 `e25ee490` 交错提交）；M3 `e25ee490`、`9257a7f7`、`1db0192f`；M4 `e380fd33`、`92b46ffe`；M5.1 `9b0e8967`；M5.2 收口提交（SHA 由后续回填提交补齐）
- **容量**：`git diff --shortstat 34680818..9b0e8967` = 88 files / +4297 / −3865（含两语 3620 行译文与文档迁移；`9b0e8967` 是 M5.2 之前的最后一个提交，归档提交另计）
- **质量门**：`lint`（0 error / 23 既有 warning）、`lint:css`、`typecheck`、`test`（277 文件 / 2071 用例）、`test:coverage`（79.94% / 68.65% / 73.47% / 80.08%）、`build`、`i18n:check`（8 语 / 10 目录 / 1810 键）、`locale-paths:check`、`lint:duplicate`（4.12%）、`docs:build`、`docs:anchors`（286 文件）、`planning:check`、`quality:file-size`、`migration:check-budget` 全部通过；CI 待推送后回填
- **Review Gate**：M1 R1 Pass；M2 R1 Reject → R2 Pass；M3 R1 Reject → R2 Pass；M4 R1 Pass；M5.1 R1 Pass（本地门禁证据）；M5.2 R1 Reject → R2 Pass
- **未覆盖边界**：CI 未运行；fr-FR / de-DE 视觉长度未新增截图基线（`--list` 14 用例可解析）；两语保持 `machine+glossary` / `nativeReview=false`；M2/M3 因并行翻译交错提交，提交 SHA 顺序与条目编号不严格一致

---

## 阶段 35：文档站 i18n 路径统一与 fr-FR / de-DE 翻译

_目标：把文档站英文树迁到 `docs/i18n/en-US/**` 并统一 `/en-US/**` 路由前缀；交付 fr-FR 与 de-DE 两语（各 18 模块 / 1810 键）并以 `ui-ready` 启用；完成 8 语就绪度验收。不改默认语言、认证端点与 SEO 索引口径。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 文档站 i18n 路径统一 | 3/3 | 已闭环 | `1351a674`、`96ce1c96`、`2fe36ac8` | R1 Pass | 3 → 3 |
| M2 fr-FR 翻译与启用 | 3/3 | 已闭环 | `d5c43dcf`、`1b07d159`、`b48143e7`（M2.1 static 交错 `e25ee490`） | R1 Reject → R2 Pass | 3 → 3 |
| M3 de-DE 翻译与启用 | 3/3 | 已闭环 | `e25ee490`、`9257a7f7`、`1db0192f` | R1 Reject → R2 Pass | 3 → 3 |
| M4 8 语就绪度验收 | 1/1 | 已闭环 | `e380fd33`、`92b46ffe` | R1 Pass | 1 → 1 |
| M5 收口 | 2/2 | 已闭环 | M5.1 `9b0e8967`、M5.2 收口提交（SHA 后补） | M5.1 R1 Pass（本地门禁证据）；M5.2 R1 Reject → R2 Pass | 2 → 2 |

- **执行顺序**：M1 → M2 → M3 → M4 → M5；每语言三批完成后启用，避免 TODO 暴露。
- **不做范围**：ru-RU / pt-BR、母语审校与 `seo-ready`、文档国际化第 2 期正文扩容、caomei-ui 多出的 7 语。
- **阶段外**：安全 / UI 周审计按 §7.6 节奏执行，不单列条目；Dependabot `css-what` medium 为上游阻塞，不列入本阶段。

### M1 文档站 i18n 路径统一（P1）

#### M1.1 目录与 VitePress 配置迁移

- 目标：`docs/en/**` 迁到 `docs/i18n/en-US/**`，翻译说明迁到 `docs/i18n/translation.md`；VitePress locale key / 路由前缀统一为 `en-US`；`locales` / `rewrites` / `nav` / `sidebar` 同步；先以单页实验确认 `docs/i18n/` 解析口径。
- 验收标准：`docs/i18n/en-US/` 下页面可构建并渲染在 `/en-US/**`；`docs/i18n/translation.md` 可访问；旧 `/en/**` 处理结论（别名或接受 404）写入登记 / 收口记录。
- 交付物：`.vitepress/config.ts`、`docs/i18n/**`、`.vitepress/i18n-page-map-node.mjs`、`scripts/quality/doc-routes.mjs`、`tests/unit/vitepress/i18n-page-map.spec.ts`。
- **超阈值说明**：目录迁移涉及 17 个文件 rename，均为路径移动、正文不变；按「同一小条目可多次条目提交」处理，不拆分为新条目以免阶段小条目数超过 15。

#### M1.2 页面映射、门禁与测试更新

- 目标：页面映射英文路由改 `/en-US/**`；`check-doc-anchors` 的英文前缀 / rewrites 解析、英文页覆盖与导航检查同步；更新 translation.md §7 与相关回归用例。
- 验收标准：仓库内无残留 `/en/` 文档路由；`pnpm docs:anchors` 通过；新增用例能拦截旧前缀 / 错误 locale key。
- 交付物：`.vitepress/i18n-page-map.mjs`、`docs/i18n/translation.md`、`scripts/quality/check-page-map.mjs`、`scripts/quality/check-doc-anchors.mjs`、`tests/unit/vitepress/i18n-page-map.spec.ts`、`tests/unit/scripts/doc-anchors.spec.ts`。
- 依赖：M1.1。

#### M1.3 文档构建、链接与浏览器验证

- 目标：全量构建与链接门禁；375 / 768 / 1024 / 1440 浏览器核对 `/en-US/` 切换、未映射回退与默认语言入口隐藏。
- 验收标准：`pnpm docs:build`、`docs:anchors`、`lint:md:check` 通过；四档浏览器核对通过；旧 `/en/**` 行为符合 M1.1 结论。
- 交付物：验证记录（`docs/design/governance/` 或门禁证据）、必要的链接修正。
- 依赖：M1.2。

### M2 fr-FR 翻译与启用（P1）

#### M2.1 fr-FR core 6 模块

- 目标：翻译 `app` / `common` / `errors` / `validation` / `auth` / `static`，键 / 占位符 / 类型与 zh-CN 同构，按术语表校订。
- 验收标准：6 模块 656 叶子，`TODO:` 0、残留 CJK 0；`pnpm i18n:check-sync` 通过。
- 交付物：`i18n/locales/fr-FR/` 对应 6 个 JSON。
- 依赖：M1（文档迁移不阻塞翻译，但按阶段顺序先完成 M1）。

#### M2.2 fr-FR business 6 模块

- 目标：翻译 `profile` / `security` / `oauth` / `sso` / `demo` / `email`。
- 验收标准：519 叶子同构；邮件占位符完整；术语与 core 一致。
- 交付物：`i18n/locales/fr-FR/` 对应 6 个 JSON。
- 依赖：M2.1。

#### M2.3 fr-FR admin 6 模块与启用

- 目标：翻译 `admin` / `admin-users` / `admin-oauth` / `admin-sso` / `admin-logs` / `server-only`；18 模块清零后以 `ui-ready` 启用并登记 provenance。
- 验收标准：635 叶子同构；Registry `enabled=true` / `readiness=ui-ready` / `indexable=false`；email 消息表与运行时 loader 同步；`i18n:check` / `test:i18n` 通过。
- 交付物：剩余 6 个 JSON、`i18n/config/locale-registry.ts`、`i18n/config/locale-runtime-loader.ts`、`server/utils/email/i18n.ts`、`i18n/translation-provenance.json`、相关测试与文档。
- 依赖：M2.1 / M2.2。

### M3 de-DE 翻译与启用（P1）

#### M3.1 de-DE core 6 模块

- 目标 / 验收 / 交付物：同 M2.1，语言为 de-DE。
- 依赖：M2.3（复用同批次流程与门禁）。

#### M3.2 de-DE business 6 模块

- 目标 / 验收 / 交付物：同 M2.2，语言为 de-DE。
- 依赖：M3.1。

#### M3.3 de-DE admin 6 模块与启用

- 目标 / 验收 / 交付物：同 M2.3，语言为 de-DE；完成后 8 语启用。
- 依赖：M3.1 / M3.2。

### M4 8 语就绪度验收（P1）

#### M4.1 切换器、loader、邮件与 SEO 口径

- 目标：验证 8 语在切换器、运行时 loader、邮件消息表、fallback、noindex 与 SEO 过滤中的一致行为；更新语言清单测试与 `ui-validator` override。
- 验收标准：切换器列出 8 语；`ensureLocaleMessageModules` 覆盖 8 语；`EMAIL_MESSAGE_LOCALES` 覆盖 8 语；仅 zh-CN / en-US 进入 sitemap / hreflang；`pnpm i18n:check` / `test:i18n` / 定向单测通过。
- 交付物：语言清单测试、`tests/unit/components/language-switcher.spec.ts`（如需要）、`.ai/overrides/skills/ui-validator.md`、必要的文档。
- 依赖：M2.3 / M3.3。

### M5 收口（P0）

#### M5.1 全量门禁与 CI

- 目标：跑全量门禁与 CI，复核文档前缀迁移与两语翻译未影响既有 6 语。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `planning:check` 全绿；CI 全绿。
- 交付物：门禁证据、必要修正。
- 依赖：M1–M4。

#### M5.2 归档与状态同步

- 目标：归档阶段正文、更新索引 / roadmap / backlog；确认 `AGENTS.md` 无需变更。
- 验收标准：归档块 6 项齐全；索引 / roadmap / backlog 指针一致；阶段状态可发布；ru-RU / pt-BR 候选保留。
- 交付物：归档分片、索引、roadmap、收口记录。
- 依赖：M5.1。
