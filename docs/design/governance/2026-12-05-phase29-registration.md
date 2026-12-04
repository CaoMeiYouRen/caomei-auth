# 2026-12-05 阶段 29 范围登记：UI 设计审计修复

> **状态**：2026-12-05 经用户明确授权立项：「把修复 UI 审计出现的问题作为下一阶段任务，blocker 和 warning 为必修项，suggest 进入 backlog」。
> **阶段编号**：**29**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：4 大条目 / 15 小条目。
> **审计来源**：[2026-12-04 UI 设计质量审计](./2026-12-04-ui-design-audit.md)（9 blocker / 18 warning / 7 suggest）。

## 1. 目标

- 关闭审计全部 9 条 blocker 与 18 条 warning，审计结论从 `Reject` 转为 `Pass`。
- 把主题选择、对比度、正文节奏收敛到可复用的 token / mixin，而不是逐页覆盖。
- 补齐表单必填语义、autocomplete / type、提交后聚焦首个错误等可访问性缺口。
- 修复 en-US 长文案截断、100vh、页脚触控目标等响应式与 i18n 问题。
- 7 条 suggest 不进入本阶段，登记 backlog §3.4，待后续评估。

## 2. 决策记录（2026-12-05）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D138 | 主题选择优先级 | `dark-mode` mixin 补 `:root:not(.light)` 守卫；显式 light / dark 始终优先于系统偏好 | 与 `_theme.scss` 既有 token 口径一致；修复 B01 混搭 |
| D139 | 主色使用拆分 | `$primary` `#e63946` 保留给图形 / 指示条 / 大字号；新增 `$primary-strong: #d12f3a` 用于正文链接与主按钮背景（白字 5.03、浅底 4.80） | 不整体改品牌色，只改文字承载面；修复 B03 / B04 |
| D140 | 弱化文字 token | `$secondary-light` `#718096` → `#64748b`（白底 4.76、`#f8fafc` 4.55） | 暗色 token 不变；修复 B02 / B08 |
| D141 | 原生控件配色 | 根元素声明 `color-scheme: light`；`html.dark` 与系统暗色分支声明 `dark` | 修复 B06，暗色滚动条 / 原生控件可读 |
| D142 | 正文节奏 | `body` 行高 1.6；认证副标题 1.5；关于页正文 `p` 1.7；协议提示 14px | 修复 W02 / W03 / W16 / B08 |
| D143 | 必填语义 | 由消费方逐字段绑定 `required` / `aria-required`，FormItem 只负责视觉标记 | 不 fork caomei-ui；修复 W12 |
| D144 | 输入属性 | 登录 `autocomplete="username"`；注册 / 重置 / 改密新密码 `new-password`；邮箱 `type="email"` + `inputmode="email"` | 修复 W13 |
| D145 | 校验反馈 | 提交失败后聚焦首个 `[aria-invalid="true"]` 可见字段；空值提示走必填文案 | 修复 W01 / W14 |
| D146 | 安全页动作按钮 | 去掉 `.security-actions .btn` 的 `width:100% + max-width:180px` 组合；按钮 `width:auto`、允许换行 | 修复 B05 / W11，长文案完整 |
| D147 | 触控与标签 | 密码显隐按钮补 24px 命中区；FormItem 标签点击聚焦由项目封装层补足 | 修复 B09 / W15 |
| D148 | 响应式与页脚 | 全屏高度改 `100dvh`（保留 `100vh` 回退）；页脚链接补 24px 命中区 | 修复 W06 / W07 |
| D149 | 字号档位 | 收敛为 12 / 14 / 16 / 18 / 20 / 24 / 32 / 40 / 48；非档位值按最近档位替换 | 修复 W04；允许图标 / 光学微调保留并注明 |
| D150 | 动效 | `transition: all` 改逐属性；`prefers-reduced-motion: reduce` 关闭非必要过渡 | 修复 W05 |
| D151 | 视觉基线 | M1 完成后重采一次全量基线；M2–M4 完成后再次全量重采；两次重采分别归因 | token / 行高改动影响面接近全站，逐小条目重采成本过高 |
| D152 | 本阶段不做 | 7 条 suggest（标点、嵌套边框、按钮行高、视觉矩阵扩展、tabular-nums、overscroll、字体栈） | 用户指定 suggest 进入 backlog |

## 3. 现状取证（2026-12-05）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 阶段 28 | 已收口并推送，CI `9f22872` Test + Visual 通过 | `.session/current-task.yaml`、`docs/plan/todo.md` |
| 工作区 | `master` 干净；无未推送提交 | `git status` |
| 审计结论 | 9 blocker / 18 warning / 7 suggest | [审计报告](./2026-12-04-ui-design-audit.md) |
| 视觉环境 | Docker Playwright 镜像；基线与 CI 同源 | `scripts/testing/run-visual.mjs` |
| 主题代码 | `dark-mode` mixin 缺少 `:root:not(.light)`；token 已有正确模式 | `styles/_mixins.scss`、`styles/_theme.scss` |
| 表单代码 | FormItem 只画必填标记；输入未绑定 `required` / `autocomplete` | `components/base/input-v2.vue`、`password-v2.vue` |
| 长文案 | en-US `/security` 三个动作按钮截断 | `components/security/*`、`styles/_form.scss` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 主题与排版 token | 4 | 主题模式、对比度 token、正文节奏、主题细节 |
| M2 | 表单语义与交互 | 4 | 必填语义、输入属性、校验反馈、触控与标签 |
| M3 | 长文案与响应式 | 4 | 安全页按钮、SSO 长文案、视口高度、页脚触控 |
| M4 | 标题、字号与动效 | 3 | 标题层级、字号档位、过渡与 reduced motion |
| M5 | 阶段收口 | 1 | 全量门禁、视觉基线、文档与归档 |

## 5. 容量基线

- **commits 16–22 / files 45–70 / 行 1200–1800**（不含生成物与视觉 PNG）。
- 单个小条目 ≤10 文件 / 800 行；主题 token 与字号档位条目允许跨页，但必须按域拆分提交。
- 视觉基线重采单独成提交，不计入小条目容量。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。

- M1.1 先修主题 mixin 与 `color-scheme`，避免后续对比度调整被系统主题覆盖。
- M1.2 先定 token，再让 M1.3 / M1.4 复用，避免同色多处改。
- M2 与 M3 无依赖；M2.3 依赖错误 DOM（`aria-invalid`）稳定后实施。
- M4.2 字号档位跨页，放在 M1–M3 后做，减少重复重采。
- M5 在全量门禁、视觉基线两次重采与 CI 通过后收口。

## 7. 不做什么

- 不整体更换品牌色、不引入第二套组件库、不 fork caomei-ui。
- 不做 7 条 suggest；不新增语言、不做 RTL、不做 Admin 数据表卡片化。
- 不调整视觉阈值、不新增视觉矩阵（suggest S04 留在 backlog）。
- 不修改 `AGENTS.md`、不改变认证流程与权限模型。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 主色拆分后视觉不统一 | `$primary-strong` 只用于文字 / 主按钮；图形、指示条、hover 仍走 `$primary` / `$primary-dark`，并在 UI 规范登记 |
| body 行高 1.6 引起大范围基线漂移 | M1 完成后单独重采并逐组归因；只接受行高 / 对比度预期差异 |
| 字号档位替换改变既有排版 | 先建立档位映射表，按 12/14/16/18/20/24/32/40/48 替换；逐页复核标题 / 正文 / 辅助文字 |
| 必填语义改动破坏表单提交 | 只加属性不改校验逻辑；注册 / 登录 / 找回 / 改密逐页冒烟 |
| 聚焦首个错误改变交互 | helper 只处理可见 `[aria-invalid=true]`；无错误时不抢焦点 |
| 安全页按钮换行改变布局 | 只取消固定 `max-width`，保留右对齐；zh-CN 与 en-US 双语言截图复核 |
| 视觉重采把噪声写成基线 | 按 `test:visual:update` 报告分组归因；不接受非本阶段原因的变化 |

## 9. 里程碑与验收

- M1：light / dark / 显式主题 × 系统主题四种组合无混搭；对比度采样达标；正文行高 ≥1.6；`color-scheme` 正确。
- M2：必填字段有 `required` / `aria-required`；autocomplete / type 正确；提交失败聚焦首个错误；密码显隐与标签点击可用。
- M3：en-US `/security` 与 `/sso-login` 按钮不截断；320–1440 无横向溢出；页脚触控 ≥24px。
- M4：标题不跳级；字号只取档位；无非必要 `transition: all`；reduced motion 生效。
- M5：`pnpm lint` / `typecheck` / `test` / `lint:css` / `lint:duplicate` / `i18n:check` / `quality:file-size` / `docs:anchors` / `planning:check` / `test:visual` 全绿；审计复查 `Pass`；归档与 backlog 清理。
