# 2026-12-20 浮层层级契约（阶段 41 M3）

> **状态**：阶段 41 M3.1 盘点与决策已落定；**保留** `utils/web/dialog-layers.ts` 显式层级（二级 1003 / 确认框 1005），本阶段不退役、不改全局浮层优先级。
> **范围**：[阶段 41 范围登记](./2026-12-20-phase41-registration.md) D237；[1.8.0 升级记录 §4.2](./2026-12-19-caomei-ui-1.8.0-upgrade.md)；[backlog §3.2](../../plan/backlog.md#32-质量与测试)「浮动控件与模态层级」。
> **实现约束**：本契约由 `tests/unit/utils/web/overlay-layer-contract.spec.ts` 静态守卫；任何层级调整必须先改本文件并取得对应授权。

## 1. 背景

caomei-ui 1.7.0 起 `Dialog` / `ConfirmDialog` 支持实例级 `zIndex`，本项目据此在 `utils/web/dialog-layers.ts` 固化二级弹窗 1003 / 确认框 1005，解决同层 Portal 顺序导致的弹窗遮挡。1.8.0 起组件库改为按打开顺序自动分层（模态第 1 层遮罩 1000 / 内容 1001，第 2/3 层 1100–1200 档；锚定浮层从所属模态派生 +49 / +59 / +69；Toast / Image 取 `max(1100, 1000 + 最高自动层 × 100)`）。

自动分层可以覆盖「同层 Portal 顺序」问题，但会与现有全局浮层（`ThemeToggle` / 默认布局语言切换器 1100、Demo `GithubCorner` 9999 等）产生新的相对关系，因此阶段 41 先盘点并落定契约，不在本阶段强行退役。

## 2. 现状盘点（2026-12-20，基于 caomei-ui 1.8.0 + 仓库源码）

| 浮层 / 组件 | 实际有效层级 | 来源 / 备注 |
| :--- | :--- | :--- |
| Dialog 基础层（未传 `zIndex`） | 遮罩 1000 / 内容 1001 | caomei-ui 1.8.0 自动第 1 层；`BaseDialogV2` 默认不传 `zIndex` |
| 二级弹窗（会话 / 禁用 / 渠道变更） | 遮罩 1002 / 内容 1003 | `DIALOG_Z_INDEX_SECONDARY` 显式覆盖；`user-sessions-dialog.vue` / `ban-user-dialog.vue` / `channel-change-dialog.vue` |
| 确认框（`CaomeiConfirmDialog`） | 遮罩 1004 / 内容 1005 | `CONFIRM_DIALOG_Z_INDEX` 显式覆盖；`app.vue` |
| 组件库锚定浮层（非模态） | 下拉 1050 / 提示 1060；tour 非模态回退 `--caomei-z-toast`=1100，模态内从 `contentZ` +69 派生（如基础层 1001+69=1070） | 组件库 token / `useOverlayStyle`；模态上下文内从 `contentZ` +49 / +59 / +69 派生 |
| Toast / 图片预览 | 基础 1100；自动模态下 `max(1100, 1000 + 最高自动层 × 100)` | 组件库 `useTopOverlayZ`；显式 `zIndex` 不登记进自动层栈 |
| `ThemeToggle`（默认布局右下） | 1100 | `components/theme-toggle.vue` |
| 默认布局右上 actions（含 `LanguageSwitcher`） | 容器 1100；`LanguageSwitcher` 菜单自身 1200 位于该 1100 stacking context 内，跨上下文实际按 1100 参与 | `layouts/default.vue`、`components/base/language-switcher.vue` |
| Admin 侧栏（含语言切换器） | 100 | `layouts/admin.vue` `.admin-sidebar`；低于模态遮罩 1000 |
| `FeedbackButton`（floating） | 1000 | `components/feedback-button.vue`；与基础遮罩同层 |
| `GithubCorner`（仅 Demo） | 9999 | `components/github-corner.vue`；全站最高，刻意例外 |

当前实际顺序（从低到高）：Admin 侧栏 100 < 基础遮罩 1000 ≈ FeedbackButton 1000 < 基础内容 1001 < 二级遮罩 1002 < 二级内容 1003 < 确认框遮罩 1004 < 确认框内容 1005 < 下拉 1050 / 提示 1060 < Toast / 图片预览 1100 ≈ ThemeToggle / 默认布局 actions 1100 < Demo GithubCorner 9999。显式二级 / 确认框均低于 `ThemeToggle` / 默认布局 actions（1100）与 Toast / Image（1100），高于基础 Dialog。

## 3. 决策（D237）：阶段 41 保留显式层级，不退役

**结论**：保留 `utils/web/dialog-layers.ts` 的显式层级（二级 `DIALOG_Z_INDEX_SECONDARY = 1003`、确认框 `CONFIRM_DIALOG_Z_INDEX = 1005`）；继续禁止基础 Dialog 依赖隐式同层顺序，新增嵌套弹窗必须显式使用层级常量。本阶段不修改 `app.vue` / 三个二级弹窗的 `z-index` 赋值，不改 `ThemeToggle` / `LanguageSwitcher` / `FeedbackButton` / `GithubCorner` 的层级值。

**理由**

1. 若退役并改用 1.8.0 自动分层，第 2 层内容为 1101、第 3 层为 1201，会**高于**当前 `ThemeToggle` / 默认布局语言切换器（1100）等全局浮层（`FeedbackButton` 1000 本就低于现确认框 1005，不是本次新增冲突），改变弹窗打开时全局控件可见性 / 可达性；需要先统一全局浮层 token 与产品层序决策。
2. 当前手动层级（1003 / 1005）仍低于 Toast / Image / 全局浮层，且已被 `dialog-layers.visual.spec.ts` 的三层 `elementFromPoint` 用例与单测锁定，行为稳定；1.8.0 自动分层与显式覆盖可共存（显式时遮罩 = `zIndex - 1`，锚定浮层从显式 content 派生）。
3. 阶段 41 已承载质量 / 安全与 i18n 试点，不扩大为全局浮层重构（D241）。

**已知边界**

- 显式 `zIndex` 不进入 caomei-ui 的自动层栈，Toast / Image 的自动抬升只看自动层；当前基础 Dialog 为自动第 1 层时 Toast/Image 为 1100，仍高于确认框 1005；若未来引入多个自动模态层，需重新核对 Toast/Image 与显式确认框的相对顺序。
- `GithubCorner` 9999 高于自动层第 3 层（1201）与 1.8.0 设计预期一致（仅 Demo），不视为缺陷。
- `FeedbackButton` 1000 与基础遮罩同层，低于 Dialog 内容；保持现状。

**未来退役条件（需另立授权）**

1. 统一全局浮层层级 token / 契约，明确 `ThemeToggle`、默认布局语言切换器、`FeedbackButton`、`GithubCorner` 与自动模态第 2/3 层（1100–1200）的目标顺序；
2. 确认确认框在所有嵌套场景下使用自动层（或保留显式值）不会遮挡 / 被遮挡；
3. 同步更新 `utils/web/dialog-layers.ts`、`app.vue`、三个二级弹窗、`base-dialog-v2` 与全部层级单测 / `dialog-layers` 视觉用例，并逐张归因基线变化；
4. 在此之前，继续按 [阶段 41 登记 D237](./2026-12-20-phase41-registration.md) 保留显式层级。

## 4. 回归守卫

- `tests/unit/utils/web/overlay-layer-contract.spec.ts`：锁定显式常量值与各全局浮层源值 / 关系（本文件 §2 表格）。
- `tests/unit/utils/web/dialog-layers.spec.ts`、`tests/unit/components/base/base-dialog-v2.spec.ts`、`tests/unit/components/admin/users/admin-user-dialogs.spec.ts`：保持既有二级 / 确认框层级契约。
- `tests/visual/baseline/dialog-layers.visual.spec.ts`：既有「详情 → 会话」「详情 → 禁用」「会话 → 确认框」最上层命中用例。
