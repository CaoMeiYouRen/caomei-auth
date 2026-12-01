# 2026-12-01 阶段 23 范围登记：依赖与 CI 供应链治理

> **状态**：2026-12-01 经用户在候选页选择方案 A「依赖与 CI 供应链治理」立项；M1 已作为插队修复先行落地，M2–M6 待确认开工后实施。
> **阶段编号**：**23**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：6 大条目 / 15 小条目（[规划规范](../../standards/planning.md) §4）。

## 1. 目标

- **门禁不再空转**：让 Playwright 渲染环境与 `@playwright/test` 版本由同一事实源约束，错配在 PR 阶段即失败，而不是合入 master 后整份视觉门禁失效。
- **自动合并可控**：把「Dependabot 自动合并 + PR 阶段视觉任务跳过」这条放大链路收口到可解释的分级策略，明确哪些包不得自动合并。
- **在途依赖 PR 有结论**：给 Nuxt 4.7.0 与 Vite 8.4.0 两个已存在的红 PR 一个明确结论（合入 / 修复后合入 / 转 draft 登记原因），不留悬空。
- **供应链可信**：持有写权限的 workflow 不再引用可变 tag；锁文件的 specifier / peer 元数据与上游 manifest 对齐。

## 2. 决策记录（2026-12-01）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D97 | Playwright 错配处置 | 先回退 `@playwright/test` 到 **1.65.0** 恢复门禁；镜像升级与 409 条基线全量重采不在本阶段 | 1.65.1 要求 chromium 1255，CI 镜像 `v1.65.0-noble` 只有 1254；Chromium 158 → 159 的整页漂移需单独评估，不能顺手写成基线 |
| D98 | 工具链版本联动 | 镜像 tag 由 `@playwright/test` 精确版本决定，脚本从 `package.json` 推导，工作流由 `pnpm quality:playwright-image` 机检 | 本地入口已从 `package.json` 推导，CI 硬编码是本次事故的直接原因 |
| D99 | 自动合并分级 | 普通依赖 patch / minor 仍走 Mergify 自动合并；**工具链版本包**（`@playwright/test`、`playwright-core`、`node`、`pnpm`、GitHub Actions）转为手动合并 | 这类包的版本变更需要同步非 package.json 载体（镜像 tag、workflow、基线），自动合并无法验证 |
| D100 | 视觉任务在 PR 阶段的位置 | 评估让 PR 阶段也执行视觉门禁（或至少执行「镜像与版本一致性」检查）；本阶段至少保证一致性检查在 PR 阶段阻断 | 事故中 PR 的 Visual Regression 已执行并**失败**，但 Mergify 只读 `Test`，红灯不参与判定（见 [M2 复盘](./2026-12-01-phase23-m2-dependabot-recap.md) §6） |
| D101 | Nuxt 4.7.0 | 先定位 11 个测试文件的 `Cannot find any path matching /api/...` 根因（`@nuxt/test-utils` / Nitro 路由注册），能一轮修复则合入，否则 PR 转 draft 并登记结论；不跨 major | 44 处 FetchError + 39 处断言失败，属于真实迁移工作量；跨 major（Nuxt 5）不在本阶段 |
| D102 | Vite 8.4.0 | 先 rebase 到最新 master 复测，覆盖率差额按「基线滞后」或「真实覆盖缺口」归因后再决定合入 | 仅 `coverage:check` 差 0.12 点（77.89% vs 78.01%）；决策时点疑为分支落后，M4.1 复测已归因为 JSON 模块语句计数口径变化，见 [M4.1 记录](./2026-12-01-phase23-m4-vite-attribution.md) |
| D103 | 锁文件重建 | 允许删除并重建 `pnpm-lock.yaml`，但只接受 specifier / peer 元数据变化；解析版本漂移必须逐条说明否则回退 | backlog §3.2 登记的历史漂移（`better-call`、`better-auth`、`vite`、`zod`、`postcss`、`file-type`、`mjml`） |
| D104 | Actions 供应链 | 持有写权限的 job 统一钉 commit SHA，保留版本注释；升级由 `github-actions` 生态的 Dependabot PR 承担 | backlog §3.3 登记；可变 tag 被上游改写即可获得 `issues: write` 能力 |
| D105 | 本阶段不做 | 不做 Playwright / Chromium 升级与基线重采、不做 Nuxt 5 / Vite 9、不改发布流程（semantic-release / 多架构 Docker）、不做阶段 24 / 25 的范围 | 保持阶段聚焦；后续阶段顺序见 §10 |

## 3. 现状取证（2026-12-01）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| master 状态 | `5086bc1`；Test 的 Visual Regression 全部失败 | `gh run list --branch master`（run 46527317584） |
| 失败根因 | `browserType.launch: Executable doesn't exist at /ms-playwright/chromium_headless_shell-1255/...` | 上述 run 的 Visual Regression 日志 |
| 版本错配 | `@playwright/test` 1.65.1 要求 chromium **1255**；镜像 `v1.65.0-noble` 含 **1254** | `playwright-core@1.65.1/browsers.json` 对比 `1.65.0` |
| 本地与 CI 分叉 | `scripts/testing/run-visual.mjs` 从 `package.json` 推导镜像；`.github/workflows/test.yml` 硬编码 `v1.65.0-noble` | 源码 |
| 事故链路 | PR #766（`@playwright/test` 1.65.0 → 1.65.1）与 PR #758（vue 补丁）的 Visual Regression 在 PR 阶段均**失败**，但 Mergify 规则只要求 `Test`，红灯不参与判定 → 合并 → master 视觉任务整体失败（run 46527317584）。更正说明与时间线见 [M2 复盘](./2026-12-01-phase23-m2-dependabot-recap.md) | `gh pr checks 766`、`gh pr checks 758`、run 记录 |
| 在途 PR #754 | Nuxt 4.6.4 → 4.7.0；11 个测试文件失败（44 处 `Cannot find any path matching /api/...` + 39 处断言失败） | run 46528991091 |
| 在途 PR #771 | Vite 8.3.8 → 8.4.0；仅 `coverage:check` 失败（statements 77.89% < 78.01%，lines 78.09% < 78.21%） | run 46529290722 |
| 阶段 22 之后的改动 | 8 个安全整改提交（`8addaad`–`0d0a6ba`）与 20 个 Dependabot 自动合并提交均无阶段归属 | `git log` |
| 安全告警 | Dependabot / Code Scanning 无 open 告警 | GitHub API（2026-12-01） |
| 开放 issue | 仅 #114（问题反馈 / 交流群，非开发事项） | `gh issue list` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | Playwright 版本联动与事故收口 | 3 | 回退版本、镜像联动守卫、升级流程口径 |
| M2 | Dependabot 自动合并与分组治理 | 3 | 现状盘点、分级策略落地、失败即停与验证 |
| M3 | Nuxt 4.7.0 升级跟进 | 3 | 根因定位、迁移修复、门禁与 PR 结论 |
| M4 | Vite 8.4.0 与锁文件解析对齐 | 2 | 覆盖率归因与结论、锁文件元数据重建 |
| M5 | GitHub Actions 供应链钉定 | 2 | 写权限 workflow 盘点与钉定、升级维护与机检 |
| M6 | 阶段收口 | 2 | 归档与索引、收口记录与质量门证据 |

## 5. 容量基线

- **commits 16–22 / files 25–40 / 行 300–700**（`pnpm-lock.yaml` 与基线文件不计入行数）。
- 单小条目 ≤10 文件 / 800 行；M4.2 的锁文件重建单独成提交，便于回滚。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5 → M6。

- M1 先恢复门禁并补守卫，避免后续工作在红的基线上推进（M1.1 / M1.2 已作为插队修复完成）。
- M2 的分级策略决定 M3 / M4 两个 PR 的处置方式，必须先落。
- M3 与 M4 互相独立，可并行取证；提交顺序保持 M3 → M4。
- M5 只改 workflow，与 M3 / M4 无依赖，放在依赖收敛之后避免冲突。
- M6 依赖 M1–M5 全部闭环。

## 7. 不做什么

- 不升级 Playwright 到 1.65.1 或更高，不重采 409 条视觉基线。
- 不升级 Nuxt 5 / Vite 9，不做跨 major 迁移。
- 不改 semantic-release、Docker 多架构与发布门禁流程。
- 不把 `dismissed` 的安全告警当成已修复。
- 不做阶段 24「测试与视觉覆盖补位」与阶段 25「安全凭据与会话收敛」的范围。
- 不修改 `AGENTS.md`（§7.3 / §7.3.4 对齐仍待用户单独授权）。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 守卫被「删掉镜像引用」绕过 | 未引用镜像同样判失败（至少一次引用是不变量） |
| Dependabot 继续自动合并工具链包 | 分级策略落到 `dependabot.yml` + Mergify 条件，并用一次真实 PR 验证 |
| Nuxt 4.7 根因定位耗时超预期 | 先按 search-first 查 `@nuxt/test-utils` / Nitro 变更；超一轮仍无结论则 PR 转 draft 登记，不阻塞阶段 |
| 锁文件重建引入解析漂移 | 只接受 specifier / peer 元数据差异；安装 / 构建 / 定向测试冒烟后再提交，异常即回退 |
| Actions 钉 SHA 后升级维护成本上升 | 保留版本注释与升级脚本；由 Dependabot `github-actions` 生态出 PR，CI 校验 SHA 与注释一致 |

## 9. 里程碑与验收

- M1：master 视觉任务恢复；`pnpm quality:playwright-image` 在错配时非零退出且已在 Test 任务中执行。
- M2：分级表写进配置与规范；工具链包的 PR 不再自动合并（或明确审批人）。
- M3 / M4：两个在途 PR 各自有结论与证据，不留下「红色但没人管」的 PR。
- M5：持有写权限的 job 无 `@vN` 形式引用；机检覆盖新增 workflow。
- M6：归档、索引、roadmap、backlog、`.session` 全部同步。

## 10. 后续阶段顺序（未授权）

用户在 2026-12-01 选择「A+B+C 全做，分期推进」。按容量约束（单阶段 ≤8 大条目 / 建议 10–15 小条目）拆为：

1. **阶段 23（本阶段）**：依赖与 CI 供应链治理。
2. **阶段 24（未授权）**：测试与视觉覆盖补位——Admin OAuth 三对话框组件测试、长表单内部滚动区视觉、改绑确认页基线、2FA / captcha 视觉条件、覆盖率摊薄回收。
3. **阶段 25（未授权）**：安全凭据与会话收敛——会话令牌按会话 ID 撤销、微博 `emailVerified` 语义核验、OAuth web http 回环部署开关、注册规则多实例缓存。

阶段 24 / 25 只记录顺序与范围边界，不构成启动授权；进入前需重新评估双轴分数与当时证据。
