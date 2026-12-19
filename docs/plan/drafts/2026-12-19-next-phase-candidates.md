# 下一阶段候选规划草案（2026-12-19）

> **状态：草案，未立项。** 本文件只用于供用户审查、取舍与授权，不构成启动授权：未写入 `todo.md`、未分配阶段编号、未创建阶段登记、未改动代码、未执行审计任务。用户选定后，再按 [规划规范](../../standards/planning.md) 登记阶段并同步 `todo.md` / `roadmap.md` / `.session/`。
>
> 背景：阶段 40「UI 语言面第二轮」已于 2026-12-18 收口归档，当前无进行中阶段（[todo.md](../todo.md)（第 7 行））。2026-12-19 完成 `caomei-ui` 1.8.0 升级并记录了浮层层级后续评估（[1.8.0 升级记录](../../design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md)）；open issue #786 周审计今日到期。

## 0. 结论摘要

- **推荐方案：① 质量与安全小额修复组合**（旧质量与安全 5 项 + `caomei-ui` FormItem / label 遗留；约 5–6 大 / 11–14 小条目，自动程度高、范围清晰、无需外部产能）。
- **备选方案：② 1.8.0 后续浮层层级治理**（低工作量、承接刚完成的 1.8.0 升级；需要一次层序决策；不退役也可只落契约）。
- **前置自动项**：完成 2026-12-19 周审计 #786 并更新 [audit-status.md](../../design/governance/audit-status.md)，不占阶段编号；#783 建议由维护者确认关闭。
- **暂不建议立即立项**：③ Admin 数据表移动端卡片化（需设计先行，2/2 分但成本/设计不确定性最高）、④ UI 语言母语审校 / `seo-ready`（需母语人工与 SEO 决策）、⑤ 开发者生态 / 企业级长期方向（需业务场景）。
- **不纳入本轮的阻塞项**：`braces`（上游 3.0.3 无补丁）、`commitizen` 4.x 的 `glob` 7（需 major 升级 + engines 适配）、`tar` 21 条 high 豁免 + 1 条 medium 非阻塞（上游 `@mapbox/node-pre-gyp` 未支持 tar 8；high 豁免至 2027-03-31）。

## 1. 当前状态取证（2026-12-19）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 规划状态 | 当前无进行中阶段；阶段 40 已 2026-12-18 收口归档；下一阶段须经需求评估与用户授权后登记 | [todo.md:7](../todo.md)、[roadmap.md:8](../roadmap.md)、[todo-archive-phases-40](../archive/todo-archive-phases-40.md) |
| 仓库状态 | `master` @ `889973d7`（origin/master 同步；取证时工作区干净，本次规划仅新增本草案与 backlog 指针）；最近发布 1.22.0；caomei-ui 1.8.0 已合入，master CI（Test / Publish Docker / Pages / TODO）成功 | `git status` / `git log` / `gh run list`（2026-12-19 只读核对） |
| 审计节奏 | lastAudit / lastSecurityAudit / lastUiAudit = 2026-12-12（verified）；`nextAudit = 2026-12-19`（今日到期）；周审计 #786 清单未勾选 | [audit-status.md:16-25](../../design/governance/audit-status.md)、GitHub #786 |
| 未结 issue | open PR 0；open issue：#786（周审计提醒）、#783（文档前门提案，阶段 37 已交付仍 OPEN）、#114（反馈 / 交流群，讨论类） | `gh issue list` / `gh pr list`（2026-12-19） |
| 告警现状 | Dependabot open：`css-what` 3（medium，候选 ① 处理）、`glob` 1（medium，commitizen 4.x，待 major）、`tar` 22（21 high 按 no-fix 豁免至 2027-03-31；1 medium #406 不登记豁免、非阻塞）；Code Scanning 0 open | GitHub API（2026-12-19）；[tar 豁免复核](../../design/governance/2026-12-07-tar-exemption-review.md) |
| 国际化现状 | 17 个语言码全部启用；仅 zh-CN / en-US 为 `seo-ready`、`indexable=true`；其余 15 语为机翻 + 术语表 `ui-ready`（`nativeReview=false`、不索引）；无 sitemap / hreflang 放量 | [locale-registry.ts](../../../i18n/config/locale-registry.ts)、[backlog:135](../backlog.md)、阶段 40 收口 §6 |
| 1.8.0 遗留 | `dialog-layers.ts` 手动层级（二级 1003 / 确认框 1005）暂不退役；1.8.0 自动分层第 2/3 层为 1100–1200 档，会高于 ThemeToggle / 默认布局语言切换器（1100），Demo `GithubCorner` 9999 仍更高 | [1.8.0 升级记录 §4.2](../../design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md)、[backlog:139](../backlog.md) |
| 旧候选组合 | 阶段 37 登记的旧质量与安全候选 5 项仍保留未授权（#784 忽略修复、css-what 8.1.0 override、站点可服务范围机检、caomei-ui `manualSorting` 采纳、SF-09 上传 key 随机段） | [backlog:230,234](../backlog.md)、阶段 40 收口 §6 |

## 2. 评分与候选总览

沿用 [backlog 优先级双轴](../backlog.md#0-优先级评分视图当前期)（重要 / 紧急 1–5 整数）；既有分数写于括号，本次新评估写「本次评估」并注明依据。

| 候选 | 重要 | 紧急 | 建议 | 可自动化程度 |
| :--- | :-: | :-: | :--- | :--- |
| ① 质量与安全小额修复组合（旧 5 项 + FormItem 遗留） | 2（2） | 1（1） | **推荐优先** | 高（机械修复 + 门禁；css-what 需一次回归审查） |
| ② 1.8.0 后续浮层层级治理 | 2（本次评估） | 1（本次评估） | **备选 / 可与①商量先后** | 高（盘点 + 契约 + 测试；需一次层序决策） |
| ③ Admin 数据表移动端卡片化 | 2（2，取 §0） | 2（2，取 §0） | 需先设计；排期 | 低（行 / 列映射、库层 vs 页面层需取舍） |
| ④ UI 语言母语审校 / `seo-ready` 升级 | 2（本次评估） | 1（本次评估） | 延后；需母语人工与 SEO 决策 | 低（外部母语审校；15 语不可单阶段容纳） |
| ⑤ 长期方向评估：开发者生态 / 企业级 | 未评估 | 未评估 | 仅保留方向，不建议本周期立项 | 低（需业务场景 / RFC） |

> 评分说明：① / ③ 沿用 backlog 既有分（③ 取 backlog §0 评分视图的 2/2；backlog §3.4 / §4.1 正文仍保留早期 2/1 口径，正式立项登记时需复核并统一两处）；② 为 2026-12-19 新增候选，承接 1.8.0 升级评估（不阻断当前功能、但手动层级与自动分层并存存在后续嵌套风险，故重要 2 / 紧急 1）；④ 为 15 个 ui-ready 语言的后续（无索引放量压力，需外部人力，故重要 2 / 紧急 1）；⑤ 未评分，不以未评估方向作为高优先依据。

## 3. 前置自动项与排除项

### 3.1 前置自动项（不占阶段编号）

- **周审计 #786（2026-12-19 到期）**：按 [audit-status.md](../../design/governance/audit-status.md) 与 issue #786 清单执行安全 / UI 定向审计（复核本周敏感 diff、Dependabot / Code Scanning / 豁免台账；本周 UI 变更做定向审计），回复 #786 并更新 `audit-status.md` 的 `lastAudit` / `lastSecurityAudit` / `lastUiAudit` / `nextAudit`。可作为任何下一阶段的前置自动项，不占新阶段编号；本规划任务不执行该审计。
- **#783 清理（需维护者确认）**：阶段 37 已交付 issue #783 的 P0/P1/P2，但 issue 仍 OPEN，建议维护者确认后评论并关闭，避免开放 issue 噪声；不阻塞下一阶段。

### 3.2 不纳入本轮的阻塞 / 延后项

- **`braces`（重要 3 / 紧急 2）**：上游最新仍为 3.0.3，无 ≥3.0.4 补丁，只能等待，不能作为可启动候选（[backlog:105](../backlog.md)）。
- **`commitizen` 4.x 的 `glob` 7.2.3（2/1）**：唯一消除路径是升级 `commitizen` 6 major（engines 要求高于当前项目 engines，且需重验 `pnpm commit` 与 `cz-conventional-changelog-cmyr` 适配）；按「依赖大版本先跟踪」原则不并入①，待单独评估或上游兼容方案（[backlog:109](../backlog.md)）。
- **`tar` 22 条告警（21 high + 1 medium）**：唯一入口 `@vercel/nft → @mapbox/node-pre-gyp`（构建期），上游最新仍声明 `tar ^7.4.0`；21 条 high 由 no-fix 豁免跟踪至 2027-03-31，medium #406 不登记豁免（不阻塞发布，随 tar 8 升级修复）；不新增豁免、不强制 override（[tar 豁免复核](../../design/governance/2026-12-07-tar-exemption-review.md)）。

## 4. 候选详情

### ① 质量与安全小额修复组合（推荐）

**目标**：清空阶段 40 收口后保留的旧质量与安全候选 5 项，并把 `caomei-ui` 1.8.0 后确认的 FormItem / label 遗留纳入同批闭环，用低风险、可自动验证的小改动减少依赖告警与质量债，不引入新功能。

**范围条目**

1. **#784 TODO-to-Issue 忽略修复**：`.github/workflows/todo.yml` 的 `IGNORE` 增加 `tests/i18n/locale-readiness[.]spec[.]ts`，同步 `tests/unit/scripts/todo-workflow.spec.ts` 断言与忽略说明；消除就绪度测试中 `TODO` 字样产生的误报 issue。
2. **`css-what` 8.1.0 override**：在 `pnpm-workspace.yaml` 的 `overrides` 强制 `css-what` 到 8.1.0（仅用于运行期邮件渲染 `mjml → juice → cheerio` 与构建期 `svgo → css-select` 链路），更新 lockfile，回归 `pnpm build` 与邮件渲染输出 / 相关单测；消除 3 条 medium 告警 #421–423。
3. **站点可服务范围机检**：在 `scripts/quality/check-doc-anchors.mjs`（或同目录新门禁，优先复用现有 docs 门禁）校验相对链接目标只落 `docs/`、根级页面或 `public/`，覆盖 `.json` / `.ts` / `.png` 等资源扩展名与中文 nav / sidebar 泛化；补单测、`package.json` 脚本与 `test.yml` 接线、文档规范说明。
4. **`caomei-ui manualSorting` 透传**：4 个服务端排序页（`pages/admin/users.vue`、`pages/admin/oauth/applications.vue`、`pages/admin/sso/providers.vue`、`components/admin/logs/logs-table.vue`）显式传 `manual-sorting`，移除 `controlledSortAccessor` / 中性 accessor；处理受控排序第三次点击的空排序（表头与数据状态保持一致）；更新 `tests/unit/pages/admin/admin-sort-contract.spec.ts` 等守卫。
5. **SF-09 上传 key 随机段**：`server/api/file/upload.post.ts:202` 将 `Math.random().toString(36)` 改为 `crypto.randomUUID()`（或等效密码学随机段），补单测。
6. **FormItem 必填 / label 遗留**：删除上游 1.7.0+ 已内建 label 聚焦后的冗余 `plugins/form-label-focus.client.ts`、`utils/web/focus-form-label.ts` 与单测；直接 `CaomeiFormItem + CaomeiSelect` 字段（如 SSO 协议类型）消费插槽 `field.required` / `field['aria-required']`。

**预期收益**：减少 `css-what` medium 告警与 TODO 误报噪声；补齐文档链接与上传路径的安全 / 工程守卫；修正 Admin 服务端排序的交互契约；移除冗余焦点插件并补字段可访问性；清空旧 5 项与 FormItem 遗留，降低后续阶段干扰。

**验收标准**

- #784 的忽略项与断言生效（未来就绪度测试含 `TODO` 不产生 issue），真实源码不被忽略。
- `css-what` 3 条 medium 告警清零（或若回归不通过，按风险 / 放弃条件保留告警并记录）；`pnpm audit` / 依赖树无新增告警；`pnpm build` 与邮件渲染回归测试（含 Mjml / juice / cheerio 输出）通过。
- 文档站门禁可拦截非站点资源相对链接，现有文档零误报；`docs:anchors` / `docs:build` / `lint:md:check` 通过。
- 服务端排序页排序结果由服务端驱动，第三次点击空排序后表头、数据与查询参数一致，页面无客户端二次排序；`admin-sort-contract.spec.ts` 更新并通过。
- 上传随机段不再使用 `Math.random`，新增单测覆盖唯一性与格式；安全扫描不新增告警。
- FormItem 遗留：冗余插件 / 工具 / 单测移除后无 double-focus / a11y 回归；直接 `CaomeiFormItem + CaomeiSelect` 字段具备 `required` / `aria-required` 语义，相关组件单测通过。
- 每个小条目独立 Review Gate Pass；阶段全量门禁通过（`lint` / `lint:css` / `typecheck` / `test:coverage` / `coverage:check` / `build` / `locale-paths:check` / `i18n:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `lint:md:check` / `planning:check` / `migration:check-*` + 视觉全量或受影响基线复跑）。

**影响范围（文件 / 模块）**

- `.github/workflows/todo.yml`、`tests/unit/scripts/todo-workflow.spec.ts`
- `pnpm-workspace.yaml`、`pnpm-lock.yaml`、邮件渲染相关单测（`tests/**/email*`）
- `scripts/quality/check-doc-anchors.mjs`、`tests/unit/scripts/*`、`package.json`、`.github/workflows/test.yml`、docs 规范
- `pages/admin/{users,oauth/applications,sso/providers}.vue`、`utils/web/data-table-sort.ts`、`tests/unit/pages/admin/admin-sort-contract.spec.ts`（及排序页测试）
- `server/api/file/upload.post.ts`、上传相关单测
- `plugins/form-label-focus.client.ts`、`utils/web/focus-form-label.ts`、`tests/unit/utils/web/focus-form-label.spec.ts`、`components/admin/sso/create-provider-dialog.vue` 等直接 `CaomeiFormItem + CaomeiSelect` 字段

**依赖与前置**

- 前置自动项：2026-12-19 周审计 #786 完成并更新 `audit-status.md`（不占阶段编号）。
- `manualSorting`、FormItem 插槽 `required` / `aria-required` 所需 caomei-ui 能力已在当前 1.8.0 具备；`caomei-ui 1.8.0` 升级已合入（`889973d7`）。
- `css-what` 隔离探针已通过（阶段 37 登记 DOC-18），落地前需人工确认 override 风险与邮件渲染回归口径。
- 站点可服务范围机检依赖现有 `docs:anchors` / `test.yml`；无外部审批，但 `css-what` override 属安全告警处置，按人工审查后实施。

**工作量估计**：约 5–6 大条目 / 11–14 小条目；12–16 commits / 18–28 文件 / 300–600 行（lockfile 与生成物不计）。单小条目按 ≤10 文件 / 800 行执行。

**风险与放弃条件**

- `css-what` 8 为纯 ESM，存在 CJS/ESM 互操作与邮件渲染输出回归风险；若 `pnpm build` 或邮件渲染回归失败且无法小范围修正，**放弃 override**，保留 3 条 medium 告警（不阻塞发布）并记录延期，不扩大 override 范围。
- 站点范围门禁可能对既有文档 / 非站点文件产生误报；若无法在合理范围内清零，先按 docs/ 范围落地并对剩余项登记 backlog，不带误报硬阻断 CI。
- `manualSorting` 的第三次点击空排序语义可能涉及交互取舍；若实现导致排序状态 / 查询不一致或需要产品决策，回退到旧行为并保留分项，不强行改。
- 删除 `form-label-focus` 若出现 double-focus / label 焦点回归，回退删除、仅保留 a11y 接线。
- #784 文件级忽略只忽略测试文件（该测试自身不承载产品 `TODO` 项），若出现真实待办被忽略的风险则改回限定模式 / 拆分断言。

### ② 1.8.0 后续浮层层级治理（备选）

**目标**：为 1.8.0 默认自动分层、锚定浮层派生与全局浮动控件建立统一层序契约，评估并尽可能退役本仓库手写的 `dialog-layers.ts` 覆盖；若暂不退役，也形成明确契约与后续取消条件。

**范围条目**

1. **盘点与层序决策表**：记录所有浮层的实际有效层级与来源——`ThemeToggle` 1100、`LanguageSwitcher` 1200（默认布局实际 1100）、Admin 侧栏语言切换器 100、`GithubCorner` 9999（Demo）、`FeedbackButton` 1000、`CaomeiConfirmDialog` 1005、`BaseDialogV2`（自动层）、下拉 1050 / 提示 1060 / Toast 1100 / 图片预览 1100，以及 caomei-ui 1.8.0 自动层（第 2/3 层 1100–1200 档、锚定浮层 +49/+59/+69）。
2. **契约落定**：与维护者确定目标层序（模态 / 锚定 / Toast / Image / 全局控件 / Demo 角标 / 反馈按钮），决定 `dialog-layers.ts` 是退役还是保留为受控例外。
3. **执行改造**：如退役，移除 `app.vue` 的 `CONFIRM_DIALOG_Z_INDEX` 与 `components/admin/users/{ban-user-dialog,user-sessions-dialog,channel-change-dialog}.vue` 的 `DIALOG_Z_INDEX_SECONDARY` 显式 `z-index`（及 `components/base/base-dialog-v2.vue` 透传可按需保留），收敛 `utils/web/dialog-layers.ts`；如不退役，更新注释 / 文档为显式契约并写明后续条件。
4. **回归守卫**：更新 `tests/unit/utils/web/dialog-layers.spec.ts`、`tests/unit/components/base/base-dialog-v2.spec.ts`、`tests/unit/components/admin/users/admin-user-dialogs.spec.ts`，扩展 `tests/visual/baseline/dialog-layers.visual.spec.ts` 的 `elementFromPoint` 命中用例（含全局浮层 / 锚定浮层 / Toast / 图片预览 / 确认框）；必要时逐张归因更新基线。
5. **文档与 backlog 同步**：更新 [backlog:139](../backlog.md) 的「浮动控件与模态层级」条目与 [1.8.0 升级记录 §4.2](../../design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md)（或新增决策记录）。

**预期收益**：消除 1.8.0 自动分层与手写层级并存的潜在冲突（例如未来自动第 2 层 1101 盖住 ThemeToggle 1100，或新增嵌套弹窗遗漏显式层级）；统一全局浮层 / 模态 / 锚定浮层的可达性与视觉顺序；降低新弹窗接入成本。

**验收标准**

- 层序决策表与实现一致：所有列出的浮层在实际打开 / 嵌套 / 关闭 / 滚动场景下最上层归属正确（`elementFromPoint` / 视觉断言覆盖）；Toast / Image 在模态之上，锚定浮层从所属模态派生，Confirm 在 Dialog 之上。
- 若退役 `dialog-layers.ts`：相关显式 `z-index` 与测试按计划移除 / 更新，所有既有对话框与新增全局浮层用例通过，视觉基线无未归因差异；若不退役：保留手动层级且文档写明理由、覆盖范围与复审条件。
- 无障碍与键盘焦点（焦点陷阱 / `Esc` / 关闭按钮 24px 命中区）无回归；全量门禁通过。
- 独立 Review Gate Pass；文档 / backlog / 升级记录同步。

**影响范围（文件 / 模块）**

- `utils/web/dialog-layers.ts`、`app.vue`
- `components/base/base-dialog-v2.vue`、`components/admin/users/{ban-user-dialog,user-sessions-dialog,channel-change-dialog}.vue`
- `components/theme-toggle.vue`、`components/base/language-switcher.vue`、`layouts/default.vue`、`layouts/admin.vue`、`components/feedback-button.vue`
- `tests/unit/utils/web/dialog-layers.spec.ts`、`tests/unit/components/base/base-dialog-v2.spec.ts`、`tests/unit/components/admin/users/admin-user-dialogs.spec.ts`、`tests/visual/baseline/dialog-layers.visual.spec.ts`（及可能的 `token-contract` / 对话框基线）
- `docs/plan/backlog.md`、`docs/design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md`

**依赖与前置**

- `caomei-ui 1.8.0` 已合入，自动分层能力已在当前版本（`889973d7`）；需先完成一次 UI / 维护者层序决策（`ThemeToggle` / `LanguageSwitcher` / `GithubCorner` / `FeedbackButton` 的优先级）。
- 不依赖 #786 的具体审计结论；若 #786 本周 UI 审计发现相关层级问题，可作为输入证据。

**工作量估计**：约 3 大条目 / 5–7 小条目；3–4 commits / 8–14 文件 / 150–350 行；如基线变化另加 0–2 张视觉基线（逐张归因）。

**风险与放弃条件**

- 全局浮层优先级属产品 / UI 决策；若无法裁定额层顺序，**不退役** `dialog-layers.ts`，仅落层序文档与测试，避免为统一而破坏现有可达性 / 截图。
- 1.8.0 自动层与全局浮层（`GithubCorner` 9999 等）存在刻意例外；若自动层在本项目场景出现上游缺陷或大量视觉变化，退回“保留手动层级 + 记录”方案；不为此修改 caomei-ui 上游或引入大范围样式补丁。

### ③ Admin 数据表移动端卡片化

**目标**：把 4 个 Admin 数据页在 ≤768px 的横向滚动表格改为卡片列表，在移动端保留字段浏览、选择 / 批量操作、分页 / 排序与操作入口，同时保持 >768px 桌面表格不变。

**范围条目**

1. **设计先行**：确定 4 页卡片字段映射（`/admin/users`、`/admin/oauth/applications`、`/admin/sso/providers`、`/admin/logs` 的会话 / 事件表）、状态 / 操作 / 选择 / 批量 / 分页在卡片中的排布；决定库层（`CaomeiDataTable` 槽位 / 响应式）还是页面层共享组件实现，避免重复代码触发 jscpd。
2. **试点与推广**：先在 1 页试点并验收，再按用户确认推广至其余 3 页（避免一次性 4 页设计与实现风险）。
3. **实现**：卡片视图、响应式切换、选择态（多选 / 全选 / 批量操作）、分页、排序、空态 / 加载态与操作按钮；不改后端契约与筛选逻辑。
4. **测试与视觉**：补移动端卡片基线（4 页 × 浅色 / 深色按设计取舍，新增前先评估 CI 时长）、无横向溢出与关键字段可见性几何断言、表格 / 卡片语义与 aria 可访问性回归。
5. **文档 / backlog 同步**：更新视觉矩阵与文档；交付后从 backlog 移除。

**预期收益**：解决移动端 Admin 数据表“可用但需横向滚动”的体验债（backlog §0 评分 2/2；§3.4 / §4.1 正文为早期 2/1，立项前复核统一）；改善窄屏操作可达性；为其他数据列表提供可复用模式。

**验收标准**

- ≤768px 四页（或试点页）无横向表格滚动，关键字段、状态、操作、选择 / 批量操作与分页可用；>768px 桌面表格像素 / 交互不回归。
- 卡片 / 表格语义和键盘 / 屏幕阅读器可用性通过检查；无横向溢出断言通过；视觉基线与几何断言通过。
- 若分阶段：先 1 页试点验收后再扩其余 3 页；每页独立 Review Gate Pass；全量门禁通过（含视觉受影响矩阵 / 全量回归与 CI 时长评估）。

**影响范围（文件 / 模块）**

- `pages/admin/{users,oauth/applications,sso/providers}.vue`
- `components/admin/logs/{logs-table,login-events-panel}.vue`
- `components/base/` 或共享 DataTable / 卡片组件（若需新增）；`styles/`
- `tests/visual/helpers/admin-matrix.ts`、`tests/visual/baseline/admin.visual.spec.ts`、`tests/visual/__screenshots__/admin.visual.spec.ts/*`
- `tests/unit/pages/admin/*`、`tests/unit/components/admin/*`、相关文档 / backlog

**依赖与前置**

- **必须先出设计并获用户确认**（字段映射、卡片形态、实现层、试点页选择）；无上游依赖（当前 caomei-ui 1.8.0 可用；若需要改 caomei-ui 库层则需另行评估上游，不在本候选范围）。
- 需评估视觉矩阵扩容对 CI 时长影响（当前全量 550 视觉用例，CI 视觉约 10.5m；本地同镜像约 13.4m）。

**工作量估计**：完整 4 页约 4 大 / 8–10 小条目；8–10 commits / 20–30 文件 / 800–1,200 行（含基线）；若先试点 1 页约 2–3 commits / 5–8 文件。按 [规划规范 §4](../../standards/planning.md)，单小条目 ≤10 文件 / 800 行。

**风险与放弃条件**

- 设计取舍 / 字段映射未决、四页共用组件重复度高、视觉矩阵与 CI 时长膨胀；若设计未获确认或试点出现桌面回归，**不扩大至其余 3 页**，按试点结论延期 / 重新设计。
- 若必须修改 `caomei-ui` 的 `CaomeiDataTable` 库层才可实现，转为上游 / 依赖专项，不在本候选里 fork；若实现规模超过 1,200 行或触发重复度门禁且有无法收敛的设计，拆阶段 / 放弃卡片化保留横向滚动。

### ④ UI 语言母语审校 / `seo-ready` 升级（国际化后续）

**目标**：把 15 个机翻 + 术语表、`ui-ready` 且不索引的语言，经母语审校、术语确认与核心页视觉抽检后逐语言升级为 `seo-ready`，并按批准的放量策略接入 sitemap / hreflang；不确定母语预算时先做 1 语试点。

**范围条目**

1. **试点与标准**：选 1 个语言（如 ja-JP 或 zh-TW，按用户 / 资源优先度）做母语审校试点；先明确 `seo-ready` 判定标准、术语确认、审校证据与 sitemap / hreflang 放量策略。
2. **单语审校**：对 18 模块 / 1810 键进行母语审校与术语确认，更新 `i18n/locales/<locale>/**`、`i18n/translation-provenance.json`（`nativeReview` / 审校记录）与 `i18n/config/locale-registry.ts`（`readiness` / `indexable`）；同步 `docs/i18n/translation.md` 与 `docs/standards/i18n.md`。
3. **SEO 放量**：仅在审校通过并获授权后接入 sitemap / hreflang（当前未接入，需先设计与测试）；未批准的 15 语继续 `noindex`；仅批准语种可索引。
4. **门禁与视觉**：更新 readiness / registry / fallback / noindex / locale 测试，补批准语言核心页视觉抽检（不新增全量像素基线，或按语言评估）；`localized-overflow` 等现有溢出断言覆盖。
5. **分批规划**：15 语不可单阶段容纳（按语言 × 18 模块计 270 个语言文件、至少 45+ 批/提交且需外部人工），建议先试点 1 语，评估后按每阶段 2–4 语拆成连续阶段；不在本阶段引入新语种 / RTL。

**预期收益**：提升非中英语种的搜索可见性与文案质量，完成 17 语全部启用后的下一阶段国际化路线；但需要持续母语人力与 SEO 运营。

**验收标准**

- 试点 / 批准语言：母语审校记录、术语确认证据、provenance 与 `readiness=seo-ready` 一致；`nativeReview=true`；只有获批准语言 `indexable=true` 并进入 sitemap / hreflang；未批准语言仍 `noindex`。
- `i18n:check` / `test:i18n` / readiness / registry / fallback / SEO 断言通过；批准语言核心页视觉 / 无溢出 / 可访问性检查通过；全量门禁通过。
- 独立 Review Gate Pass；如试点验收不通过，不扩大批语。

**影响范围（文件 / 模块）**

- `i18n/locales/**`（15 个 `ui-ready` 语言中的试点 / 分批语言各 18 模块 / 1810 键）
- `i18n/config/locale-registry.ts`、`i18n/translation-provenance.json`
- `docs/i18n/translation.md`、`docs/standards/i18n.md`、`.ai/overrides/skills/ui-validator.md`（如适用）
- `tests/i18n/*`、`utils/shared/seo.ts` / `nuxt.config.ts` / sitemap / hreflang 相关配置与测试
- `tests/visual/baseline/localized-*.visual.spec.ts`（仅按需）

**依赖与前置**

- **外部 / 人工**：母语审校人员、术语确认与审校预算；SEO / sitemap / hreflang 放量策略需用户 / 维护者决策；无外部审校资源则不得启动。
- 阶段 40 已完成 17 语全部启用与 `ui-ready` 口径；当前仅 zh-CN / en-US `seo-ready`，其余 15 语 `nativeReview=false` / `indexable=false`（[backlog:135](../backlog.md)）。
- 需先设计 sitemap / hreflang 方案（当前未接入），避免先改 Registry 导致索引状态与站点地图不一致。

**工作量估计**：单语试点约 3–5 commits / 19–22 文件（18 语言 JSON + Registry / provenance / 文档 / 测试）+ 1810 键母语审校人工；完整 15 语约 45+ commits / 270+ 文件 / 多阶段（超出单阶段 10–15 小条目容量，必须拆阶段 / 分批）。

**风险与放弃条件**

- 无母语审校人员 / 预算、术语不一致或质量不达标：**不启动或停止扩批**，保持 `ui-ready` / `noindex`；先只试点 1 语并评估。
- sitemap / hreflang 放量错误会导致 SEO 事故或 `ui-ready` 语言被误索引：若 SEO 策略未定或无法通过门禁，保持 `noindex`、不接入 sitemap；发现索引口径错误立即回退到试点前并修复。
- 若审校成本超出可接受范围或用户不要求 SEO 放量，保留现状并关闭候选。

### ⑤ 长期方向评估：开发者生态 / 企业级（仅方向研究，不建议本周期立项）

**目标**：对 roadmap 中未授权的开发者生态（轻量 Web / Node.js SDK、API Playground、插件 / 钩子、国内办公社交登录）或企业级（多租户、组织 / 部门管理、权限委派、LDAP / AD）选 1–2 个具体方向做需求 / 可行性 RFC，明确是否值得进入 backlog 评分与后续立项；不写功能代码。

**范围条目**

1. 从 [roadmap.md:320-350](../roadmap.md) 与 [backlog §2.7–§2.9](../backlog.md#27-开发者生态长期方向) 选定 1–2 个有明确用户场景的方向（避免同时铺开）。
2. 产出 RFC / 评估记录：目标用户、核心场景、与现有 API / 数据模型 / 认证协议（OIDC / SAML / SCIM / 多租户隔离）的兼容性、维护成本、依赖 / 上游限制、安全与合规边界、非目标与建议。
3. 按规划规范输出是否登记 backlog、是否拆阶段、是否需要外部/上游投入；不修改 `todo.md`、不分配阶段编号、不实现代码。

**预期收益**：避免长期方向在无场景 / 无资源时盲目立项；若选定 SDK 或国内办公登录等方向，可为后续集成生态或企业客户提供决策依据。

**验收标准**

- 1–2 份 RFC / 评估结论落档；说明目标用户、场景、非目标、工作量 / 依赖 / 风险与建议；给出「登记 backlog / 暂缓 / 否决」明确结论。
- 无代码变更（文档与必要的 backlog 评估记录除外）；文档门禁通过；独立 Review Gate Pass。

**影响范围（文件 / 模块）**：本轮仅 `docs/`（governance / backlog / roadmap）；若立项后续可能涉及 `server/`、`utils/`、API / 认证模型与部署文档，范围另行评估。

**依赖与前置**：需要用户 / 产品明确目标用户、场景与投入意愿；多租户 / LDAP / AD 涉及架构级决策与外部依赖，不能在无场景时直接立项。无上游依赖可启动，但需求输入必须由用户提供。

**工作量估计**：1–2 份文档 / 1–2 commits / 0 代码；完整实现取决于方向，预计远超单阶段容量（SDK / API Playground 中等、多租户 / LDAP 为长期架构项目）。

**风险与放弃条件**：需求不清、范围过大、维护成本高、与当前核心目标分散；若一轮评估无法收敛出明确用户场景或投入预算，结论为暂缓 / 否决并从候选池移除，不以“以后可能用得上”长期保留。

## 5. 排序与推荐

| 排序 | 候选 | 排序理由 |
| :---: | :--- | :--- |
| 1 | ① 质量与安全小额修复组合 | 既有 5 项已评分且多为 2/1（#784 1/1）；全是可机械验证的小改动，清告警 / 补安全与文档门禁 / 修复 Admin 排序与 a11y；约 5–6 大 / 11–14 小，正好落在 10–15 建议容量；无需外部人力；唯一需人工确认的是 css-what override 风险，可设放弃条件 |
| 2 | ② 1.8.0 后续浮层层级治理 | 2026-12-19 刚完成 1.8.0 升级，遗留评估新鲜且范围小（3 大 / 5–7 小）；但需要一次层序决策，且不退役也可降级为「落契约」；适合作为备选或紧随①之后 |
| 3 | ③ Admin 数据表移动端卡片化 | backlog §0 评分最高 2/2（正文待复核），但设计尚未定、4 页共享表 / 视觉矩阵 / CI 时长成本高（800–1,200 行）；建议先设计 / 单页试点，待用户确认后再立项 |
| 4 | ④ UI 语言母语审校 / `seo-ready` | 15 语母语审校是外部人工与持续成本；sitemap / hreflang 尚未设计；单阶段容量装不下；应在有母语预算与 SEO 放量决策后再启动，先试点 1 语 |
| 5 | ⑤ 开发者生态 / 企业级长期方向 | 未评分、无业务场景与资源输入；仅建议按需做 RFC，不进入本周期立项 |

**推荐方案**：**① 质量与安全小额修复组合**。理由：当前 master 干净且 CI 全绿，阶段 40 已把双语 / 17 语工作收口，正是处理欠账的窗口；①全部具备明确文件落点与可自动验证的验收标准，不需要外部产能，风险可通过放弃条件控制；完成后 backlog 仅剩长期 / 需设计 / 需外部资源事项，下一阶段决策更清晰。

**备选方案**：**② 1.8.0 后续浮层层级治理**。若用户优先关注近期 1.8.0 升级遗留或希望先做 UI / 浮层稳定性，可选②；②工作量小，也可在①范围外作为独立后续条目推进（不建议把①与②全量合并：① 5–6 大 / 11–14 小 + ② 3 大 / 5–7 小合计 8–9 大 / 16–21 小——8 已是上限、9 超上限，小条目 16–21 超过 15 建议上限（20+ 为容量告警），需拆分或取舍）。

**若坚持优先 ③ / ④ / ⑤**：③ 建议先批准「设计 + 1 页试点」（2–3 commits / 5–8 文件）；④ 建议先批准「1 语试点 + 审校标准 / SEO 方案」并在评估后再决定是否扩建；⑤ 仅批准 RFC。

## 6. 需用户裁定的决策点（≤5 条）

1. **下一阶段主题与推荐方案**：是否批准以 **① 质量与安全小额修复组合** 立项（推荐），还是选择 **② 浮层层级治理** / **③ Admin 卡片化** / **④ 国际化后续** / **⑤ 长期方向 RFC**？（推荐①；备选②。）
2. **① 的范围边界**：是否确认 **6 项全收**（旧 5 项 + FormItem 遗留），还是先只做旧 5 项、把 FormItem 清理与 a11y 接线留到后续？（推荐全收；若希望更小，可先做旧 5 项，FormItem 另记候选。）
3. **`css-what` override 是否纳入①**：接受 `pnpm-workspace.yaml` 强制 `css-what` 8.1.0 并承担 `pnpm build` + 邮件渲染回归，失败则放弃 override 保留 medium 告警？（推荐纳入并设置放弃条件；此条涉及安全告警处置，需人工确认。）
4. **若选 ③ / ② 相关设计取舍**：③ 是否接受「先 1 页试点 + 字段映射 / 卡片的用户确认」；② 是否接受「先定层序决策表，再决定 dialog-layers 是否退役」？（推荐均先做设计 / 决策小步；若不选③/②，本条转为后续决策。）
5. **若选 ④ / ⑤ 的资源前提**：④ 是否有母语审校人员 / 术语预算与 SEO（sitemap / hreflang）放量授权，是否同意先 1 语试点；⑤ 是否指定 1–2 个具体场景做 RFC？无资源 / 场景则 ④ / ⑤ 继续搁置（推荐：无预算时不启动④，⑤ 仅按需 RFC）。

> 立即自动可做（无需新阶段授权）：#786 周审计（前置自动项，按既有审计节奏执行并回填 issue / `audit-status.md`）。批准阶段后由实现者推进：① 内 #784 ignore、css-what override、站点范围门禁、manualSorting、SF-09、FormItem 清理；② 的盘点 / 决策表（若批准；层序取舍仍需人工确认）。需外部 / 人工：④ 母语审校；③ 设计取舍；② 层序决策；⑤ 业务场景输入；`css-what` override 的风险确认。需用户裁定：上述 5 条；#783 建议由维护者确认后关闭（不阻塞，需维护者账号确认）。

## 7. 落档与后续动作

- 本草案落档于 [docs/plan/drafts/2026-12-19-next-phase-candidates.md](./2026-12-19-next-phase-candidates.md)，并在 [backlog §4.1](../backlog.md#41-候选组合状态未授权) 登记指针；不修改 `todo.md`、`roadmap.md` 的当前阶段状态，不分配阶段编号。
- 用户选定后：按 [规划规范 §4](../../standards/planning.md) 取「已有最大编号 + 1」（当前最大为 40，新编号仅在获批登记时分配）创建阶段登记（`docs/design/governance/<实际授权日期>-phase<新编号>-registration.md`），登记范围 / D 编号 / 容量 / 不做什么，并同步 `todo.md`、`roadmap.md`、backlog 与 `.session/`；未获批前不创建、不写编号。
- #786 周审计与 #783 清理作为前置 / 并行事项单独处理；本草案不执行审计、不关闭 issue、不 push。
