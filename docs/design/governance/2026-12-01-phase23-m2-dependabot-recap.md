# 2026-12-01 阶段 23 M2 复盘：Dependabot 自动合并为什么没拦住

> **状态**：M2.1 交付物（事实清单）。证据取自 2026-11-30 的月度依赖批次、2026-12-01 的回退与守卫提交，以及 Mergify / GitHub Actions 的公开记录。
> **结论先行**：视觉门禁在 PR 阶段**确实执行并失败过两次**，但自动合并规则只要求 `Test`，红灯没有参与判定——不是「门禁没跑」，是「门禁结果不算数」。

## 1. 自动合并的实际条件

`.github/mergify.yml`（`c0ba689` 引入，阶段 23 前未再改动）唯一规则：

| 条件 | 取值 | 说明 |
| :--- | :--- | :--- |
| `check-success` | `Test` | **唯一**参与判定的 check |
| `author` | `^(.+?\+)?(dependabot(\|-preview)\|dependfix)\[bot\]$` | 只对两个依赖机器人生效 |
| `label` | `dependencies` | Dependabot 默认打的标签 |
| `actions.merge.method` | `rebase` | 合并为单提交 |

判定输入只有一个 check。视觉回归、CodeQL、`Mergify Merge Queue` 都不参与。

## 2. PR 阶段实际运行了什么

| 工作流 / job | 触发 | PR 阶段执行 | 是否阻断合并 |
| :--- | :--- | :--- | :--- |
| `Test` → `test` | `push` + `pull_request` | 是 | 是（Mergify 唯一条件） |
| `Test` → `visual`（Visual Regression） | 同上，`needs: [test]` | 是（`test` 绿后启动，409 条自基线） | **否**（规则未引用） |
| CodeQL | 仓库默认设置 | 依赖 PR 上 `conclusion: skipping` | 否 |
| `Publish Docker Image` / `Deploy VitePress site to Pages` / `Run TODO to Issue` | `push` 到 `master` | 否 | — |
| `Release` | `schedule` / `release` / `workflow_dispatch` | 否 | — |
| `Weekly Regression` | `schedule` / `workflow_dispatch` | 否 | — |
| `Security Auto Fix` | `workflow_dispatch` | 否 | — |

即：依赖 PR 进入 master 前只有 `Test`（含 `quality:playwright-image`，阶段 23 才补上）与一次「跑了但不算数」的视觉回归。

## 3. 事故证据链（UTC）

| 时间 | 事件 | 证据 |
| :--- | :--- | :--- |
| 11-30 19:15–21:00 | 月度 Dependabot 批次开始合并普通补丁（vue、postcss、twilio、sanitize-html 等） | 当日共 20 个依赖 PR 合并（#753–#774） |
| 11-30 21:11 | #773 `playwright-core` 1.65.0 → 1.65.1 自动合并；该 PR 自身视觉通过（`@playwright/test` 仍是 1.65.0，浏览器修订号未变） | `gh pr checks 773`：Visual Regression pass |
| 11-30 21:54 | #766 `@playwright/test` 1.65.0 → 1.65.1 自动合并，**视觉回归在 PR 上已失败**（chromium 1255 缺失） | `gh pr checks 766`：Visual Regression **fail**（run 46518458350） |
| 11-30 21:54:38 | `master` **首次转红**：`ab7522d`，镜像仍为 `v1.65.0-noble` | run 46521623341 |
| 11-30 22:27 | #758 vue 3.5.45 → 3.5.46 自动合并；Dependabot 的 rebase 把分支带到已红的 `ab7522d` 上，**视觉回归同样失败** | `gh pr checks 758`：Visual Regression **fail**（run 46522473747） |
| 11-30 22:27 | `master` `5086bc1` 再次红：`browserType.launch: Executable doesn't exist at /ms-playwright/chromium_headless_shell-1255/...` | run 46527317584 |
| 12-01 | `d6bf0d2` 回退 `@playwright/test` 到 1.65.0，视觉任务恢复 | `master` 视觉任务转绿 |
| 12-01 | `374caa5` 新增 `pnpm quality:playwright-image` 并在 `Test` 中阻断 | 12 条单测 + 工作流接入 |

首次变红到第二个依赖 PR 合并之间隔了 33 分钟，期间没有任何止损动作——这是 M2.3 的必要性来源。

## 4. 根因分层

1. **门禁条件 fail-open（决定性）**：视觉回归是 409 条像素基线，PR 阶段跑完 5–6 分钟后失败，但 Mergify 只读 `Test`。2026-11-30 当天 20 个依赖 PR 中 2 个视觉失败（#766、#758），都被合并。
2. **版本载体缺守卫**：`@playwright/test` 当时已是精确版本 `1.65.0`（不会因锁文件重生成而漂移），但 Dependabot 把它升到 1.65.1 时，工作流里硬编码的镜像 tag 仍停在 `v1.65.0-noble`。阶段 23 之前没有任何机检能把「包版本」与「镜像 tag」绑在一起，`Test` 只证明代码可跑，不证明渲染环境存在。
3. **`playwright-core` 直接依赖用 `^` 声明**：它与 `@playwright/test` 各写一份版本，锁文件里同时存在 1.65.0 与 1.65.1 两份 core，版本事实源不唯一（哪份被解析取决于引用路径与锁文件重生成）。已在 M1.3 改为精确版本并由守卫机检。
4. **批量节奏**：20 个 PR 在 3 小时内连续 rebase 合并，没有失败即停；21:54 首次红灯之后，仍有依赖被叠加到 master。

## 5. 处置映射

| 缺口 | 处置 | 状态 |
| :--- | :--- | :--- |
| 视觉红灯不参与自动合并判定 | M2.2：规则补 `check-success=Visual Regression`，工具链包与 Actions 排除自动合并 | 已完成，复核见 §8 |
| 升级后 master 变红无止损 | M2.3：失败即停与回滚口径 + 演练 | 本阶段 |
| 包版本 / 镜像 / `playwright-core` 三方分叉 | M1.1 回退、M1.2 守卫、M1.3 三件同版本口径与 `playwright-core` 精确锁 | 已完成 |
| 大版本依赖被自动合并 | M2.2：规则排除 `semver-major`，大版本走阶段条目或人工 | 本阶段 |
| Actions 可变 tag | M5（阶段 23 后段） | 待开工 |

## 6. 对阶段登记的事实修正

[阶段 23 范围登记](./2026-12-01-phase23-registration.md) §3 原记「PR 的 Visual Regression 为 `skipping`，Test 绿 → Mergify 合并」——与 CI 记录不符：视觉回归在 PR 上是 `fail`（#766、#758 各一次），合并被放行是因为规则不读它。本文为准。

## 7. 回滚演练（2026-12-01）

在 `14affb2` 的独立 worktree 上模拟一次「自动合并后的单提交」再回滚，验证 [Git 规范 §7.2](../../standards/git.md#72-自动合并后的失败即停与回滚) 的回滚口径可执行：

| 步骤 | 命令 | 结果 |
| :--- | :--- | :--- |
| 1. 制造等价提交 | `printf '# drill\n' > drill.txt && git add drill.txt && git commit -m "build(deps): 演练用依赖升级提交"` | `b191bf3` |
| 2. 回滚 | `git revert --no-edit b191bf3` | `9dff70d` |
| 3. 校验恢复 | `git diff 14affb2 \| wc -l` | `0` 行——工作树与回滚前完全一致 |
| 4. 校验可逆 | `git revert --no-edit HEAD` | `drill.txt` 恢复存在（revert 的 revert 往返成立） |

结论：rebase 合并产生的单提交用 `git revert` 即可精确回到上一个绿点，不需要 `force push`，也不影响同批其它已合并的 PR（逐个 revert 时互不干扰）。演练在临时 worktree 内完成，未触碰 `master`，演练分支与目录已删除。


## 8. 新规则的首个真实依赖 PR 复核（2026-12-01 18:56 UTC）

规则合入 master 后，Dependabot 月度批次立即生成了工具链分组 PR #775（`dependabot/npm_and_yarn/playwright-toolchain-b89e51483a`，`@playwright/test` + `playwright-core` 1.65.0 → 1.65.1）：

| 检查项 | 结果 | 说明 |
| :--- | :--- | :--- |
| `Test` | **fail（31s）** | `Check Playwright image version` 直接失败：`test.yml 的 Playwright 镜像为 v1.65.0，与 @playwright/test 1.65.1 不一致`——「需要同步的载体缺失」在 PR 阶段即被点名 |
| `Visual Regression` | skipping | `needs: [test]`，Test 未绿不启动（符合预期，且 `check-success` 不接受 skipped） |
| Mergify 规则 | 未匹配 | 无 `Rule: automatic merge …` check；分支名 `playwright-toolchain-*` 命中 `head` 排除，footer 的 `dependency-name` 同时命中第二条排除 |

结论：工具链包不再进入自动合并，且错配在 31 秒内被机检拦截，不再需要等 master 变红才发现。该 PR 保持人工处理（升级需同批改镜像 + 容器内重采 409 条基线，见 backlog「Playwright / Chromium 升级与视觉基线重采」）。
