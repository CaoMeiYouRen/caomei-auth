# 2026-11-30 阶段 21 收口记录：组件库升级与工程门禁收口

> **状态**：已收口（2026-11-30）。
> **范围来源**：[阶段 21 范围登记](./2026-11-29-phase21-registration.md)（D79–D88）。
> **阶段正文**：[todo-archive-phases-21](../../plan/archive/todo-archive-phases-21.md)；**里程碑**：[roadmap-phases-21](../../plan/archive/roadmap-phases-21.md)。

## 1. 范围与决策

阶段 21 的目标是收口三件事：① 把 `caomei-ui` 升到 1.5.0 并回收 1.4.0 的 Button 根节点规避；② 把项目封装器纳入站内路径门禁、把破坏性提交纪律落成机检；③ 补齐 i18n 台账、`message-catalog` 断言与 TODO-to-Issue 的治理缺口。

关键决策 D79–D88 见 [范围登记](./2026-11-29-phase21-registration.md#2-决策记录2026-11-29)。本阶段只偏离一项：**D85（`AGENTS.md` 对齐）因未获用户单独授权未落地**，按登记降级为规范侧同步 + backlog 差异保留。

## 2. 交付

| 大条目 | 实际交付 | 提交 |
| :--- | :--- | :--- |
| M1 caomei-ui 1.5.0 升级与规避回收 | 精确锁定 1.5.0；逐条核对 8 项消费方可见变化；删除 11 个文件的 `:deep()` / `:global()`；长语言改 `wrap`；`!important` 逐条复核；全量重采 140 张基线；新增 5 例计算样式断言 | `033bab2`、`0945c30`、`d9dbf3b`、`eea964a`、`806d510` |
| M2 站内跳转封装器门禁覆盖 | 门禁新增 `wrapper-literal` 第 9 类写法；2FA 挑战回跳改 `localePath(redirect)`；规范 §12 同步；正反单测与带前缀断言 | `91b1f1d`、`1938f3a` |
| M3 提交纪律机检与技能同步 | `commit-msg` 破坏性提交 warning 机检（11 类单测）；技能副本删除 `--no-verify`、补消息格式 / 多提交交付 / 覆盖锚点；M3.3 差异入 backlog | `fe6b9fb`、`c7b8f94`、`ca36c3c` |
| M4 i18n 台账与仓库治理补强 | 台账三字段必填；`message-catalog` 定位 Nuxt AST 化并改读磁盘；TODO-to-Issue 忽略文档性来源并关闭 #750；阶段 20 复审 4 条残留清零 | `738dea0`、`79e130c`、`95fb83d`、`bcc627f` |
| M5 阶段收口 | 阶段正文归档、索引、roadmap、backlog 清理、收口记录 | 收口提交 |

## 3. 质量门

| 检查 | 结果 |
| :--- | :--- |
| `pnpm lint` | 0 error（既有 warning 未新增） |
| `pnpm lint:css` | 通过 |
| `pnpm typecheck` | 通过 |
| `pnpm test` / `test:coverage` | 1686 passed；覆盖率 Statements 79.42% / Branches 66.33% / Functions 72.86% / Lines 79.63% |
| `pnpm test:visual` | 394 passed（含 5 例新增计算样式断言） |
| `pnpm build` | 通过（57 MB；1m44s） |
| `pnpm docs:build` | 通过（17.65s） |
| `pnpm locale-paths:check` | 0 处 / 162 文件 |
| `pnpm i18n:check` | 46 passed |
| `pnpm docs:anchors` | 通过（185 文件） |
| `pnpm planning:check` | 通过 |
| `pnpm ai:check` | 通过（修正 skill 相对链接锚点后） |
| `pnpm quality:file-size` | 0 错误 / 0 提示 |

## 4. 独立复审

- 复审范围：`d8cd07e..HEAD`（阶段 21 全部实现提交），`audit-depth=standard`；由独立子会话执行只读审查。
- 复审结论：**Pass，无 blocker**；8 条 warning / 6 条 suggest 均已在收口前处理或登记（修复提交 `8b56f8a`）。
- 已处理：
    - W1：`Breaking-Review:` 日期补真实日历校验（拒绝 `2026-02-30`）并补用例。
    - W2：`.husky/commit-msg` 改为仅在脚本 exit ≥ 2 时向外失败，脚本崩溃不再被吞掉。
    - W3：TODO `IGNORE` 守卫改为与 action 一致的前缀锚定（`re.match`），忽略范围收窄到两个具体测试文件。
    - W4：删除 `message-catalog` 死代码并修正指向不存在 backlog 条目的注释。
    - W5：`1938f3a` 已把 `use-login-flow` 的 `localePath` mock 改为 `/en-US` 前缀并断言回跳路径。
    - W6：补浅色社交按钮 hover 边框规则与计算样式断言，避免库内 0,4,0 规则接管。
    - W7 / W8：升级记录回填验证结果、`todo.md` 归档与阶段 21 文档随本提交落到 HEAD。
- 复审另确认：140 张视觉基线全部落在 4 类差异组内，仅 6 张高度变化、无宽度变化；`admin-users` 会话对话框最大差异与「行高恢复 + 弹窗居中」的 dy=−2 位移一致。

## 5. 未覆盖边界

- `AGENTS.md` §7.3 / §7.3.4 与 `docs/standards/git.md` 的对齐未落地（M3.3 待用户授权）；差异已登记 [backlog §3.2](../../plan/backlog.md#32-质量与测试)。
- `better-auth` 1.7.20 → 1.7.29、Admin 数据表卡片化、10 语真实翻译与母语审校、视觉漂移可感知体系仍延后。
- 1.5.0 新增的 20 个组件未迁移；`TimePicker` / `Cascader` 未在项目中使用，未做接入验证。
- TODO-to-Issue 的完整 action 运行需推向 `master` 后触发；本地以 `IGNORE` 正则单测替代试运行。

## 6. 后续

- 下一阶段须由用户授权后登记；候选见 [backlog.md](../../plan/backlog.md)。
- 如需完成 M3.3，只需用户对 `AGENTS.md` 的单独授权，改动为把 §7.3 / §7.3.4 收敛为对 Git 规范的一行引用。
