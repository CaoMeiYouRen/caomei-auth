# 2026-11-29 阶段 21 范围登记：组件库升级与工程门禁收口

> **状态**：2026-11-29 经用户在候选页审批立项（选项 A「组件库升级与工程门禁收口」）；范围与条目已登记，实施待用户确认后开始。
> **阶段编号**：**21**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 14 小条目（[规划规范](../../standards/planning.md) §4）。

## 1. 目标

- **组件库收口**：把 `caomei-ui` 从 1.4.0 升到 1.5.0，回收 1.4.0 期间为 Button 根节点写的 wrapper / `:deep()` / `!important` 规避，重采受 DataTable 行高修复影响的视觉基线。
- **门禁补洞**：把阶段 20 遗留的项目封装器（`navigateToWithDelay` 等）纳入站内路径扫描；把已写在 Git 规范里的破坏性提交纪律落成 `commit-msg` 机检，并同步落后的项目技能副本。
- **治理补强**：译文台账补齐字段断言、定位 `message-catalog` 内容断言的稳定复现、治理 TODO-to-Issue 误报（issue #750），并清偿阶段 20 复审的 4 条非阻塞残留。

## 2. 决策记录（2026-11-29）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D79 | 升级范围 | `caomei-ui` 1.4.0 → **1.5.0**（精确版本锁定），不跨 major；先逐条核对 1.5.0「消费方可见变化」再改代码 | 1.5.0 于 2026-11-29 发布，含本项目 backlog 记录的 Button 根节点修复（`45b9a76`）与 DataTable 行高修复（`abcb42c`） |
| D80 | 规避回收口径 | 仅在上游恢复「未启用内建提示时根节点即 `<button>`」后删除 wrapper / `:deep()` / `!important`；每处删除须有视觉零差异或明确归因证据 | 1.4.0 的规避见 [升级记录](./2026-11-22-caomei-ui-1.4.0-upgrade.md)；不做证据化删除会重演 scoped 类落不到根节点的问题 |
| D81 | 视觉基线重采 | DataTable 表头 / 单元格行高变化按**全量重采**（`test:visual:update` → `--update-snapshots=all`），报告记录构建产物 SHA 与提交号 | 上游明确 1.4.0 期间重采过的表格基线需再采一次（2–4px 差异）；增量重采会留下混合代基线 |
| D82 | 封装器门禁口径 | 扩展 `check-locale-paths.mjs` 识别项目封装器签名（至少 `navigateToWithDelay`），调用处要求经 `localePath()` 包装；先取证调用点与误报边界再定规则 | backlog 记录的门禁缺口；阶段 20 收口时已知 `use-login-flow` 仍有变量型调用 |
| D83 | 破坏性提交机检 | `.husky/commit-msg` 校验 `Breaking-Review:` 独立成行与格式，先以 warning 运行一个发布周期；`!` 头部判定需兼容本仓 changelog parser 不识别 `!` 的现状 | issue #746 只落了人工纪律；规范见 [Git 规范 §3.2](../../standards/git.md#32-破坏性提交人工审查) |
| D84 | 技能副本同步 | `.github/skills/conventional-committer/SKILL.md` 以 `cmyr-skills-agents` 上游为基准同步，删除 `--no-verify` 口径差异，补消息格式 / 多提交交付 / 项目覆盖锚点 | 现状与 `AGENTS.md` §7.3.6 直接冲突 |
| D85 | `AGENTS.md` 对齐 | §7.3（破坏性提交）与 §7.3.4（提交粒度例外）按 `git.md` 对齐；**修改 `AGENTS.md` 须用户单独授权**，未授权则本阶段只登记、不改文件 | 项目红线：修改 `AGENTS.md` 前必须询问用户 |
| D86 | 台账断言口径 | `source` / `reviewLevel` / `updatedAt` 补必填 + 日期格式 + `reviewLevel` 枚举；历史条目是否需要回填先取证再定 | 现有脚本已断言条目集合、模块覆盖与 `readiness` / `nativeReview`，字段存在性仍可沉默 |
| D87 | TODO-to-Issue 误报 | 关闭 issue #750，配置 action 的忽略范围（或调整占位标记）使「文档性 `TODO:`」不再开单；保留占位语言的实际待办能力 | #750 由 `alstr/todo-to-issue-action` 从注释中的「值带 TODO: 前缀」误生成；90 个占位语言文件同样含 `TODO:` 值 |
| D88 | 本阶段不做 | Admin 数据表卡片化、10 语真实翻译与审校、视觉漂移可感知体系（候选方案 B）、`better-auth` 升级、`lib/auth.ts` 拆分 | 保持阶段聚焦；这些项留在 backlog 并保留双轴评分 |

## 3. 现状取证（2026-11-29）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 组件库版本 | 项目锁定 `caomei-ui@1.4.0`；上游最新 `1.5.0`（2026-11-29T04:28Z） | `package.json`、npm registry、上游 release notes |
| 上游修复 | 「未启用内建提示时恢复单元素根」`45b9a76`；「DataTable 表头与单元格行高恢复」`abcb42c` | 上游 v1.5.0 release notes「消费方可见变化」 |
| 项目侧规避 | Button 根节点经 `:deep()` / `!important` 覆盖：`pages/login.vue`、`pages/sso-login.vue`、`components/theme-toggle.vue`、`styles/_form.scss` | `grep -rn ":deep(.caomei-button"`、`styles/_form.scss` §141–148 |
| 组件使用面 | `CaomeiButton` 47 文件、`CaomeiForm` / `FormItem` 12 文件、`CaomeiDataTable` 7 文件、`CaomeiMultiSelect` 1 文件；未使用 TimePicker / Cascader / QRCode | 仓库内 `grep -rl` |
| 封装器现状 | `utils/web/navigation.ts` 提供 `navigateToWithDelay` / `navigateAfterLoginWithDelay`；现有调用均传变量（`redirect` / `localePath`），无字面路径 | `composables/use-login-flow.ts`、`composables/use-quick-login-flow.ts` |
| 门禁写法面 | `check-locale-paths.mjs` 现有 8 类写法（static-to / bound-to / navigate-to / navigate-to-path / location-href / router-push / jump-alias / jump-field） | `scripts/quality/check-locale-paths.mjs` |
| 提交纪律 | `git.md` §3.2 已有规则，`.husky/` 只有 `commit-msg` 之外的钩子；破坏性提交靠人工 | `ls .husky`、[Git 规范](../../standards/git.md) |
| 技能副本 | 项目副本缺消息格式 / 多提交交付 / 覆盖锚点，且允许 `--no-verify` | `.github/skills/conventional-committer/SKILL.md` |
| 台账断言 | 已断言条目集合 / 模块覆盖 / `readiness` / `nativeReview`；`source` / `reviewLevel` / `updatedAt` 未校验 | `scripts/i18n/check-translation-provenance.mjs` |
| TODO-to-Issue | issue [#750](https://github.com/CaoMeiYouRen/caomei-auth/issues/750) 由注释中的 `TODO:` 误生成；工作流用 action 默认口径 | `.github/workflows/todo.yml`、`gh issue view 750` |
| 上游阻塞项 | `braces` 最新仍为 3.0.3（无补丁）；`stylelint-config-cmyr` 仍 1.1.0 | npm registry（2026-11-29 复核） |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | caomei-ui 1.5.0 升级与规避回收 | 4 | 升级、删 Button 规避、覆盖证据化、基线全量重采 |
| M2 | 站内跳转封装器门禁覆盖 | 2 | 封装器清单与误报边界、门禁扩展与规范同步 |
| M3 | 提交纪律机检与技能同步 | 3 | `commit-msg` 机检、技能副本同步、`AGENTS.md` 对齐（待授权） |
| M4 | i18n 台账与仓库治理补强 | 4 | 台账字段断言、`message-catalog` 复现、TODO-to-Issue、复审残留 |
| M5 | 阶段收口 | 1 | 归档与索引 |

## 5. 容量基线

- **commits 13–17 / files 30–45 / 行 700–1,000**（视觉基线二进制不计入行数）。
- 单小条目 ≤10 文件 / 800 行；M1.4 的基线重采按「每页一张基线」拆分提交说明，但仍归属同一小条目。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。

- M1 内部顺序固定为 1.1（升依赖并核对变化）→ 1.2（删 Button 规避）→ 1.3（覆盖证据化与死规则清理）→ 1.4（基线最后重采），避免在样式未稳定时重采。
- M3.3 依赖用户对 `AGENTS.md` 的单独授权；未授权时该项改为只更新 `git.md` / `ai-collaboration.md`，`AGENTS.md` 差异继续留在 backlog。
- M4.3 关闭 issue #750 属于 GitHub 写操作，实施时按 [AGENTS.md §7.5](../../../AGENTS.md#75-github-协作与可信来源) 记录依据。

## 7. 不做什么

- 不升级到 `caomei-ui` 2.x，不迁移 1.5.0 新增组件（Form 校验层、TimePicker、QRCode、Cascader 等）。
- 不改业务交互与路由结构；不做 Admin 数据表卡片化。
- 不做 10 语真实翻译与母语审校、不启用未启用语言。
- 不升级 `better-auth`（1.7.20 → 1.7.29 另立候选）、不拆分 `lib/auth.ts`。
- 不建立视觉漂移可感知体系（token 计算样式断言 / 全量重采门禁 / 视觉预算分级），该组候选留待后续方案 B。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 删除 `!important` 后认证页样式回退 | 每处删除先做计算样式 / 截图取证；保留项写明上游未修复原因 |
| DataTable 行高 2–4px 影响多页基线，易漏采 | 全量重采并记录构建 SHA；报告列出受影响页清单 |
| 1.5.0 非模态浮层「首击」语义变化影响 MultiSelect 交互 | 定向回归 `/admin` 筛选与既有组件测试；无回归再进全量视觉 |
| `commit-msg` 机检误拦正常提交 | 先 warning 运行一个发布周期；规则与 `Breaking-Review:` 同批文档化 |
| 封装器扫描误报（第三方回调 / 非跳转字段） | 只认已登记封装器签名与跳转语义字段；新增模式必须补单测 |
| TODO-to-Issue 忽略范围过宽，漏掉真实待办 | 只忽略 `i18n/locales/**` 与已知文档性注释，保留源码 `TODO`；变更后手动验证一次 |
| `AGENTS.md` 未获授权 | M3.3 降级为规范侧同步，差异保留在 backlog 并注明等待授权 |
