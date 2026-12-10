# 2026-11-30 阶段 22 收口记录：依赖升级与可视化质量治理

> **状态**：已收口（2026-11-30）。
> **范围来源**：[阶段 22 范围登记](./2026-11-30-phase22-registration.md)（D89–D96）。
> **阶段正文**：[todo-archive-phases-22](../../plan/archive/todo-archive-phases-22.md)；**里程碑**：[roadmap-phases-22](../../plan/archive/roadmap-phases-22.md)。

## 1. 范围与决策

阶段 22 收口四件事：① 把 `better-auth` 三包同批升到 1.7.29 并回归认证链路；② 让「阈值内的纯色漂移」在门禁里可见，并把全量重采的来源固化成记录；③ 补 Admin 页面交互深度、修正 `pages` 覆盖率分母口径；④ 补齐 `/security`、`/change-password` 的 768 / 1024 双主题与无环境依赖的交互态基线。

关键决策 D89–D96 见 [范围登记](./2026-11-30-phase22-registration.md#2-决策记录2026-11-30)。本阶段无偏离项；D96 的不做范围（1.8 beta、Admin 卡片化、10 语翻译、OAuth 回环、`AGENTS.md` 修改）全部保持。

## 2. 交付

| 大条目 | 实际交付 | 提交 |
| :--- | :--- | :--- |
| M1 better-auth 1.7.29 升级与认证回归 | 三包 1.7.20 → 1.7.29（`better-auth` 保持 `~` 范围）；`pnpm-workspace.yaml` override 由 `^1.7.14` 收敛 `~1.7.29`；sso 契约测试扩展为逐子路径校验；升级记录给出 D90 六条链路的命中判定与 Action required 逐条复核；新增 4 条行为回归（匿名 origin / OTP 重发 / 2FA 过期挑战 / 撤销会话 cookie）+ 1 条生产配置静态守卫；探针脚本入库 | `61fd1ca`、`5e52234`、`4f69a99` |
| M2 视觉漂移可感知体系 | token 契约 6 条（token 原始值 + 组件解析色 + 关键几何，逐通道精确比较；实测 `#1e1e1d` 漂移会红）；重采记录脚本（全量 / 增量由实际命令判定、记录执行命令、`-z --no-renames` 解析）；reader / admin 两档预算与允许清单 | `d4904ac`、`1273ee3`、`7279b12`、`b57e47d` |
| M3 Admin 覆盖与分母口径 | 抽出 `mergePageSelection` / `toPageState` / `toSortState` 并覆盖跨页合并等边界；两页挂载测试 + 应用管理对话框流程；覆盖率门禁新增「关键页面必须进入并被执行」+ 覆盖数非回归 + 阶段 6 硬下限；报告与基线按「百分比 + 绝对数」双口径更新 | `694c58d`、`85566a7`、`4a82a14`、`17ccbc9`、`fb6f965` |
| M4 核心页视觉矩阵补位 | `/security`、`/change-password` 768×1024 双主题 4 张 + 1024×768 三张；登录错误态与 Admin 复制 Toast 各 1 张；2FA / captcha 覆盖条件写入 backlog | `60c5641`、`0155e76`、`073bab5` |
| M5 阶段收口 | 阶段正文归档、索引、里程碑、backlog 清理、收口记录 | 收口提交 |

## 3. 质量门

| 检查 | 结果 |
| :--- | :--- |
| `pnpm lint` | 0 error（27 条既有 warning） |
| `pnpm lint:css` | 通过 |
| `pnpm lint:md:check` | 通过（全仓） |
| `pnpm typecheck` | 通过 |
| `pnpm test` | 234 文件 / 1738 用例通过 |
| `pnpm test:coverage` | Statements 78.08% / Branches 64.74% / Functions 68.66% / Lines 78.29%；covered 7321 / 4076 / 1321 / 7103 |
| `pnpm coverage:check` | 通过（`pages` 70.13% / `plugins` 92.05%；关键页面分母 2/2） |
| `pnpm test:visual` | 409 用例通过（容器渲染） |
| `pnpm build` | 通过（Nitro 产物生成） |
| `pnpm migration:check-budget` | 通过（入口 CSS +1.51%，上限 10%） |
| `pnpm lint:duplicate` | 通过（3.89% / 3.35%） |
| `pnpm i18n:check` | 通过（46 条 i18n 单测） |
| `pnpm ai:check` / `migration:check-imports` | 通过 |
| `pnpm docs:anchors` | 通过 |
| `pnpm planning:check` | 通过 |

## 4. 独立复审（Review Gate）

按大条目分轮执行，均由独立子会话只读审查：

| 大条目 | 轮次与结论 | 处理 |
| :--- | :--- | :--- |
| M1 | R1 Reject（治理文档省略号触发 lint-md）→ R2 Reject（M1 行预写完成态使 `planning:check` 失败）→ R3 Pass | 修 lint-md；M1 行改「进行中」再在收口提交落闭环；补静态守卫、探针入库、修正归因与示例值 |
| M2 | R1 Reject（`full: true` 硬编码使增量被标成全量）→ R2 Pass | 由实际命令推导全量 / 增量、`dirty` 拆源、`-z` 解析、用例数与示例纠正 |
| M3 | R1 Reject（对话框用例跨实例断言恒真；覆盖率归因算术不成立）→ R2 Pass | 单实例化并做反向验证；报告改留一法归因；覆盖数守卫改 fail-closed；补 Windows 双向归一化 |
| M4 | R1 Pass（2 warning / 9 suggest） | Toast 改 `clock.install` 冻结定时器、补就绪与溢出断言、注释与范围口径收敛 |

## 5. 偏差与容量

| 大条目 | 计划 | 实际 | 说明 |
| :--- | :--- | :--- | :--- |
| M1 | 4–6 commits | 3 | 升级、定向回归、记录收口各一 |
| M2 | 3–4 commits | 4 | 多一条复审修复（重采记录口径） |
| M3 | 3–4 commits | 5 | 多两条复审修复（假绿用例与归因 / 守卫） |
| M4 | 2–3 commits | 3 | 多一条复审修复（Toast 定时器与口径） |
| M5 | 1 | 1 | — |

文件与行数：均未超「单小条目 ≤10 文件 / 800 行」；视觉基线二进制不计行数。

## 6. 未覆盖边界

- `AGENTS.md` §7.3 / §7.3.4 与 `docs/standards/git.md` 的对齐未落地，仍待用户单独授权。
- better-auth 1.8 beta、Admin 数据表卡片化、10 语真实翻译与母语审校、OAuth web 回环按 D96 不做。
- 覆盖率分母仍缺 `pages/admin/logs.vue`、`pages/admin/registration.vue`、`pages/admin/sso/providers.vue`、`pages/oauth/clients.vue`；Admin OAuth 三个对话框覆盖率 1.1%–25.8%，已登记 backlog。
- 视觉层：2FA 弹窗、captcha 启用态、提交中 / 成功 Toast 需要预置 TOTP 账号、可跳过 captcha 的 provider 与可控延迟，按 backlog 条件保留。
- better-auth 的 Redis 二级存储多实例行为（#12806）未做多实例实测，仅有单测覆盖撤销主路径。
- 锁文件 `packages:` 段 `peerDependencies` 元数据仍与上游 manifest 不一致（不影响解析），已登记 backlog。
- `pnpm docs:build` 本阶段未单独执行；文档站构建不涉及本阶段改动面，按需在发布前复核。

## 7. 下一步

- 未开启新阶段；下一阶段需用户从 backlog 候选（`braces` 上游、i18n 10 语、Admin 卡片化、OAuth 回环、DataTable / FormItem 上游能力）中选择后再登记。
- 下一次定时巡检继续按「阶段待办推进」口径执行；当前无进行中阶段，改为 CI / 安全告警巡检。
