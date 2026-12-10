# 2026-12-05 阶段 29 收口记录：UI 设计审计修复

> **状态**：已收口。阶段 29 于 2026-12-05 经用户明确授权立项，同日完成实现、两轮视觉基线重采与 R2 Review Gate。
> **审计来源**：[2026-12-04 UI 设计质量审计](./2026-12-04-ui-design-audit.md)（9 blocker / 18 warning / 7 suggest）。
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-29.md)、[里程碑](../../plan/archive/roadmap-phases-29.md)。

## 1. 交付结论

- `2026-12-04` 审计的 9 条 blocker 与 18 条 warning 全部关闭；7 条 suggest 留在 backlog §3.4。
- 主题选择、对比度 token、正文节奏、表单语义、长文案、标题层级、字号档位与动效已收敛到可复用 token / mixin / 全局插件。
- Review Gate：R1 Reject（RG-B01 暗色对比度回归 + RG-W01–W10）→ 修复 → R2 Pass；R2 的三条 warning 在 `fb4f705` 与收口提交中关闭。

## 2. 大条目交付

| 大条目 | 结果 |
| :--- | :--- |
| M1 主题与排版 token | `dark-mode` 补 `:root:not(.light)` 守卫；`color-scheme` 三分支；`$secondary-light` `#64748b`、`$primary-text` `#d12f3a`、`--text-muted` / `--color-primary-text` / `--color-primary-on-soft`；body 1.6 / 副标题 1.5 / 关于页 1.7；社交图标暗色变体、授权同意 tint、反馈按钮 token、SSO 暗色标题。 |
| M2 表单语义与交互 | `required` / `aria-required` 透传；登录密码 `current-password`、注册 / 重置 `new-password`、验证码 `one-time-code`、邮箱 `inputmode=email`；提交失败聚焦首个可见错误；空值提示保留首个 Zod issue；全局 FormItem 标签聚焦；密码显隐 24×24。 |
| M3 长文案与响应式 | en-US 安全页三个动作按钮与 SSO 组织登录按钮换行；32 处 `100dvh` 均有 `100vh` 回退；页脚文字 / 图标链接 24px 命中区。 |
| M4 标题、字号与动效 | SSO / 已授权应用 / 安全页 h1→h2→h3；12–64px 字号档位替换非档位字面量；`transition: all` 改逐属性并尊重 `prefers-reduced-motion`。 |
| M5 阶段收口 | 全量门禁、两轮视觉基线重采、审计 §10 回填、归档与索引。 |

## 3. 质量门

- 本地：`typecheck` / `test`（267 文件 / 1976 用例）/ `test:coverage` + `coverage:check` / `lint` / `lint:css` / `lint:duplicate` / `i18n:check` / `quality:file-size` / `docs:anchors` / `planning:check` / `ai:check` 全部通过。
- 视觉：容器内 434 条主矩阵全量通过；新增 2 条 token 断言定向通过（合计 436）；两轮重采覆盖主题 token、暗色对比度、安全页分组标题与 404 / 100dvh 变化。
- 新增单测：`focus-first-invalid` / `use-focus-first-invalid` / `focus-form-label` 共 11 条。

## 4. Review Gate 轮次

| 轮次 | 结论 | 范围 / 处理 |
| :--- | :--- | :--- |
| R1 | Reject | RG-B01 暗色对比度回归；RG-W01–W10（安全分组标题、autocomplete、标签聚焦、scope tag、空串 watcher、主题交叉、100dvh 回退、字号、规划、文档）。 |
| 修复 | — | `c3e0adb` 暗色 token / 安全分组标题 / 全局标签聚焦 / 主题交叉 / 100dvh 回退 / 404 字号；`6b7a8ad` 53 张基线。 |
| R2 | Pass | 核心暗色面闭环；残留 RG-W03R（电话标签聚焦）、RG-B01R（demo 暗色外链）、RG-W09R（规划回填）为 warning。 |
| 收口 | — | `fb4f705` 修电话标签优先 `aria-labelledby`、demo 外链 `primary-200`、暗色 token 断言；收口提交回填 todo / 审计 §10 / 归档。 |

## 5. 提交清单

- 规划 / 技能：`10709e2`、`4dc1cfb`、`5acc947`、`44f05da`。
- M1：`2a54076`、`b1e70a6`、`7c9a9d5`、`5084402`。
- M2：`b5710f3`、`fb77b8b`。
- M3 / M4：`1c957c2`、`73abb80`、`c3e0adb`。
- 测试 / 视觉：`44ad0b8`、`24dc3ac`、`6b7a8ad`。
- Review Gate 复审修复：`fb4f705`。
- 收口提交：本记录、归档分片、索引、roadmap、todo、backlog 与审计 §10 回填。

## 6. 未覆盖边界

- RTL、de-DE / ru-RU（draft 未启用）、200% 缩放、真实读屏器、Firefox / WebKit、真机触控。
- demo 模式暗色无视觉基线；外链按 WCAG 公式与渐变位置核验，未做真实截图。
- 53 张暗色基线按页面组归因，未逐张人工审阅。

## 7. 后续

- 7 条 audit suggest 留在 [backlog §3.4](../../plan/backlog.md#34-ui-与主题)：标点、嵌套边框、按钮行高、视觉矩阵扩展、tabular-nums、overscroll、字体栈。
- 下一阶段需用户决策；候选与阶段顺序见 [backlog.md](../../plan/backlog.md) 与 [roadmap.md](../../plan/roadmap.md)。
