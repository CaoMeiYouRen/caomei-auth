# 2026-12-20 阶段 41 收口：质量安全收口、浮层层级治理与 i18n 审校试点

> **状态**：阶段 41 本轮 10/12 小条目已闭环；用户 2026-12-20 裁定「先推送本地提交，M4.3 延后并进入阶段 41 收口」，阶段于 2026-12-20 归档。M4.3 单语母语审校 / `seo-ready` 放量未开始，已迁入 backlog 候选（无阶段编号）。
> **范围**：[阶段 41 范围登记](./2026-12-20-phase41-registration.md)（D233–D242）
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-41.md)｜[里程碑](../../plan/archive/roadmap-phases-41.md)｜[索引](../../plan/todo-archive.md)｜[全量门禁证据](./2026-12-20-phase41-gates.md)｜[安全审计](./2026-12-20-security-audit.md)｜[UI 审计](./2026-12-20-ui-audit.md)

## 1. 交付结论

- **M1 质量与安全小额修复（4/4）**：`todo.yml` 忽略 locale-readiness TODO 误报；`css-what` override 8.1.0 曾随 M1.1 上线，因 2026-12-20 Vercel 生产 `ERR_REQUIRE_ESM` 事故由 `8b7b1a46` 回滚（见 [事故记录](./2026-12-20-css-what-esm-production-incident.md)）；`docs:anchors` 增加站点可服务范围与中文 nav 校验；Admin 三页显式 `manual-sorting` 与空排序清空 `sortField`；上传随机段改用 `crypto.randomUUID()`。
- **M2 caomei-ui FormItem 遗留（1/1）**：删除冗余 label 聚焦插件 / 工具 / 单测，直接 `CaomeiFormItem` 必填字段接 `required` / `aria-required`；浏览器定向验证 label 点击聚焦通过。
- **M3 1.8.0 浮层层级治理（2/2）**：落档浮层层级契约（盘点 + D237 保留显式 1003 / 1005 决策 + 未来退役条件）与契约守卫，修正 tour 说明；未改显式层级值。
- **M4 i18n 审校 / seo-ready 试点（原 3 小条目交付 2，M4.3 延后迁入 backlog 候选，归档表按 2/2 计、容量 3 → 2）**：交付单语试点规范与只读预检脚本 `i18n:check-seo-ready-pilot`；不改变任何语言 `readiness` / `indexable` / sitemap / hreflang。M4.3 需用户提供试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、SEO 放量授权与回退确认人，按 2026-12-20 裁定迁入 backlog 候选。
- **M5 质量门与收口（2/2）**：全量非视觉门禁通过；2026-12-20 安全 / UI 周审计完成并回填 #786 与 `audit-status.md`（`nextAudit=2026-12-27`）；历史 review suggest 全部修复并复审 Pass；归档、索引、roadmap、backlog 与 `.session` 同步。

## 2. 提交清单

| 条目 | 提交 |
| :--- | :--- |
| 阶段登记 | `30712a52`（状态同步 `d6b449f8`） |
| M1.1 / M1.2 / M1.3 / M1.4 | `2944b8bb` / `7cc60d19` / `c9a3e6ce` / `3e8bdb67` |
| M2.1 | `c97263a7` |
| M3.1 / M3.2 | `b32640b1`（tour 修正 `c3073360`）/ `d5f9769e` |
| M4.1 / M4.2 | `5c3baf58` / `16b7983b` |
| M5.1 | `491a05ef`（回填 `723478d9`） |
| 历史 suggest 修复 | `b78028b4` / `ae8b793f` / `a4fb02ed` / `5ffa62ed` |
| 周审计与证据校准 | `f2551c35` / `71102af1` / `68a60b1d` |
| M5.2 | `4fddeddc`（R1 Reject：预写完成态）→ 修正提交 R2 Pass |

`git diff --shortstat 208e54a0..68a60b1d` = **49 files / +1352 / −256**（含阶段 41 全部代码 / 文档 / 测试 / 审计；不含收口提交文档）。本地提交已按用户 2026-12-20 授权推送 `master`（`889973d7..168084dd`，含收口提交 `4fddeddc` 与 R2 修正提交 `168084dd`）。

## 3. 质量门

| 门 | 结果 |
| :--- | :--- |
| `typecheck` / `lint` / `lint:css` | 通过；lint 0 error / 23 既有 warning |
| `test:coverage` | 282 文件 / 2149 用例通过；Statements 79.97% / Branches 68.71% / Functions 73.55% / Lines 80.11% |
| `coverage:check` | 通过（pages 73.54% / plugins 97.89% / 关键页面 2/2） |
| `build` / `docs:build` | 通过（M5.1 gate 1m39s；suggest 后复跑 2m33s；docs:build 36.95s，M5.1 记录 48.04s） |
| `docs:anchors` / `docs:front-door` / `lint:md:check` | 通过（收口落档后 353 文件；M5.1 gate 记录 350；前门门禁 warning-only 无 error） |
| `planning:check` / `ai:check` / `audit:check` | 通过（`nextAudit=2026-12-27`） |
| `i18n:check` / `test:i18n` | 通过（17 语状态未变；5 文件 40 用例） |
| `locale-paths:check` / `lint:duplicate` / `migration:check-imports` / `migration:check-budget` | 通过（0/170；4.86% / 665 clones；CSS +7.21%） |
| 安全告警门禁 | 通过（critical 0 / high 22 = 21 tar + Code Scanning #20 误报 / medium 5 非阻塞；Code Scanning open 0） |
| 视觉定向 | `dialog-layers.visual.spec.ts` 3 passed；阶段 41 临时定向 4 passed（label 聚焦 / 必填语义 / 390 与 1440 无横向溢出）；全量视觉复用阶段 40 550 passed |
| 周审计 | 2026-12-20 安全 / UI 周审计 Pass，见 [安全审计](./2026-12-20-security-audit.md)、[UI 审计](./2026-12-20-ui-audit.md) |

## 4. Review Gate

| 条目 | 轮次与结论 |
| :--- | :--- |
| 阶段登记 | R1 Reject → R2 Pass |
| M1.1 / M1.2 / M1.3 / M1.4 / M2.1 | R1 Pass |
| M3.1 / M3.2 / M4.1 / M4.2 | R1 Pass（M3.1 R2 Pass 关闭 tour warning） |
| M5.1 | R1 Pass |
| 历史 suggest 与周审计 | R1 Pass（`b78028b4`..`71102af1`，4 项 warning 已修复关闭）；`68a60b1d` 口径修正经收口复审确认 |
| M5.2 收口记录 | `4fddeddc` R1 Reject（预写完成态，见 `artifacts/review-gate/2026-12-20-phase41-closure.md`）→ 修正提交 R2 Pass（见同报告 Round 2） |

审查记录位于 gitignored `artifacts/review-gate/2026-12-20-phase41-*.md`（m1-m2 / m3-m4 / delivery / followups-audit）。

## 5. 偏差与决策

- **浮层层级保留**：caomei-ui 1.8.0 自动第 2/3 层 1100–1200 会高于 `ThemeToggle` / 默认布局 actions（1100）等全局浮层，阶段 41 按 D237 保留显式 1003 / 1005，不退役。
- **seo-ready 只做前置**：M4.1 / M4.2 只落规范与只读预检，不改 Registry / provenance / SEO / sitemap / hreflang；M4.3 延后并迁入 backlog。
- **#786 周审计与 suggest**：用户裁定先处理周审计与历史 suggest；补做 2026-12-20 安全 / UI 周审计并回填 `audit-status.md`，结论评论到 #786；4 组历史 suggest 全部修复；2026-12-20 用户指示关闭已确认完成的 open issue，#786 与 #783 已关闭并留说明（#114 讨论帖保留 open）。
- **UI-03 warning**：真实浏览器验证发现 `CaomeiSelect` 必填字段（SSO 协议类型 / OAuth 认证方式）DOM `aria-required=false`（caomei-ui 1.8.0 Select 未向 Reka SelectRoot 传 required，透传属性被覆盖）；不影响功能 / 视觉 / 安全，维持 warning 并同步 todo / backlog / gates；**2026-12-21 已随 caomei-ui 1.9.0 修复并复验关闭**（见 [1.9.0 升级与复测](./2026-12-21-caomei-ui-1.9.0-upgrade.md)）。
- **推送授权**：用户 2026-12-20 选择「先推送本地提交，M4.3 延后并进入阶段 41 收口」，已推送 `889973d7..68a60b1d`；收口 `4fddeddc` 与 R2 修正提交 `168084dd` 已于 2026-12-20 推送 `master`（`origin/master=168084dd`）；#786 / #783 已在用户 2026-12-20 指示下关闭。

## 6. 未覆盖边界

- M4.3 母语审校、术语确认、核心页抽检与 `seo-ready` 放量未执行；15 个语言仍为 `ui-ready` / `nativeReview=false` / `noindex`，仅 zh-CN / en-US 为 `seo-ready`。
- UI-03 已于 2026-12-21 随 caomei-ui 1.9.0 修复并完成真实浏览器 DOM 复验；1.9.0 视觉回归既有 550 条用例全部通过（分批复跑，无基线更新）。
- #786 周审计 issue 与 #783 提案 issue 已于 2026-12-20 按用户指示关闭并留说明；#114 讨论类保持不变（open）；#787（TODO-to-Issue 对 `check-seo-ready-pilot.spec.ts` 注释的误报）仍 open，待后续按流程处理。
- tar 21 high（+ Code Scanning #20 误报）豁免至 2027-03-31、tar 1 moderate 与 `commitizen` glob 7 medium 继续跟踪；`braces` 等上游 3.0.3；`css-what` #421–423 medium 已按 [研判记录](./2026-12-20-css-what-advisory-triage.md) 以 `tolerable_risk` dismiss（不阻塞发布，附复核条件）。
- ③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向、英文文档长期边界保留 backlog；阶段结束后无已授权下一阶段。

## 7. 后续动作

1. M4.3 单语 `seo-ready` 试点：待用户提供试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、SEO 放量授权、回退确认人后另行推进；先运行 `pnpm i18n:check-seo-ready-pilot --locale <code>` 预检。
2. UI-03：已于 2026-12-21 随 caomei-ui 1.9.0 修复并复验关闭；后续关注 1.9.0 新能力（`--caomei-z-global` / Dialog maximizable 等）按需评估。
3. 下一次周审计 `nextAudit=2026-12-27`；发布前按 `pnpm audit:release` 生成证据并处理 critical / high 告警。
4. ③ / ⑤ / 英文文档长期边界与依赖跟踪项按 backlog 优先级另行评估立项；#114 讨论帖保持 open。
