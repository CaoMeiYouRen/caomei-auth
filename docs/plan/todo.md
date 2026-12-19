# 项目待办 (Todo List)

本文档只承载已获授权启动的当前阶段的进度表与大 / 小条目；准入、粒度、进度表与归档规则见 [规划规范](../standards/planning.md)。已收口阶段的索引见 [阶段归档索引](./todo-archive.md)（阶段 1–9 的权威记录见 [规划规范](../standards/planning.md) §4，摘要见 [已完成工作归档](../archive/completed-work.md)），未完成候选统一见 [backlog.md](./backlog.md)。

## 当前状态

**当前阶段：阶段 41「质量安全收口、浮层层级治理与 i18n 审校试点」进行中（2026-12-20 登记，5 大 / 12 小条目，本轮目标 10/12）。** 范围登记见 [2026-12-20-phase41-registration](../design/governance/2026-12-20-phase41-registration.md)。阶段 40「UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）」已于 2026-12-18 收口，归档见 [todo-archive-phases-40](./archive/todo-archive-phases-40.md)、[里程碑](./archive/roadmap-phases-40.md)、[收口记录](../design/governance/2026-12-18-phase40-closure.md)；上一阶段 39「英文文档优化（文档国际化第 2 期）」已于 2026-12-17 收口，归档见 [todo-archive-phases-39](./archive/todo-archive-phases-39.md)、[里程碑](./archive/roadmap-phases-39.md)、[收口记录](../design/governance/2026-12-17-phase39-closure.md)。

未授权方向见 [roadmap.md](./roadmap.md)「后续方向」；候选与阶段顺序见 [backlog.md](./backlog.md)。

## 阶段 41：质量安全收口、浮层层级治理与 i18n 审校试点

_目标：按用户 2026-12-19 裁定组合 ①+②+④，完成旧质量与安全小额修复（#784 忽略、css-what override、站点可服务范围机检、manualSorting 透传、SF-09 上传随机段、FormItem 遗留）、caomei-ui 1.8.0 浮层层级契约治理，以及 UI 语言 seo-ready 单语试点的可自动化前置；母语审校与放量等待用户提供语言 / 审校人 / 预算 / SEO 授权，不扩范围。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 质量与安全小额修复 | 4/4 | 已闭环 | `2944b8bb`、`7cc60d19`、`c9a3e6ce`、`3e8bdb67` | R1 Pass | 4 → 4 |
| M2 caomei-ui FormItem 遗留 | 1/1 | 已闭环 | `c97263a7` | R1 Pass | 1 → 1 |
| M3 1.8.0 浮层层级治理 | 2/2 | 已闭环 | `b32640b1`（+`c3073360`）、`d5f9769e` | R1→R2 Pass | 2 → 2 |
| M4 UI 语言母语审校 / seo-ready 试点 | 2/3 | 进行中 | `5c3baf58`、`16b7983b` | R1 Pass | 3 → 2 |
| M5 质量门与收口 | 1/2 | 进行中 | `491a05ef` | R1 Pass | 2 → 1 |

- **执行顺序**：M1 → M2 → M3 → M4.1 / M4.2 → M5.1；每个小条目独立提交并经独立 Review Gate；本轮可完成量目标 10/12，停在完整可编译且测试全绿的交付点。
- **容量说明**：5 大条目处于 3–8 区间，每大 ≤4 小，12 小条目处于 10–15 建议区间；M4.3 与 M5.2 待外部输入 / 阶段收口条件满足后继续。
- **不做范围**：③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向不并入；不做 commitizen 6 major、tar override、braces 等待项；不擅自把 15 个 ui-ready 语言升级 seo-ready / 放量；不强行退役 dialog-layers；不改 AGENTS.md / 认证 / 部署；不 push、不合并 PR、不关闭 issue。

### M1 质量与安全小额修复（P1）

#### M1.1 依赖与 CI 告警小额修复（#784 忽略 + css-what override）

- 目标：把 `tests/i18n/locale-readiness[.]spec[.]ts` 加入 TODO-to-Issue 忽略，消除误报 issue；通过 `pnpm-workspace.yaml` override 把 `css-what` 升到 8.1.0，清除 3 条 medium 告警并验证 build / 邮件渲染无回归。
- 验收标准：`todo.yml` `IGNORE` 含 `tests/i18n/locale-readiness[.]spec[.]ts` 且 `tests/unit/scripts/todo-workflow.spec.ts` 断言通过；`css-what` 解析为 8.1.0（无 6.x/7.x 残留），`pnpm build` 与邮件模板渲染单测通过；`pnpm-lock.yaml` 仅相关变更，无无关漂移。
- 交付物：`.github/workflows/todo.yml`、`tests/unit/scripts/todo-workflow.spec.ts`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`。
- 依赖：阶段 41 登记完成；css-what override 需回归验证，失败则放弃 override 保留 medium 告警并记录。

#### M1.2 站点可服务范围机检

- 目标：扩展文档链接门禁，要求相对 / 站内链接目标落在 `docs/`、`public/` 或根级 md 页面，并把 `.vitepress/config.ts` 的中文 nav / sidebar 一并纳入校验；清理越界存量链接。
- 验收标准：`scripts/quality/check-doc-anchors.mjs` 对越界已有文件（如 `tests/`、`.github/`、`scripts/`、`i18n/` 源码）判失败，对 `docs/`、`public/`、根级 md 页面与站点路由放行；中文 / 英文 nav / sidebar 死链均被报告；新增单测通过，`pnpm docs:anchors` / `pnpm docs:build` 通过。
- 交付物：`scripts/quality/check-doc-anchors.mjs`、`tests/unit/scripts/doc-anchors.spec.ts`、`docs/plan/drafts/2026-12-19-next-phase-candidates.md`。
- 依赖：M1.1；现有 docs:anchors 基线。

#### M1.3 服务端排序 manualSorting 透传与空排序处理

- 目标：3 个 Admin 服务端排序页（users / oauth applications / sso providers）显式 `manual-sorting`，移除 `controlledSortAccessor` 中性 accessor；第三次点击空排序同步清空受控 `sortField` 并重查，保证表头与数据一致。
- 验收标准：三页均传 `manual-sorting` 且不再导入 `controlledSortAccessor`；空排序事件使 `useDataTable` 清空 `sortField` 并触发加载，表头与数据状态一致；`tests/unit/pages/admin/admin-sort-contract.spec.ts`、相关页面 / composable 单测更新通过；typecheck / lint / test 通过。
- 交付物：`pages/admin/users.vue`、`pages/admin/oauth/applications.vue`、`pages/admin/sso/providers.vue`、`utils/web/data-table-sort.ts`、`composables/core/use-data-table.ts`、`tests/unit/pages/admin/admin-sort-contract.spec.ts`、`tests/unit/pages/admin/users.spec.ts`、`tests/unit/pages/admin/oauth-applications.spec.ts`、`tests/unit/composables/core/use-data-table.spec.ts`。
- 依赖：M1.1；caomei-ui 1.8.0 已提供 `manualSorting`。

#### M1.4 上传 key 随机段密码学修复（SF-09）

- 目标：`server/api/file/upload.post.ts` 用 `crypto.randomUUID()` 派生文件名随机段，移除 `Math.random`。
- 验收标准：上传随机段使用密码学随机（非 `Math.random`），格式符合新契约；单测断言 key 格式与不同上传 key 不相同；上传相关测试通过。
- 交付物：`server/api/file/upload.post.ts`、`tests/unit/server/api/file/upload.post.spec.ts`。
- 依赖：M1.1。

### M2 caomei-ui FormItem 遗留（P1）

#### M2.1 FormItem 标签聚焦冗余清理与直接字段 a11y 接线

- 目标：删除上游 1.7.0+ 已内建的全局 label 聚焦插件 / 工具 / 单测；直接 `CaomeiFormItem` 必填字段（SSO 协议类型、OAuth 认证方式 / 授权类型、SAML 证书）消费插槽 `required` / `aria-required`。
- 验收标准：`plugins/form-label-focus.client.ts`、`utils/web/focus-form-label.ts` 与单测移除且无引用；上述必填控件输出 `aria-required="true"`（静态 / 组件测试覆盖）；label 聚焦由 caomei-ui 内建承担，无 double-focus 回归。
- 交付物：`plugins/form-label-focus.client.ts`、`utils/web/focus-form-label.ts`、`tests/unit/utils/web/focus-form-label.spec.ts`、`components/admin/sso/create-provider-dialog.vue`、`components/admin/sso/saml-config-form.vue`、`components/admin/oauth/create-application-dialog.vue`、`tests/unit/components/admin/form-item-a11y.spec.ts`。
- 依赖：M1；caomei-ui 1.8.0 已内建 label 聚焦并暴露插槽 `required` / `aria-required`。
- 已知遗留（2026-12-20 周审计 UI-03，warning）：`CaomeiSelect` 必填字段（SSO 协议类型 / OAuth 认证方式）实际 DOM 为 `aria-required="false"`（caomei-ui 1.8.0 Select 未向 Reka SelectRoot 传 required，透传属性被覆盖）；静态接线已落、label 聚焦通过，DOM 级语义待上游 / 封装修复后复验，见 [2026-12-20 UI 审计](../design/governance/2026-12-20-ui-audit.md)。

### M3 1.8.0 浮层层级治理（P1）

#### M3.1 浮层层级盘点与契约决策

- 目标：盘点全部浮层（模态 / 锚定 / Toast / Image / 全局控件）的实际层级与 1.8.0 自动分层关系，落定 `dialog-layers.ts` 保留（默认）或退役的决策、理由与后续复审条件。
- 验收标准：新增层级契约文档含组件 / 层级值 / 依据 / 决策 / 未来退役条件；同步 backlog 与 1.8.0 升级记录引用；文档门禁通过。
- 交付物：`docs/design/governance/2026-12-20-floating-layer-contract.md`、`docs/plan/backlog.md`、`docs/design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md`。
- 依赖：M1；caomei-ui 1.8.0 升级已完成。

#### M3.2 浮层层级契约守卫与回归

- 目标：新增契约守卫测试锁定 `dialog-layers.ts` 常量与全局浮层（ThemeToggle / 默认布局 actions、LanguageSwitcher、Admin sidebar、FeedbackButton、GithubCorner）的实际层级值；更新注释并运行既有层级回归。
- 验收标准：`overlay-layer-contract.spec.ts` 覆盖关键层级值与关系并通过；`utils/web/dialog-layers.ts` 注释指向最终契约；既有 `dialog-layers` 单测与（如运行）`dialog-layers.visual.spec.ts` 通过；不改显式 1003 / 1005 行为。
- 交付物：`tests/unit/utils/web/overlay-layer-contract.spec.ts`、`utils/web/dialog-layers.ts`、`tests/unit/utils/web/dialog-layers.spec.ts`。
- 依赖：M3.1。

### M4 UI 语言母语审校 / seo-ready 试点（P1）

#### M4.1 母语审校标准与 seo-ready 放量规范

- 目标：定义 `seo-ready` 母语审校证据、术语确认、核心页视觉抽检、sitemap / hreflang 放量与回退流程；明确需用户提供的试点语言 / 母语审校人 / 预算 / SEO 授权输入。
- 验收标准：新增试点规范文档并同步 i18n 规范 / 翻译文档；不改变任何语言 `readiness` / `indexable` / sitemap / hreflang；文档门禁通过。
- 交付物：`docs/design/governance/2026-12-20-seo-ready-pilot.md`、`docs/standards/i18n.md`、`docs/i18n/translation.md`。
- 依赖：M3；用户输入清单作为 M4.3 前置（不阻塞文档）。

#### M4.2 单语试点自动化预检与回归守卫

- 目标：提供 `seo-ready` 单语预检脚本（校验候选语言 enabled / ui-ready / 不索引 / 台账 `nativeReview=false` / 18 模块 1810 键 / 无 TODO / 键与占位符同构）并加单测；为将来母语审校通过后的独立升级提交提供只读前置。
- 验收标准：`pnpm i18n:check-seo-ready-pilot --locale <code>`（或脚本等价 CLI）可对候选语言输出可执行前置结果，合法候选通过、非法候选给出失败原因；单测覆盖启用 / 就绪度 / TODO / 键 / 占位符等分支；`pnpm i18n:check` 与相关测试通过；不改变任何语言状态。
- 交付物：`scripts/i18n/check-seo-ready-pilot.mjs`、`tests/unit/scripts/check-seo-ready-pilot.spec.ts`、`package.json`。
- 依赖：M4.1。

#### M4.3 单语母语审校与 seo-ready 放量（需外部输入）

- 目标：按用户选定语言与母语审校人完成 18 模块 / 1810 键母语终审、术语确认、核心页视觉抽检，独立提交把该语升级为 `seo-ready` 并接入 sitemap / hreflang（仅该语），同步 Registry / 台账 / 文档。
- 验收标准：用户提供试点语言、母语审校人 / 资质、审校预算 / 时间与 SEO（sitemap / hreflang）放量授权；审校证据与术语确认落档；该语 Registry `readiness=seo-ready` / `indexable=true`、台账移出、sitemap / hreflang 仅输出批准集合；`pnpm i18n:check` / `test:i18n` / SEO 测试 / 核心页视觉与溢出断言通过；其余 14 语保持 ui-ready / noindex。
- 交付物：`i18n/config/locale-registry.ts`、`i18n/translation-provenance.json`、`i18n/locales/`、`docs/design/governance/2026-12-20-seo-ready-pilot.md`、`tests/i18n/locale-readiness.spec.ts`、`utils/shared/seo.ts`。
- 依赖：M4.1 / M4.2；**需用户提供试点语言、母语审校人 / 资质、审校预算 / 时间、术语确认与 SEO 放量授权**。

### M5 质量门与收口（P1）

#### M5.1 本轮交付点全量质量门与证据记录

- 目标：对本轮已完成的 M1–M4 可自动化条目运行全量质量门（lint / lint:css / typecheck / test / coverage / build / locale-paths / i18n / docs / planning / lint:duplicate / 受影响的视觉回归），记录证据并确认停在完整可编译且测试全绿交付点。
- 验收标准：全量门禁通过并写入阶段门禁证据文档；本轮已完成条目均有独立 Review Gate Pass 与提交记录；未完成项 M4.3 / M5.2 保留 `未开始`。
- 交付物：`docs/design/governance/2026-12-20-phase41-gates.md`。
- 依赖：M1、M2、M3、M4.1、M4.2。

#### M5.2 阶段收口与归档

- 目标：M4.3 完成（或用户裁定关闭阶段）后完成阶段收口：归档分片 / 索引 / roadmap 指针 / backlog 清理 / `.session` 同步，并记录最终质量门与 Review Gate。
- 验收标准：阶段全部小条目闭环或按用户裁定处理；归档块 6 项必填、索引倒序无重复、`pnpm planning:check` 通过；`todo.md` / `roadmap.md` / `backlog.md` / `.session/` 同步；最终门禁全绿。
- 交付物：`docs/plan/archive/todo-archive-phases-41.md`、`docs/plan/archive/roadmap-phases-41.md`、`docs/plan/todo.md`、`docs/plan/todo-archive.md`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`。
- 依赖：M4.3（外部输入）与 M5.1。
