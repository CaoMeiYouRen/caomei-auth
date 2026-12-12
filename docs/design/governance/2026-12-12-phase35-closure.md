# 2026-12-12 阶段 35 收口记录：文档站 i18n 路径统一与 fr-FR / de-DE 翻译

> **状态**：已收口。阶段 35 于 2026-12-12 立项，2026-12-12 完成 M1–M5 与本地全量门禁；CI 已在 `f9b6beeb` 全绿。
> **范围登记**：[2026-12-12-phase35-registration](./2026-12-12-phase35-registration.md)（D183–D190）。
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-35.md)、[里程碑](../../plan/archive/roadmap-phases-35.md)、[索引](../../plan/todo-archive.md)。
> **门禁证据**：[本地质量门与实测](./2026-12-12-phase35-gate-evidence.md)。

## 1. 交付结论

- **文档站路径**：英文树迁移到 `docs/i18n/en-US/**`，翻译说明迁到 `docs/i18n/translation.md`；VitePress locale key / 路由前缀统一 `en-US` / `/en-US/`；页面映射、`check-doc-anchors`、导航 / 侧栏、术语表路径同步；旧 `/en/**` 按 D185 不再服务。
- **fr-FR**：18 模块 / 1810 键机翻 + 术语表校订，`ui-ready` 启用（可切换、可访问、不索引）。
- **de-DE**：同 fr-FR；德语 `du`，备份码统一 `Sicherungscodes`。
- **8 语就绪度**：切换器、loader、邮件、fallback、noindex、SEO 过滤全部按 8 语验证；仅 zh-CN / en-US 可索引。
- **阶段外**：无新增范围；ru-RU / pt-BR 保持 draft，留阶段 36。

## 2. 大条目交付

| 大条目 | 结果 |
| :--- | :--- |
| M1 文档站 i18n 路径统一 | 3/3；17 页 rename、`/en-US` 路由、门禁与 4 档浏览器验证。 |
| M2 fr-FR | 3/3；core 656 / business 519 / admin 635 叶，`ui-ready` 启用。 |
| M3 de-DE | 3/3；同 M2；术语与 `du` 口径统一。 |
| M4 8 语就绪度 | 1/1；Registry / loader / 邮件 / SEO / 切换器 / noindex。 |
| M5 收口 | 2/2；本地全量门禁、归档与状态同步。 |

## 3. 质量门

- `lint`（0 error / 23 既有 warning）、`lint:css`、`typecheck`、`test`（277 文件 / 2071 用例）。
- `test:coverage`（Statements 79.94% / Branches 68.65% / Functions 73.47% / Lines 80.08%）。
- `build`、`i18n:check`（8 语 / 10 目录 / 1810 键）、`locale-paths:check`（0 处）、`lint:duplicate`（4.12%）。
- `docs:build`、`docs:anchors`（286 文件）、`planning:check`、`quality:file-size`、`migration:check-budget`。
- **CI**：`be680e4b` 首轮 Test 因 8 语切换器标签顺序失败；`f9b6beeb` 修正后 `Test`（含 Visual Regression）/ `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` / `CodeQL` 全绿。

## 4. Review Gate 轮次

| 条目 | 轮次 | 结论 / 处理 |
| :--- | :--- | :--- |
| M1 | R1 Pass | 迁移、rewrites、映射、门禁与浏览器证据通过；W1–W4 记录为后续。 |
| M2 | R1 Reject → R2 Pass | 占位 / scaffold 清单先随 M3.1 修复；fr-FR 移出后完整 `i18n:check` 通过。 |
| M3 | R1 Reject → R2 Pass | 同上；`Backup-Codes` 改 `Sicherungscodes`，`Sie` 仅代词。 |
| M4 | R1 Pass | 8 语矩阵、indexable、fr/de 测试与边界通过。 |
| M5.1 / M5.2 | R1 Pass / R1 Reject → R2 Pass | M5.1 本地门禁证据；M5.2 归档复审后关闭。 |

## 5. 提交清单

- M1：`1351a674`、`96ce1c96`、`2fe36ac8`
- M2：`d5c43dcf`、`1b07d159`、`b48143e7`（fr-FR static 随 `e25ee490` 交错提交）
- M3：`e25ee490`、`9257a7f7`、`1db0192f`
- M4：`e380fd33`、`92b46ffe`
- M5：`9b0e8967`、本归档提交

**容量**：`git diff --shortstat 34680818..ef4300d1` = 92 files / +4394 / −3864（含两语 3620 行译文、文档迁移与归档提交）。

## 6. 未覆盖边界与后续

- **CI**：已在 `f9b6beeb` 全绿；首次绿前不触发发布，当前条件已满足。
- **视觉长度**：fr-FR / de-DE 未新增专属截图基线；`playwright test --list` 14 用例可解析，发版前人工核对 375 / 1440 的登录、注册、2FA、Admin 表格与切换器。
- **母语审校**：fr-FR / de-DE 仍 `machine+glossary` / `nativeReview=false`，不得升级 `seo-ready`。
- **交错提交**：M2/M3 并行翻译，de-DE core 先于 fr-FR core 提交，归档 SHA 顺序与条目编号不严格一致，属预期；M2.1 的 `static.json` 因并行写入被并入 `e25ee490`。
- **M4 遗留项**：未启用语言样本已在 `92b46ffe` 改为 Registry 派生；SEO 断言基于 `buildSitemapXml` 产物（仅 zh-CN / en-US），非仅 Registry 布尔值。
- **后续**：阶段 36 候选为 ru-RU / pt-BR 翻译与 10 语就绪度；文档国际化第 2 期正文扩容、caomei-ui 7 语仍在 backlog。
