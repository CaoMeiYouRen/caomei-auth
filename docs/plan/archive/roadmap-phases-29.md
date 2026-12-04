# 阶段 29 里程碑：UI 设计审计修复

> 归档日期：2026-12-05；阶段正文见 [todo-archive-phases-29](./todo-archive-phases-29.md)，收口记录见 [2026-12-05-phase29-closure](../../design/governance/2026-12-05-phase29-closure.md)。

## 阶段 29: UI 设计审计修复（已闭环，2026-12-05）

_目标：关闭 2026-12-04 UI 设计审计的 9 条 blocker 与 18 条 warning，把主题选择、对比度、正文节奏、表单语义、长文案与可达性收敛到可复用 token / 组件契约。_

- **M1 主题与排版 token**：`dark-mode` 补 `:root:not(.light)` 守卫与 `color-scheme`；`$secondary-light` / `$primary-text` 对比度收口；body / 副标题 / 正文行高；社交图标、授权同意 tint、反馈按钮、SSO 暗色标题。
- **M2 表单语义与交互**：必填 `required` / `aria-required`、autocomplete / type / inputmode、提交后聚焦首个可见错误、空值提示、标签聚焦、密码显隐 24px 命中区。
- **M3 长文案与响应式**：en-US 安全页动作按钮与 SSO 组织登录按钮换行；`100dvh` + `100vh` 回退；页脚 24px 命中区。
- **M4 标题、字号与动效**：SSO / 已授权应用 / 安全页标题层级；12–64px 字号档位；`transition: all` 改逐属性 + reduced motion。
- **M5 阶段收口**：全量门禁、两轮视觉基线重采、审计复查、归档与收口记录。

> 4 大条目 / 15 小条目；范围、决策 D138–D152 与证据见 [阶段 29 范围登记](../../design/governance/2026-12-05-phase29-registration.md)，审计来源见 [2026-12-04 UI 设计质量审计](../../design/governance/2026-12-04-ui-design-audit.md)。Review Gate R1 Reject → R2 Pass；7 条 suggest 留在 [backlog §3.4](../../plan/backlog.md#34-ui-与主题)。
