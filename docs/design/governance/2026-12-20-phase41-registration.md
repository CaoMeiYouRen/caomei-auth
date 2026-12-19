# 2026-12-20 阶段 41 范围登记：质量安全收口、浮层层级治理与 i18n 审校试点

> **状态**：用户 2026-12-19 已裁定下一阶段方向组合：**① 质量与安全小额修复组合 + ② 1.8.0 后续浮层层级治理 + ④ UI 语言母语审校 / `seo-ready`**（依据 [下一阶段候选规划草案](../../plan/drafts/2026-12-19-next-phase-candidates.md)）；2026-12-20 按 [规划规范](../../standards/planning.md) 登记为阶段 41 并开始执行本轮可完成量。
> **阶段编号**：**41**（按规划规范 §4「已有最大编号 + 1」，已有最大编号为阶段 40）。
> **规划模型**：**5 大条目 / 12 小条目**（M1 4 + M2 1 + M3 2 + M4 3 + M5 2）。
> **范围来源**：[候选规划草案](../../plan/drafts/2026-12-19-next-phase-candidates.md) ① / ② / ④、[backlog §3.1 / §3.2](../../plan/backlog.md#32-质量与测试)、[1.8.0 升级记录 §4.2](./2026-12-19-caomei-ui-1.8.0-upgrade.md)。

## 1. 目标

- **① 质量与安全小额修复**：清空阶段 37 登记的旧质量与安全 5 项（#784 TODO-to-Issue 忽略修复、`css-what` 8.1.0 override、站点可服务范围机检、`caomei-ui manualSorting` 透传与空排序处理、SF-09 上传 key 随机段）以及 `caomei-ui` FormItem / label 遗留（移除冗余 label 聚焦插件、为直接 `CaomeiFormItem + CaomeiSelect` 必填字段补 `required` / `aria-required` 接线）。
- **② 1.8.0 后续浮层层级治理**：盘点全局浮层 / 模态 / 锚定浮层 / Toast / Image 的实际层级，落定 `utils/web/dialog-layers.ts` 手动层级是退役还是保留的契约与决策；以静态契约守卫 + 既有视觉回归锁住结果，不做未经裁定的全局 UI 大改。
- **④ UI 语言母语审校 / `seo-ready` 试点**：先完成可自动化的前置（审校 / 放量标准、`seo-ready` 单语预检脚本与测试、所需外部输入清单）；母语审校与放量（M4.3）等待用户提供试点语言、母语审校人 / 预算与 SEO（sitemap / hreflang）授权，不擅自把任何语言升级为 `seo-ready` 或变为可索引。
- **前置自动项**：2026-12-19 到期的周审计 #786（按 [audit-status.md](./audit-status.md) 清单执行并回填 issue 与审计摘要）不占阶段编号；本轮不执行审计，作为阶段前置 / 并行自动项记录。**#783** 建议维护者确认后关闭（不阻塞本阶段）。

## 2. 决策记录（2026-12-19 用户裁定 / 2026-12-20 登记）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D233 | 阶段范围与组合 | 采用用户 2026-12-19 裁定：**① 质量与安全小额修复 + ② 1.8.0 浮层层级治理 + ④ UI 语言母语审校 / `seo-ready` 试点**；③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向不并入，保留 backlog | 用户直接依据 [候选规划草案](../../plan/drafts/2026-12-19-next-phase-candidates.md) 裁定；不擅自扩范围 |
| D234 | 阶段编号与登记日期 | 分配 **阶段 41**；2026-12-19 裁定、2026-12-20 登记；同步 `todo.md` / `roadmap.md` / `backlog.md` / `.session/` | 规划规范 §4：已有最大编号 40 + 1；候选草案不预占编号 |
| D235 | 阶段名称与容量 | 名称「质量安全收口、浮层层级治理与 i18n 审校试点」；**5 大 / 12 小**（M1 4、M2 1、M3 2、M4 3、M5 2）；大条目 5 处于 3–8 区间，每大 ≤4 小，小条目 12 处于 10–15 建议区间 | 规划规范 §4；① 旧 5 项 + FormItem 遗留合并为 M1/M2；② 独立 M3；④ 试点 M4；收口 M5 |
| D236 | ① 范围与边界 | 旧 5 项全部纳入：M1.1 `#784` 忽略修复 + `css-what` 8.1.0 override；M1.2 站点可服务范围机检；M1.3 服务端排序 `manual-sorting` 透传与第三次点击空排序处理（3 个 Admin 排序页：users / oauth applications / sso providers；logs 表格当前无可排序列，不改）；M1.4 SF-09 上传随机段；M2.1 FormItem 遗留清理与直接必填字段 a11y 接线 | `css-what` 隔离探针已通过（阶段 37 DOC-18），实施前回归 `pnpm build` + 邮件渲染；失败则放弃 override 保留 medium 告警；`manualSorting` 需 caomei-ui 1.7.0+（当前 1.8.0） |
| D237 | ② 浮层层级策略 | M3.1 先盘点并落契约决策文档；**默认保留** `dialog-layers.ts` 显式层级（二级 1003 / 确认框 1005），不强行退役；M3.2 增加契约守卫测试并同步注释；如将来退役，需同时收敛 `ThemeToggle` / 默认布局语言切换器（1100）、`FeedbackButton`（1000）、`GithubCorner`（9999，Demo）与 1.8.0 自动分层（第 2/3 层 1100–1200 档）并另立授权，不在本阶段擅自改全局层序 | 1.8.0 升级评估 §4.2；避免自动第 2/3 层盖住全局浮层造成视觉 / 可达性回归 |
| D238 | ④ 试点边界与用户输入 | 本轮只完成 M4.1 审校 / 放量标准与 M4.2 单语预检自动化前置；**不改变任何语言的 `readiness` / `indexable` / sitemap / hreflang**。M4.3 母语审校与放量需用户提供：**试点语言、母语审校人 / 资质、审校预算 / 时间、术语确认与 SEO（sitemap / hreflang）放量授权**；未提供前保持 `ui-ready` / `noindex`，先列明输入清单 | 现阶段 17 语均启用、仅 zh-CN / en-US `seo-ready`、其余 15 语为 `ui-ready`（`nativeReview=false`）；不能把机翻产物标为已审校或 `seo-ready` |
| D239 | 前置自动项与 issue | 周审计 #786（nextAudit `2026-12-19`）作为前置自动项，不占阶段编号；本任务不执行审计。**#783** 待维护者确认后关闭，不阻塞阶段；不合并 PR、不关闭 issue、不 push | [audit-status.md](./audit-status.md)；GitHub #786 / #783；用户要求暂不 push |
| D240 | 执行顺序与交付策略 | M1 → M2 → M3 → M4.1 / M4.2 → M5.1；每小条目独立提交 + 独立 Review Gate（不得自审）+ 最小质量门；本轮可完成量目标为 **10/12**（M1 4 + M2 1 + M3 2 + M4.1/M4.2 2 + M5.1 1），停在完整可编译且测试全绿交付点；M4.3（外部输入）与 M5.2（阶段收口）保留未开始，待输入后继续 | 用户要求逐项 Review Gate 与完整绿点；不把未满足外部输入的条目伪造完成 |
| D241 | 不做什么 | 不并入 ③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向；不做 `commitizen` 6 major（`glob` 7 仅跟踪）、不强制 `tar` override（21 high 豁免至 2027-03-31，1 medium 非阻塞）、不等待 `braces`（上游 3.0.3 无补丁）；不做未授权母语审校 / `seo-ready` 放量、sitemap / hreflang 放量；不修改 `AGENTS.md`、不改默认语言 / 认证 / 部署；不 push、不合并 PR、不关闭 issue | 候选草案 §3.2 / §4；用户裁定只选 ①+②+④ |
| D242 | 验收与流转 | 本轮交付点要求：M1–M3、M4.1、M4.2、M5.1 全部 Have Review Gate Pass 且全量门禁通过；进度表按实际提交回填，未完成项（M4.3 / M5.2）保留 `未开始`；阶段收口仅在 M4.3 完成或用户裁定后执行 | 规划规范 §7 / §8；未完成项不得预写完成态 |

## 3. 现状取证（2026-12-20）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| ST-41-1 | git | 登记前 `master` @ `208e54a0`（本地领先 `origin/master` 1，未 push），工作区干净；阶段 40 已于 2026-12-18 收口归档；`caomei-ui` 1.8.0 已合入（`889973d7`） | `git status` / `git log` |
| ST-41-2 | [todo.md:7](../../plan/todo.md) / [roadmap.md:8](../../plan/roadmap.md) | 当前无进行中阶段；下一阶段须经需求评估与用户授权后登记；候选草案已落档（`docs/plan/drafts/2026-12-19-next-phase-candidates.md`） | todo / roadmap / 候选草案 |
| ST-41-3 | GitHub / Dependabot | open PR 0；open issue：#786（周审计，nextAudit 2026-12-19，清单未勾选）、#783（已交付仍 OPEN）、#114（讨论）；Dependabot open：`css-what` 3 medium（#421–423）、`glob` 1 medium（commitizen 4.x）、`tar` 22（21 high 豁免至 2027-03-31 + 1 medium 非阻塞）；Code Scanning 0 | `gh issue list` / API；[audit-status.md](./audit-status.md)；[tar 豁免复核](./2026-12-07-tar-exemption-review.md) |
| ST-41-4 | 代码 / 配置 | `todo.yml` `IGNORE` 缺 `tests/i18n/locale-readiness[.]spec[.]ts`；`pnpm-workspace.yaml` 无 `css-what` override；`check-doc-anchors.mjs` 仅校验目标存在、无服务范围 / 中文 nav 泛化；`pages/admin/{users,oauth/applications,sso/providers}.vue` 使用 `controlledSortAccessor` 未传 `manual-sorting`，`toSortState` 忽略空排序；`upload.post.ts:202` 用 `Math.random` | `grep` / 源码；backlog §3.1–§3.2 |
| ST-41-5 | FormItem / 浮层 | `plugins/form-label-focus.client.ts`、`utils/web/focus-form-label.ts` 及其单测仍在；直接 `CaomeiFormItem` 必填字段（SSO 协议类型、OAuth 认证方式 / 授权类型、SAML 证书）未消费插槽 `required` / `aria-required`；`dialog-layers.ts` 显式 1003 / 1005；全局浮层值：ThemeToggle 1100、LanguageSwitcher 菜单 1200（默认布局 actions 1100）、Admin 侧栏 100、FeedbackButton 1000、GithubCorner 9999 | 源码 / `tests/unit/utils/web/dialog-layers.spec.ts` / [1.8.0 升级记录 §4.2](./2026-12-19-caomei-ui-1.8.0-upgrade.md)（实际链接见下） |
| ST-41-6 | i18n | 17 语全部启用；仅 zh-CN / en-US `seo-ready` / `indexable=true`；其余 15 语 `ui-ready` / `nativeReview=false` / `indexable=false`；台账含 15 个非 seo-ready 语；已有 `i18n:check` / provenance / readiness 测试 | [locale-registry.ts](../../../i18n/config/locale-registry.ts)、[translation-provenance.json](../../../i18n/translation-provenance.json)、[i18n 规范](../../standards/i18n.md) |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | 质量与安全小额修复 | 4 | #784 忽略 + css-what override；站点范围机检；manualSorting 透传 + 空排序；SF-09 上传随机段 |
| M2 | caomei-ui FormItem 遗留 | 1 | 移除冗余 label 聚焦插件 / 工具 / 测试；直接 `CaomeiFormItem` 必填字段补 a11y 接线 |
| M3 | 1.8.0 浮层层级治理 | 2 | 层级盘点与契约决策文档；契约守卫测试与注释 / 回归 |
| M4 | UI 语言母语审校 / `seo-ready` 试点 | 3 | 审校 / 放量标准；单语预检脚本与测试；单语母语审校与放量（待外部输入） |
| M5 | 质量门与收口 | 2 | 本轮交付点全量质量门与证据记录；阶段收口归档（待 M4.3） |

## 5. 容量基线

- **5 大条目 / 12 小条目**：大条目 5 处于 3–8 区间；每大条目 ≤4 小（M1 4、M2 1、M3 2、M4 3、M5 2）；小条目 12 处于 10–15 建议区间。
- **本轮可完成量**：10/12 小条目（M1 4 + M2 1 + M3 2 + M4.1 + M4.2 + M5.1）；M4.3（外部输入）与 M5.2（阶段收口）待后续。
- **单小条目上限**：≤10 文件 / 800 行；lockfile、生成物不计入；超阈值须拆分或在交付物中写明「超阈值说明」。
- **预期提交**：登记 1 + 条目提交 10 + 回填 / 收口提交 0–1；本阶段不新增新语像素基线（如 M3 契约测试不改视觉基线则不重采）。

## 6. 执行顺序

M1.1 → M1.2 → M1.3 → M1.4 → M2.1 → M3.1 → M3.2 → M4.1 → M4.2 → M5.1；每小条目独立提交并经独立 Review Gate；本轮停止于完整可编译、测试全绿交付点。M4.3 在用户提供试点语言 / 母语审校人 / 预算 / SEO 授权后执行；M5.2 在 M4.3 完成（或用户裁定关闭阶段）后执行。

## 7. 不做什么

- 不做 ③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向（保留 backlog，待另行授权）。
- 不做 `commitizen` 6 major 迁移（`glob` 7 继续跟踪）、不做 `tar` 强制 override、不等待 `braces`（上游 3.0.3 无补丁）。
- 不把任何 15 个 `ui-ready` 语言擅自升级 `seo-ready` / 可索引 / sitemap / hreflang；不写母语审校结论（无外部审校证据）。
- 不强行退役 `dialog-layers.ts` 手动层级；不改全局浮层优先级（除契约决策记录 / 守卫测试）。
- 不修改 `AGENTS.md`、默认语言、认证端点、`trustedOrigins`、路由前缀策略、部署配置；不 push、不合并 PR、不关闭 issue（#783 / #786 由维护者处理）。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| `css-what` 8.1.0 纯 ESM / CJS 互操作或邮件渲染回归 | 仅最小 override；先跑 `pnpm build` + 邮件模板渲染单测；若失败按 D236 放弃 override、保留 medium 告警并记录 |
| 站点服务范围门禁误伤存量文档链接 | 新规则只在 docs / public / 根级 md 页面放行；先清越界存量（含候选草案的源码链接改行内代码或外链）再阻断；单测覆盖正反例 |
| `manualSorting` 空排序行为与既有页面交互不一致 | 明确空排序同步清空受控 `sortField` 并重查，更新三页单元测试与静态契约；保持表头 / 数据一致 |
| FormItem 清理后 label 聚焦 / a11y 回归 | 依赖 caomei-ui 1.8.0 内建 label 聚焦；保留相关组件单测 / 契约测试，验证 `aria-required` 输出；若回归则回退清理、保留接线 |
| 浮层层级契约与全局浮层冲突 | 默认保留显式 1003 / 1005，不强行退役；契约文档写清 1100 / 1000 / 9999 例外与未来退役条件；只加静态守卫与既有视觉回归 |
| i18n 母语审校被误标为已完成 / 意外放量 | M4.1/M4.2 只做标准与只读预检；不修改 Registry / provenance / sitemap / hreflang；M4.3 需用户明确语言 / 审校人 / 预算 / SEO 授权 |
| 本轮范围过多导致半成品 | 按小条目独立提交 + 独立 Review Gate + 最小门禁；本轮目标 10/12，停在可编译全绿交付点；未完成项保留 `未开始` |

## 9. 里程碑与验收

- **M1（4/4）**：#784 忽略生效；`css-what` 解析 8.1.0 且 build / 邮件渲染回归通过；站点范围机检（含中文 nav / sidebar）通过单测与 docs 门禁；3 个服务端排序页 `manual-sorting` + 空排序同步，页面单测 / 静态契约通过；上传随机段使用密码学随机且单测通过。
- **M2（1/1）**：冗余 label 聚焦插件 / 工具 / 测试移除且无引用；直接 `CaomeiFormItem` 必填字段输出 `aria-required`；相关组件测试通过。
- **M3（2/2）**：层级盘点契约文档落档；契约守卫测试通过；`dialog-layers` 既有单测与（如运行）视觉回归通过。
- **M4（2/3 本轮）**：审校 / 放量标准文档与 i18n 规范交叉引用；单语预检脚本 + 单测通过；M4.3 保持未开始并明确列出所需外部输入。
- **M5（1/2 本轮）**：本轮交付点全量质量门通过并记录；M5.2 阶段收口待 M4.3 完成后执行。
- **Review Gate**：每个小条目独立 reviewer Pass；本轮交付点全部条目均有结论记录；不预写未完成条目的完成态。

## 10. 与后续方向 / 候选的关系

- **③ Admin 数据表移动端卡片化**：保留 backlog 候选（需设计先行 / 单页试点），不并入本阶段。
- **⑤ 开发者生态 / 企业级长期方向**：保留 roadmap 未授权方向 / backlog，仅按需 RFC，不并入本阶段。
- **④ 后续 15 语母语审校**：本阶段只做 1 语试点标准与预检；完整 15 语需按多阶段拆分，待用户提供语言清单、母语审校人 / 预算与 SEO 放量授权。
- **旧质量与安全候选**：本阶段上收 5 项与 FormItem 遗留；`braces`（等上游）、`commitizen` glob 7（major）、`tar` 豁免（至 2027-03-31）继续按阻塞 / 跟踪项保留 backlog。
