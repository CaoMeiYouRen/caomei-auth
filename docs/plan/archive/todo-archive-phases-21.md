# 阶段 21 归档：组件库升级与工程门禁收口

> 归档日期：2026-11-30；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-21](./roadmap-phases-21.md)，收口记录见 [2026-11-30-phase21-closure](../../design/governance/2026-11-30-phase21-closure.md)。

- **阶段**：阶段 21「组件库升级与工程门禁收口」/ 2026-11-29 经用户审批立项 → 2026-11-30 收口
- **大条目**：M1 caomei-ui 1.5.0 升级与规避回收（已闭环） / M2 站内跳转封装器门禁覆盖（已闭环） / M3 提交纪律机检与技能同步（2/3 闭环，M3.3 待用户授权） / M4 i18n 台账与仓库治理补强（已闭环） / M5 阶段收口（已闭环）
- **提交清单**：M1 `033bab2`、`0945c30`、`d9dbf3b`、`eea964a`、`806d510`；M2 `91b1f1d`、`1938f3a`；M3 `fe6b9fb`、`c7b8f94`、`ca36c3c`（M3.3 降级为 backlog）；M4 `738dea0`、`79e130c`、`95fb83d`、`bcc627f`；复审修复 `8b56f8a`；M5 收口提交
- **质量门**：`lint`（0 error）/ `lint:css` / `typecheck` / `test` / `test:coverage` / `locale-paths:check` / `i18n:check` / `docs:anchors` / `planning:check` / `ai:check` / `quality:file-size` / `build` / `test:visual`（394 用例）全绿
- **Review Gate**：见收口记录 §4
- **未覆盖边界**：`AGENTS.md` §7.3 / §7.3.4 的对齐需用户单独授权（差异保留在 [backlog §3.2](../backlog.md#32-质量与测试)）；`better-auth` 升级、Admin 数据表卡片化、10 语真实翻译仍延后

---

## 阶段 21：组件库升级与工程门禁收口（2026-11-29 登记，2026-11-30 收口）

_目标：升级 caomei-ui 1.5.0 并回收 1.4.0 期间的 Button 根节点规避；把项目封装器纳入站内路径门禁、把破坏性提交纪律落成机检；补齐 i18n 台账与仓库治理缺口。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 caomei-ui 1.5.0 升级与规避回收 | 4/4 | 已闭环 | `033bab2`、`0945c30`、`d9dbf3b`、`eea964a`、`806d510` | R1 Pass | 5–7 → 5 commits |
| M2 站内跳转封装器门禁覆盖 | 2/2 | 已闭环 | `91b1f1d`、`1938f3a` | R1 Pass | 2–3 → 2 commits |
| M3 提交纪律机检与技能同步 | 2/3 | 部分闭环（M3.3 待授权） | `fe6b9fb`、`c7b8f94`、`ca36c3c` | R1 Pass | 3–4 → 3 commits |
| M4 i18n 台账与仓库治理补强 | 4/4 | 已闭环 | `738dea0`、`79e130c`、`95fb83d`、`bcc627f` | R1 Pass | 3–4 → 4 commits |
| M5 阶段收口 | 1/1 | 已闭环 | 收口提交 | R1 Pass | 1 → 1 commit |

- **执行顺序**：M1 → M2 → M3 → M4 → M5。
- **不做范围**：Admin 数据表卡片化、10 语真实翻译与审校、视觉漂移可感知体系、`better-auth` 升级、`lib/auth.ts` 拆分（详见 [登记记录 §7](../../design/governance/2026-11-29-phase21-registration.md#7-不做什么)）。

### M1 caomei-ui 1.5.0 升级与规避回收

- **目标**: 升级到 1.5.0，回收 1.4.0 的 Button 根节点规避，重采受行高修复影响的基线。
- **优先级**: P2。
- **范围**: `package.json` / `pnpm-lock.yaml`、`pages/login.vue`、`pages/sso-login.vue`、`components/theme-toggle.vue`、`styles/_form.scss`、视觉基线、升级记录。
- **验收标准**: `build` / `typecheck` / `lint` / `lint:css` / `test` / `test:visual` 全绿；仓库内不再有 Button 根节点 wrapper 规避；社交按钮覆盖有计算样式或截图证据；1.5.0「消费方可见变化」逐条核对且无未归因差异。
- **不做什么**: 不迁移 1.5.0 新增组件，不改业务交互，不跨 major。
- **交付物**: 依赖升级、规避回收、证据化覆盖、基线、升级记录。
- **实际交付**: 依赖与锁文件；11 个文件的 `:deep()` / `:global()` 回收；`wrap` 换行；`!important` 逐条复核；全量视觉重采 140 张；新增 5 例计算样式断言。详见 [升级记录](../../design/governance/2026-11-30-caomei-ui-1.5.0-upgrade.md)。

#### M1.1 升级与消费方变化核对

- **目标**: 落 1.5.0 依赖并逐条核对上游「消费方可见变化」。
- **验收标准**: 依赖与锁文件同批更新；DataTable 行高、Form 提交语义、非模态首击、Cascader / TimePicker / qrcode 变化逐条有结论；基础门禁通过。
- **状态**: 已闭环（`033bab2`）。
- **交付物**: `package.json`、锁文件、核对记录。

#### M1.2 Button 根节点规避回收

- **目标**: 删除 1.4.0 期间为「根节点不是 `<button>`」写的 wrapper / `:deep()` / `!important`。
- **验收标准**: 登录页、SSO 登录页、主题切换不再依赖深层选择器命中根节点；删除前后视觉零差异或差异已归因；`styles/_form.scss` 的 `!important` 逐条复核去留。
- **状态**: 已闭环（`0945c30`）。
- **交付物**: 11 个组件 / 页面改动、样式改动。

#### M1.3 社交按钮等值覆盖与死规则清理

- **目标**: 让「社交按钮覆盖」可证明生效，并删除已不可命中的认证页死规则。
- **验收标准**: `.social-btn` 覆盖改用库文档化钩子或补计算样式断言；`login` / `register` / `forgot-password` / `change-password` 中与全局 `.btn` 等值的 scoped 规则删除后视觉无变化。
- **状态**: 已闭环（`d9dbf3b`）。
- **交付物**: 样式改动、定向断言。

#### M1.4 视觉基线全量重采与归因

- **目标**: 以稳定态重建全量视觉基线并记录来源。
- **验收标准**: `test:visual:update` 走全量重采；报告包含构建产物 SHA / 提交号与受影响页清单；`test:visual` 全绿。
- **状态**: 已闭环（`eea964a`）；重采 140 张，归因见升级记录 §3.1。
- **交付物**: 基线、重采报告。

### M2 站内跳转封装器门禁覆盖

- **目标**: 让项目封装器不再绕过站内路径门禁。
- **优先级**: P2。
- **范围**: `scripts/quality/check-locale-paths.mjs`、`locale-paths-baseline.json`、`tests/unit/scripts/`、`utils/web/navigation.ts`、`composables/use-login-flow.ts`、`docs/standards/i18n.md`。
- **验收标准**: 门禁识别登记过的封装器字面调用；既有调用点有明确结论（包装或白名单）；新增模式有单测；`pnpm locale-paths:check` 与 `pnpm i18n:check` 全绿。
- **实际交付**: 新增 `wrapper-literal` 第 9 类写法；2FA 挑战回跳改 `localePath(redirect)`；规范 §12 更新；通知记录见 [封装器取证](../../design/governance/2026-11-30-m2-wrapper-locale-gate.md)。

#### M2.1 封装器清单与误报边界取证

- **目标**: 列出项目跳转封装器、签名与全部调用点，确定可扫描形态。
- **验收标准**: 清单覆盖 `navigateToWithDelay` / `navigateAfterLoginWithDelay` / `navigateHandler`；每个调用点标注「字面 / 变量 / 已包装」；误报边界写成规则说明。
- **状态**: 已闭环（`91b1f1d`）。
- **交付物**: 取证记录、规则草案。

#### M2.2 门禁扩展、迁移与规范同步

- **目标**: 落规则、补单测、同步规范。
- **验收标准**: 字面封装器调用被阻断；`--update` 基线只降不升；i18n 规范 §12 写明封装器口径。
- **状态**: 已闭环（`91b1f1d`）。
- **交付物**: 脚本、基线、单测、规范。

### M3 提交纪律机检与技能同步

- **目标**: 把破坏性提交的人工纪律落成机检，并消除技能副本与项目规范的冲突。
- **优先级**: P2。
- **范围**: `.husky/commit-msg`、`scripts/quality/check-breaking-review.mjs`、`tests/unit/scripts/`、`.github/skills/conventional-committer/SKILL.md`、`docs/standards/git.md`、`AGENTS.md`（仅授权后）。
- **验收标准**: 含 `BREAKING CHANGE:` 或 `!` 头部的消息缺 `Breaking-Review:` 时给出可操作 warning；技能副本不再包含 `--no-verify` 并补上下游章节；规范与 `AGENTS.md` 口径一致（或差异已登记）。
- **实际交付**: M3.1 / M3.2 闭环；M3.3 因未获 `AGENTS.md` 授权，按登记降级为 backlog 差异保留（`ca36c3c`）。

#### M3.1 破坏性提交 commit-msg 机检

- **目标**: 破坏性提交必须带合规的 `Breaking-Review:` 记录。
- **验收标准**: 缺记录 / 格式错 / 位置错时给出提示；覆盖 amend 与 squash 提示；先以 warning 接入。
- **状态**: 已闭环（`fe6b9fb`）。
- **交付物**: `.husky/commit-msg`、校验脚本、单测。

#### M3.2 conventional-committer 项目副本同步

- **目标**: 项目技能副本与上游 `cmyr-skills-agents` 对齐。
- **验收标准**: 补齐消息格式、多提交交付、项目覆盖锚点；删除 `--no-verify` 口径；与 `AGENTS.md` §7.3.6 一致。
- **状态**: 已闭环（`c7b8f94`）。
- **交付物**: `SKILL.md` 更新。

#### M3.3 AGENTS.md 提交规范对齐（待授权）

- **目标**: 让 `AGENTS.md` §7.3 / §7.3.4 与 `git.md` 一致。
- **验收标准**: 破坏性提交确认与回填 / 收口例外写入对应条款，或改为一行引用；未获授权时不改文件并在 backlog 保留差异。
- **状态**: **未闭环（待用户授权）**；未修改 `AGENTS.md`，差异已登记 backlog §3.2（`ca36c3c`）。
- **交付物**: `AGENTS.md`（仅授权后）、`git.md` / `ai-collaboration.md` 交叉引用。

### M4 i18n 台账与仓库治理补强

- **目标**: 补齐译文台账与内容断言的治理缺口，并清偿阶段 20 复审残留。
- **优先级**: P3。
- **范围**: `scripts/i18n/check-translation-provenance.mjs`、`tests/i18n/`、`.github/workflows/todo.yml`、阶段 20 收口记录、相关单测。
- **验收标准**: 台账缺字段即失败；`message-catalog` 断言有稳定 repro 与处置结论；TODO-to-Issue 不再从文档性 `TODO:` 开单且真实待办仍可开；阶段 20 复审 4 条残留关闭。
- **实际交付**: 见 [M4 治理记录](../../design/governance/2026-11-30-m4-i18n-governance.md)。

#### M4.1 译文台账字段存在性断言

- **目标**: `source` / `reviewLevel` / `updatedAt` 缺失或格式错时失败。
- **验收标准**: 字段必填、日期格式、`reviewLevel` 枚举均有断言与失败用例；历史条目的回填范围有结论。
- **状态**: 已闭环（`738dea0`）。
- **交付物**: 脚本、单测、台账（无需回填）。

#### M4.2 message-catalog 内容断言稳定复现

- **目标**: 定位 `import.meta.glob` 取到位置元数据的条件，决定修复或排除。
- **验收标准**: 有可重复的复现命令与结论；内容类断言不会再静默失效。
- **状态**: 已闭环（`79e130c`）。
- **交付物**: 复现记录、配置或测试改动。

#### M4.3 TODO-to-Issue 误报治理

- **目标**: 关闭 #750 并阻止文档性 `TODO:` 继续开单。
- **验收标准**: 工作流忽略 `i18n/locales/**` 与已知文档性注释；用一次试运行证明真实源码 `TODO` 仍可开单；#750 关闭并注明依据。
- **状态**: 已闭环（`95fb83d`）；#750 已关闭。
- **交付物**: 工作流配置、关闭记录。

#### M4.4 阶段 20 复审残留小修

- **目标**: 关闭收口复审留下的 4 条非阻塞项。
- **验收标准**: 收口记录的写法类别数与门禁实际一致；覆盖率数字与报告一致；phone 路径断言补齐；`edit-email` 的恒等 mock 改为真实行为断言。
- **状态**: 已闭环（`bcc627f`）。
- **交付物**: 文档修正、测试修正。

### M5 阶段收口

- **目标**: 归档阶段正文、更新索引与里程碑、清理完成项。
- **优先级**: P2。
- **范围**: `docs/plan/todo-archive.md`、`docs/plan/archive/`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`、收口记录。
- **验收标准**: 归档块 6 项齐全；索引倒序无重复；`planning:check` / `docs:anchors` / 全量门禁通过。
- **状态**: 已闭环（收口提交）。

#### M5.1 归档与索引

- **目标**: 阶段正文迁入分片并登记索引。
- **验收标准**: `todo.md` 回到「无进行中阶段」态；`planning:check` 通过。
- **状态**: 已闭环（收口提交）。
- **交付物**: 分片、索引、roadmap、backlog 清理。
