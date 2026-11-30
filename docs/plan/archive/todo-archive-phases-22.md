# 阶段 22 归档：依赖升级与可视化质量治理

> 归档日期：2026-11-30；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-22](./roadmap-phases-22.md)，收口记录见 [2026-11-30-phase22-closure](../../design/governance/2026-11-30-phase22-closure.md)。

- **阶段**：阶段 22「依赖升级与可视化质量治理」/ 2026-11-30 经用户审批立项 → 2026-11-30 收口
- **大条目**：M1 better-auth 1.7.29 三包升级与认证链路回归（已闭环） / M2 视觉漂移可感知体系（已闭环） / M3 Admin 页面深度覆盖与覆盖率分母（已闭环） / M4 核心页视觉矩阵补位（已闭环） / M5 阶段收口（已闭环）
- **提交清单**：M1 `61fd1ca`、`5e52234`、`4f69a99`；M2 `d4904ac`、`1273ee3`、`7279b12`、复审修复 `b57e47d`；M3 `694c58d`、`85566a7`、`4a82a14`、复审修复 `17ccbc9`、`fb6f965`；M4 `60c5641`、`0155e76`、复审修复 `073bab5`；M5 收口提交
- **质量门**：`lint`（0 error）/ `lint:css` / `lint:md:check` / `typecheck` / `test`（234 文件 / 1738 用例）/ `test:coverage`（78.08 / 64.74 / 68.66 / 78.29，covered 7321 / 4076 / 1321 / 7103）/ `coverage:check` / `test:visual`（409 用例）/ `build` / `migration:check-budget`（入口 CSS +1.51%）/ `lint:duplicate`（3.89% / 3.35%）/ `i18n:check` / `ai:check` / `migration:check-imports` / `docs:anchors` / `planning:check` 全绿
- **Review Gate**：M1 R1 Reject → R3 Pass；M2 R1 Reject → R2 Pass；M3 R1 Reject → R2 Pass；M4 R1 Pass。问题清单与修复见收口记录 §4
- **未覆盖边界**：`AGENTS.md` §7.3 / §7.3.4 对齐仍待用户授权；better-auth 1.8 beta、Admin 数据表卡片化、10 语真实翻译、OAuth 回环仍延后；`logs` / `registration` / `sso providers` / `oauth clients` 页面未进入覆盖率分母；2FA 弹窗与 captcha 启用态视觉基线受测试账号与 provider 限制

---

## 阶段 22：依赖升级与可视化质量治理（2026-11-30 登记，2026-11-30 收口）

_目标：把 better-auth 三包升到 1.7.29 并回归认证链路；把阈值内的视觉漂移做成可感知断言；补 Admin 页面深度覆盖与核心页视觉矩阵。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 better-auth 1.7.29 三包升级与认证链路回归 | 3/3 | 已闭环 | `61fd1ca`、`5e52234`、`4f69a99` | R1 Reject → R3 Pass | 4–6 → 3 commits |
| M2 视觉漂移可感知体系 | 3/3 | 已闭环 | `d4904ac`、`1273ee3`、`7279b12`、`b57e47d` | R1 Reject → R2 Pass | 3–4 → 4 commits |
| M3 Admin 页面深度覆盖与覆盖率分母 | 3/3 | 已闭环 | `694c58d`、`85566a7`、`4a82a14`、`17ccbc9`、`fb6f965` | R1 Reject → R2 Pass | 3–4 → 5 commits |
| M4 核心页视觉矩阵补位 | 2/2 | 已闭环 | `60c5641`、`0155e76` | R1 Pass | 2–3 → 3 commits |
| M5 阶段收口 | 1/1 | 已闭环 | 收口提交 | R1 Pass | 1 → 1 commit |

- **执行顺序**：M1 → M2 → M3 → M4 → M5。
- **不做范围**：better-auth 1.8 beta、Admin 数据表卡片化、10 语真实翻译、`allowInsecureRedirectUri` 默认值变更、视觉阈值放宽、`AGENTS.md` 修改（仍待授权）。

### M1 better-auth 1.7.29 三包升级与认证链路回归

- **目标**: 三包同批升级到 1.7.29，确认匿名登录、OTP、2FA、OAuth、SSO 行为无回归。
- **优先级**: P2（跨 minor 升级；上游无 BREAKING，但命中本项目多条认证链路）。
- **范围**: `package.json` / `pnpm-lock.yaml`、`lib/auth.ts`、`composables/use-login-flow.ts`、`composables/use-quick-login-flow.ts`、SSO / OAuth 相关测试、升级记录。
- **验收标准**: 三包版本一致；匿名登录 origin 校验、OTP 重发、2FA 过期挑战、会话撤销 cookie、OAuth / SSO 定向回归通过；`lint` / `typecheck` / `test` / `test:visual` / `build` 全绿；升级记录逐条列出命中修复与未命中项。
- **不做什么**: 不升 1.8 beta，不改认证交互，不顺手改 OAuth 回环默认值。
- **依赖**: 无。
- **交付物**: 依赖升级、定向回归、升级记录。
- **风险与缓解**: 跨 minor 行为变化 → 先读 changelog、先跑定向回归；Nuxt 空 body 415 workaround 可能失效 → 升级后逐处复核。

#### M1.1 版本核对、changelog 差异与依赖升级

- **目标**: 落 1.7.29 三包并核对 1.7.21–1.7.29 的命中项。
- **验收标准**: 锁文件同批更新；匿名登录 origin、OTP 重发、2FA 过期挑战、会话撤销 cookie、SSO OIDC / SAML 逐条有结论；基础门禁通过。
- **交付物**: `package.json`、锁文件、核对记录。
- **依赖**: 无。

#### M1.2 认证链路定向回归

- **目标**: 用定向测试覆盖升级可能改变的行为。
- **验收标准**: 匿名登录 / 邮箱 OTP / 手机 OTP / 2FA / 会话撤销 / OAuth / SSO 的既有单测通过；新增或修正的回归用例能区分旧行为。
- **交付物**: 定向测试、回归记录。
- **依赖**: M1.1。

#### M1.3 全量门禁与升级记录

- **目标**: 跑全量门禁并固化升级结论。
- **验收标准**: `lint` / `lint:css` / `typecheck` / `test` / `test:visual` / `build` 全绿；升级记录含版本事实、命中修复、未命中项与回退方式。
- **交付物**: 全量门禁结果、升级记录。
- **依赖**: M1.2。

### M2 视觉漂移可感知体系

- **目标**: 让「低于像素阈值的纯色漂移」在门禁中可见，并固化重采来源。
- **优先级**: P2（阶段 21 已全量重采，基线稳定，是补断言的最佳窗口）。
- **范围**: `tests/visual/baseline/`、`tests/visual/helpers/`、`tests/visual/reference-manifest.json`、`docs/design/governance/2026-11-30-visual-drift.md`、相关脚本。
- **验收标准**: 关键 token / 组件计算样式断言可失败；重采记录包含构建 SHA / 提交号 / 受影响页；视觉预算分级有书面口径与允许清单。
- **不做什么**: 不放宽 `threshold` / `maxDiffPixels`；不为通过断言改主题 token。
- **依赖**: M1（稳定运行时）。
- **交付物**: 断言、重采记录、预算口径。
- **风险与缓解**: 断言过脆 → 只锁语义值；重采记录手工遗漏 → 由脚本输出模板。

#### M2.1 关键 token / 组件计算样式断言

- **目标**: 为 `--admin-surface`、`.language-switcher__trigger`、认证页按钮根节点等补计算样式断言。
- **验收标准**: 断言覆盖亮 / 暗主题；故意改 token 时能失败；不依赖整段 CSS 字符串。
- **交付物**: 断言、失败用例说明。
- **依赖**: 无。

#### M2.2 重采来源与受影响页记录

- **目标**: 全量重采时留下构建 SHA / 提交号 / 受影响页清单。
- **验收标准**: `test:visual:update` 输出或配套脚本生成记录；报告可直接粘贴到升级 / 阶段记录；增量重采不作为验收依据。
- **交付物**: 脚本或模板、示例记录。
- **依赖**: M2.1。

#### M2.3 视觉预算分级与允许清单

- **目标**: 给出 `reader` / `admin` 分档与「区域 + 像素 + 归因 + owner」允许清单。
- **验收标准**: 口径写入设计记录；允许清单有到期 / 复核规则；不与统一阈值冲突。
- **交付物**: 设计记录、允许清单。
- **依赖**: M2.2。

### M3 Admin 页面深度覆盖与覆盖率分母

- **目标**: 补 Admin 页面交互深度测试，修正 `pages` 覆盖率分母口径。
- **优先级**: P2（覆盖率数字当前只统计 5 个导入文件，无法反映真实风险）。
- **范围**: `tests/unit/pages/admin/`、`tests/visual/helpers/admin-matrix.ts`、`vitest.config.ts`（`coverage.include`）、`docs/standards/testing.md`。
- **验收标准**: `/admin/users`、`/admin/oauth/applications` 的表格选择、筛选、对话框流程有测试；`coverage.include` 口径有结论；模块下限不被无故拉低。
- **不做什么**: 不为覆盖率数字给所有 Admin 页写 smoke；不降低既有模块下限。
- **依赖**: M1。
- **交付物**: 测试、覆盖率配置、报告。
- **风险与缓解**: 全局覆盖率下降 → 先补交互再调分母，按模块下限而非全局数字评估。

#### M3.1 Admin 页面交互深度补测

- **目标**: 覆盖 users / applications 的选择、筛选与对话框主流程。
- **验收标准**: 关键交互有断言；测试可稳定重复；不依赖真实网络。
- **交付物**: 单测 / 组件测试。
- **依赖**: 无。

#### M3.2 coverage.include 口径与模块下限

- **目标**: 决定 Admin 页面是否进入覆盖率分母，以及如何设下限。
- **验收标准**: `vitest.config.ts` 变更最小；`coverage:check` 与 `testing.md` 口径一致；有数据支撑。
- **交付物**: 配置、规范条目。
- **依赖**: M3.1。

#### M3.3 覆盖率报告与结论

- **目标**: 复测并记录覆盖率变化与剩余缺口。
- **验收标准**: 报告含变更前后数字；明确哪些 Admin 页仍未覆盖及原因。
- **交付物**: 覆盖率报告。
- **依赖**: M3.2。

### M4 核心页视觉矩阵补位

- **目标**: 补齐核心页在 768 / 1024 的双主题基线，以及无环境依赖的交互态。
- **优先级**: P3（不阻塞交付，但移动 / 平板回归存在盲区）。
- **范围**: `tests/visual/baseline/tablet-landscape-1024.visual.spec.ts`、`tests/visual/baseline/interaction-states-1024.visual.spec.ts`、`tests/visual/helpers/auth-matrix.ts`、视觉基线（新增 9 张）。
- **验收标准**: `/security`、`/change-password` 的 768×1024 与 1024×768 双主题基线可回归；Toast / 表单错误态有覆盖；2FA / captcha 依赖项有结论。
- **不做什么**: 不为无环境依赖的 2FA / captcha 强行造 fixture；不扩大到全部 19 页。
- **依赖**: M2（重采记录）、M3（Admin 覆盖口径）。
- **交付物**: 基线、矩阵条目、缺口清单。
- **风险与缓解**: CI 时长增加 → 按页面分组、只补核心页；基线漂移 → 按 M2 记录归因。

#### M4.1 `/security`、`/change-password` 768 / 1024 双主题

- **目标**: 补两页在两个断点与双主题的基线。
- **验收标准**: 基线采集稳定；溢出断言通过；不出现未归因差异。
- **交付物**: 视觉基线、矩阵登记。
- **依赖**: M2。

#### M4.2 Toast / 表单错误态与 2FA / captcha 缺口结论

- **目标**: 补无环境依赖的交互态；对环境受限项给出保留理由。
- **验收标准**: Toast / 表单错误态有基线或断言；2FA / captcha 明确留在 backlog 的条件。
- **交付物**: 基线 / 断言、缺口清单。
- **依赖**: M4.1。

### M5 阶段收口

- **目标**: 归档阶段正文、更新索引与里程碑、清理完成项。
- **优先级**: P2。
- **范围**: `docs/plan/todo-archive.md`、`docs/plan/archive/`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`、收口记录。
- **验收标准**: 归档块 6 项齐全；索引倒序无重复；`planning:check` / `docs:anchors` / 全量门禁通过。
- **不做什么**: 不回溯改写历史阶段记录。
- **依赖**: M1–M4 全部闭环。
- **交付物**: 归档分片、索引、里程碑、收口记录。

#### M5.1 归档与索引

- **目标**: 阶段正文迁入分片并登记索引。
- **验收标准**: `todo.md` 回到「无进行中阶段」态；`planning:check` 通过。
- **交付物**: 分片、索引、roadmap、backlog 清理。
- **依赖**: M1–M4。
