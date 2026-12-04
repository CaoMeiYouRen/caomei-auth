---
name: ui-validator
description: 任何 UI 设计质量审查、可见 UI 改动、交互变更、样式修复、排版/间距/对齐/截断检查、响应式与移动端适配、暗色模式、国际化文本长度、动效与组件语义验证都应使用。它先用代码级静态审查找候选问题，再用真实浏览器截图与计算样式给出证据；没有真实渲染证据不能宣布 UI 合格。用户提到 UI validate、UI review、设计审查、排版、行高、间距、对齐、文字截断、responsive、dark mode、i18n UI、视觉回归、组件交互时都应触发。

metadata:
  internal: true
---

# UI Validator

铁律：没有真实渲染证据，就不能宣布 UI 改动完成；静态审查可以确认代码级规则违规，但不能替代真实渲染证据，也不能单独给出 `Pass`。

> 项目覆盖：若存在 `.ai/overrides/skills/ui-validator.md`，先加载并按其规则执行；冲突时以覆盖文件为准（优先级：会话 > 项目覆盖 > 核心默认）。

## 能力定位

把 UI 质量拆成三层，三层共用一套判据：

| 层 | 回答的问题 | 证据 |
| :--- | :--- | :--- |
| 规范 | 什么算合格？ | `references/design-standards.md` 的默认阈值 + 项目覆盖 |
| 静态审查 | 代码里有没有高风险写法？ | `references/static-audit.md` 的候选 findings（`file:line`） |
| 视觉审查 | 真实浏览器里是否成立？ | `references/visual-matrix.md` 的截图、计算样式、a11y 快照、控制台 |

## 工作流

- [ ] Step 1: 建立审查上下文 ⚠️ REQUIRED
    - [ ] 1.1 读取 diff / 变更文件 / 受影响页面，确认 UI 面边界。
    - [ ] 1.2 盘点设计 token、组件库、主题、语言、断点与既有视觉基线；项目有 `docs/standards/ui.md` 或 `docs/design/ui.md` 时先读。
    - [ ] 1.3 确认可访问的页面、组件演示路径或交互入口，避免重复拉起开发服务器。
- [ ] Step 2: 选择 audit-depth ⚠️ REQUIRED
    - [ ] 2.1 按改动影响面选择 `quick` / `standard` / `deep`，默认 `standard`；纯 token / 颜色改动可 `quick`，跨布局、排版、i18n 或路由改动必须 `deep`。
    - [ ] 2.2 记录本轮覆盖矩阵与未覆盖边界；不得用“全量跑不起”作为跳过 blocker 的理由。
- [ ] Step 3: 静态审查（代码） ⚠️ REQUIRED
    - [ ] 3.1 加载 `references/static-audit.md`，按域扫描模板、样式、i18n 与组件用法。
    - [ ] 3.2 每条候选问题给出 `file:line`、规则、风险与建议修复方向；区分“候选”与“已确认”。
    - [ ] 3.3 不因静态审查通过就跳过视觉审查。
- [ ] Step 4: 视觉审查（浏览器） ⚠️ REQUIRED
    - [ ] 4.1 加载 `references/visual-matrix.md`，按 audit-depth 构建主题 × 视口 × 语言 × 状态矩阵。
    - [ ] 4.2 对每个矩阵格采集截图、关键计算样式、a11y 快照与控制台错误；交互入口另做点击、键盘、滚动与缩放验证。
    - [ ] 4.3 逐项对照 `references/design-standards.md` 与 `references/component-contracts.md`，把候选问题升级为确认问题或排除。
- [ ] Step 5: 汇总 findings
    - [ ] 5.1 按 `references/report-template.md` 输出；每条 finding 带严重级别、位置、期望、实际、证据与修复方向。
    - [ ] 5.2 区分 blocker / warning / suggest；同一根因合并为一条，不按页面重复计数。
- [ ] Step 6: 给出 Gate 结论 ⚠️ REQUIRED
    - [ ] 6.1 只有无 blocker、覆盖矩阵满足、证据可定位时才给 `Pass`；否则 `Reject` 并列出待补证据。
    - [ ] 6.2 明确未覆盖边界与残余风险；warning / suggest 转 follow-up，不静默忽略。
- [ ] Step 7: 交接
    - [ ] 7.1 把 findings 交给实现技能修复；修复后只复查对应 finding 与受影响矩阵格。
    - [ ] 7.2 UI 质量证据交给 code-reviewer 作为 V3 证据；不替代 Review Gate。

## 重点检查（10 域）

完整判据见 `references/design-standards.md`；此处只列审查入口：

1. **排版**：字号档位、行高、行长、标题/正文间距、对齐、截断与换行。
2. **间距与布局**：4/8 刻度、组内/组间、卡片与表格密度、边框层级、滚动条。
3. **响应式**：320–1440 视口、横向溢出、表格/代码块滚动、弹窗/抽屉、触控目标、200% 缩放。
4. **主题**：语义 token、light/dark 双态、对比度、暗色抬升面、tint 底、FOUC。
5. **国际化**：硬编码、文本膨胀 30–50%、长文案语言、Intl、RTL、字体栈。
6. **动效**：时长、缓动、transform/opacity、reduced motion、反馈时序、可中断。
7. **组件**：手机号、选择器、弹窗、表格、表单、Toast、滚动容器等契约。
8. **可访问性**：语义 HTML、键盘、焦点、aria、错误关联、颜色非唯一。
9. **状态**：空/加载/错误/成功、骨架屏、重试、空表分页。
10. **证据**：截图、计算样式、a11y 快照、控制台、复现条件。

## 本目录资源

- [design-standards.md](references/design-standards.md)：规范层默认阈值与判据（10 域）。
- [static-audit.md](references/static-audit.md)：代码级静态审查清单、grep 配方与候选问题口径。
- [visual-matrix.md](references/visual-matrix.md)：浏览器验证矩阵、证据采集协议与 audit-depth。
- [component-contracts.md](references/component-contracts.md)：手机号、选择器、弹窗、表格、表单等组件契约。
- [report-template.md](references/report-template.md)：findings、覆盖矩阵与 Gate 结论模板。
- [rationale.md](references/rationale.md)：维护者专用的存在理由、假设与删除判据（执行时不加载）。

## 反模式

- 只读代码就宣布 UI 正常，或只截一张图就宣布通过。
- 只看默认主题 / 桌面视口，不检查移动端、暗色、长文案。
- 把“像素没变”当成“设计合格”；视觉回归只查漂移，不查质量。
- 用“看起来差不多”代替计算样式、对比度或截图证据。
- 把主内容截断、横向溢出、焦点丢失、表单不可用降级为 suggest。
- 在技能里硬编码某个项目的 token、断点或组件库；项目差异应走覆盖层。
- 审查范围无限扩张到全站；只审本轮 diff 影响面，其余登记 follow-up。

## 交付前检查

- [ ] 已声明 audit-depth 与覆盖矩阵。
- [ ] 静态审查候选问题已逐条排除或升级，未直接当结论。
- [ ] 视觉审查覆盖至少 light/dark 与目标视口；涉及 i18n 时覆盖长文案语言。
- [ ] 每条 finding 有 `file:line` / 截图 / 计算样式 / a11y 证据。
- [ ] Gate 结论为 `Pass` / `Reject`，并列出未覆盖边界与残余风险。
- [ ] 未把项目特化阈值写进核心技能，已放项目覆盖层。
- [ ] 未直接修改实现代码；修复交回实现技能。

## 维护者参考

重构、合并、降级或删除本技能前，先读 `references/rationale.md`：存在理由、关键假设、失效判据与项目覆盖锚点。执行审查时不需要加载它。
