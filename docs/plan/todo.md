# 项目待办 (Todo List)

本文档只承载已获授权启动的当前阶段的进度表与大 / 小条目；准入、粒度、进度表与归档规则见 [规划规范](../standards/planning.md)。已收口阶段的索引见 [阶段归档索引](./todo-archive.md)（阶段 1–9 的权威记录见 [规划规范](../standards/planning.md) §4，摘要见 [已完成工作归档](../archive/completed-work.md)），未完成候选统一见 [backlog.md](./backlog.md)。

## 当前状态

**进行中：阶段 23「依赖与 CI 供应链治理」。** 2026-12-01 经用户选择立项，范围与决策 D97–D105 见 [阶段 23 范围登记](../design/governance/2026-12-01-phase23-registration.md)。

M1.1 / M1.2 已作为插队修复先行落地（视觉门禁整体失效，阻塞交付）：`d6bf0d2` 回退 `@playwright/test` 到 1.65.0，`374caa5` 增加镜像联动守卫并在 Test 任务中阻断。

**2026-12-01 18:00 推进记录**

- M1.3：升级流程口径写入[视觉基座 §4.2](../design/governance/2026-11-08-visual-baseline-harness.md)（测试规范只留指针），同批把 `playwright-core` 精确锁到 1.65.0 并由 `pnpm quality:playwright-image` 机检三件同版本（单测 18/18）。
- M2.1：复盘见 [M2 记录](../design/governance/2026-12-01-phase23-m2-dependabot-recap.md)——视觉门禁在 PR 阶段**已执行并失败**（#766、#758），Mergify 旧规则只读 `Test` 才放行；首批红点为 21:54:38 的 `ab7522d`。
- M2.2：`.github/mergify.yml` 增加 `check-success=Visual Regression`、`-draft`、排除 `semver-major`、按依赖名与分支名双条件排除工具链包与 Actions；`dependabot.yml` 只按直接依赖关系新增 `playwright-toolchain` 分组。真实 PR 复核已完成：Dependabot 工具链分组 PR #775 在 31 秒内被 `quality:playwright-image` 拦截，且未匹配自动合并规则（复盘 §8）。
- M2.3：失败即停与回滚口径写入 [Git 规范 §7.2](../standards/git.md)，并完成一次 revert 演练（零差异 + 可逆，记录见复盘 §7）。
- M3 阻断说明：M3.2 已将 9 个 spec 的 `$fetch` mock 对齐到 `#build/fetch`（PR #754 `c9467de`，失败文件 13→3），余下 3 个文件属 `NuxtLink` stub 匹配口径，PR 转 draft 并登记 backlog。
- M3.1：根因已定位并复现（[记录](../design/governance/2026-12-01-phase23-m3-nuxt47-rootcause.md)）：4.7 的 `$fetch` 全局按需安装让 spec 的 `#build/fetch.mjs` mock 失效，改为 `#build/fetch` 后 12/12 通过；此前怀疑的「`mockNuxtImport` 失效」已证否，另一种差异是 `NuxtLink` stub 匹配。
- M5：8 个授予写权限的 workflow（docker / docker-build / docker-publish / docs / release / security-auto-fix / todo / regression-weekly）51 处远程 `uses:` 全部钉 40 位 SHA 并保留版本注释；新增 `pnpm quality:actions-pinning`（文件粒度 fail closed：未声明 `permissions:`、`write-all`、块 / 行内写法、行注释均纳入判定）与 19 条单测，接入 Test 任务；显式只读的 test.yml 保持 tag。
- M4.2（替代方案）：全量重建因 `patchedDependencies` 与 `^4.1.0` 冲突失败且会带来 5,854 行传递依赖漂移，改为「test-utils 精确锁 4.1.0 + 显式说明 3 处解析收敛」，`--frozen-lockfile` / build / test 复验通过。
- M4.1：覆盖率差额归因完成（[记录](../design/governance/2026-12-01-phase23-m4-vite-attribution.md)）：−155 条语句全部来自 `*.json`，非 JSON 覆盖无丢失；PR #771 为条件合入，口径改动落地前保持阻塞。

---

## 阶段 23：依赖与 CI 供应链治理（2026-12-01 登记）

_目标：把「Dependabot 自动合并 → master 门禁失效」这条链路的根因与同类风险一次收口——渲染环境与包版本联动、自动合并分级与失败即停、两个在途依赖 PR 的迁移结论、Actions 供应链钉定、锁文件元数据对齐。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 Playwright 版本联动与事故收口 | 3/3 | 已闭环 | `d6bf0d2`、`374caa5`、`0acefe2`、`003bc8d` | R1 Pass（M1.1–M1.2）／R2 Pass（M1.3） | 3 → 4 commits |
| M2 Dependabot 自动合并与分组治理 | 3/3 | 已闭环 | `9d4637e`、`2eecaea` | R2 Pass（含 M2 复盘、规则与回滚口径） | 3–4 → 4 commits |
| M3 Nuxt 4.7.0 升级跟进 | 2/3 | 已阻塞 | `682c253`、PR #754 `c9467de` | 待复审 | 3–4 → 1 文档 |
| M4 Vite 8.4.0 与锁文件解析对齐 | 2/2 | 进行中 | `682c253`、M4.2 见本节 | R1 Reject → R2 待执行（M4.2 为替代方案） | 2–3 → 1 文档 |
| M5 GitHub Actions 供应链钉定 | 2/2 | 进行中 | 见本节 | R1 Reject → R2 待执行（守卫 fail-open 已修） | 2 → 1 commit |
| M6 阶段收口 | 0/2 | 未开始 | — | — | 2 → ? |

- **执行顺序**: M1 → M2 → M3 → M4 → M5 → M6。
- **不做范围**: Playwright / Chromium 升级与 409 条基线重采、Nuxt 5 / Vite 9 跨 major、semantic-release / 多架构 Docker 流程改造、阶段 24 / 25 范围、`AGENTS.md` 修改（仍待授权）。

### M1 Playwright 版本联动与事故收口

- **目标**: 渲染环境与包版本由同一事实源驱动，错配在 PR 阶段即失败；升级 Playwright 时镜像与基线同步的口径落进规范。
- **优先级**: P1（视觉门禁整体失效，阻塞交付）。
- **范围**: `package.json` / `pnpm-lock.yaml`、`scripts/quality/check-playwright-image.mjs`、`.github/workflows/test.yml`、`docs/standards/testing.md` 与视觉基建文档。
- **验收标准**: master 视觉任务恢复；镜像与 `@playwright/test` 版本错配时 `pnpm quality:playwright-image` 非零退出且已在 Test 任务执行；升级流程写明「同批更新镜像 + 容器内重采基线」。
- **不做什么**: 不升镜像、不重采基线、不改视觉阈值。
- **依赖**: 无。
- **交付物**: 版本回退、守卫脚本与单测、工作流接入、流程文档。
- **风险与缓解**: 守卫被「删掉镜像引用」绕过 → 未引用同样判失败；文档与配置分叉 → 口径只写一处，其余引用。

#### M1.1 回退 `@playwright/test` 并恢复 master 门禁

- **目标**: 让视觉任务重新可以启动浏览器，恢复像素门禁的实际执行。
- **验收标准**: `@playwright/test` 与锁文件回到 1.65.0；`pnpm i --frozen-lockfile` 通过；master 视觉任务不再因 `browserType.launch` 失败。
- **交付物**: `package.json`、`pnpm-lock.yaml`。
- **依赖**: 无。

#### M1.2 镜像与包版本联动守卫

- **目标**: 让「镜像 tag ≠ `@playwright/test` 版本」在 PR 阶段非零退出，而不是合入后由 master 发现。
- **验收标准**: 守卫脚本校验精确版本、工作流镜像一致、脚本不硬编码版本、至少一次镜像引用；单测覆盖四个分支；Test 任务在安装依赖后执行。
- **交付物**: `scripts/quality/check-playwright-image.mjs`、单测、`package.json` 脚本、`.github/workflows/test.yml`。
- **依赖**: M1.1。

#### M1.3 Playwright 升级流程口径

- **目标**: 把「升级 Playwright 必须同批更新镜像并重采基线」写成可执行流程，避免下次靠事故发现。
- **验收标准**: [测试规范](../standards/testing.md) 与视觉基建文档各一处口径，不重复抄写；写明镜像来源、重采范围、漂移归因与回滚方式。
- **交付物**: 规范与设计文档更新。
- **依赖**: M1.2。

### M2 Dependabot 自动合并与分组治理

- **目标**: 让自动合并只发生在「不需要同步非 package.json 载体」的依赖上，并给出失败即停与回滚口径。
- **优先级**: P1（本次事故的放大链路）。
- **范围**: `.github/dependabot.yml`、Mergify 配置（如存在）、CI 触发条件、`docs/standards/git.md` 或 DevOps 规范。
- **验收标准**: 工具链版本包不再自动合并且有明确审批人；分级表可复核；PR 阶段能发现「需要同步的载体」缺失。
- **不做什么**: 不重写 Dependabot 分组算法、不引入第三方依赖机器人。
- **依赖**: M1。
- **交付物**: 配置改动、分级表、验证记录。
- **风险与缓解**: 分得过细导致 PR 堆积 → 只把「需要跨载体同步」的包改为手动，其余维持自动。

#### M2.1 现状盘点与事故链路复盘

- **目标**: 把「哪些包自动合并、PR 阶段哪些任务执行了却不参与判定、为什么这次没拦住」写成事实清单。
- **验收标准**: 列出自动合并条件、被跳过的工作流与触发条件、本次事故的每一步证据链。
- **交付物**: 复盘记录（并入阶段登记或独立文档）。
- **依赖**: M1。

#### M2.2 自动合并分级策略落地

- **目标**: 工具链版本包改为手动合并，其余依赖保持自动；CI 在 PR 阶段能发现载体缺失。
- **验收标准**: `dependabot.yml` 与合并条件同批更新；分级表写明「需要同步的载体」；一次真实 PR 验证失败即停。
- **交付物**: 配置改动、分级表。
- **依赖**: M2.1。

#### M2.3 失败即停与回滚口径

- **目标**: 自动合并后 master 变红时的止损与回滚路径固定下来。
- **验收标准**: 规范写明「谁在多久内回滚、回滚到什么状态、如何验证恢复」；演练一次恢复流程。
- **交付物**: 规范更新、演练记录。
- **依赖**: M2.2。

### M3 Nuxt 4.7.0 升级跟进

- **目标**: 对在途 PR #754 给出「修复合入 / 转 draft 登记」的明确结论，并留下根因证据。
- **优先级**: P2（依赖在途红灯，不阻塞当前功能）。
- **范围**: `pnpm-lock.yaml`、`@nuxt/test-utils` 相关测试配置、受影响的 11 个测试文件、PR 状态。
- **验收标准**: 根因有官方文档或上游 issue 支撑；修复后全量门禁通过；无法一轮修复时 PR 转 draft 并在 backlog 登记结论与触发条件。
- **不做什么**: 不跨 Nuxt 5；不为过测试而削弱断言；不改测试环境到「不加载路由」的降级模式。
- **依赖**: M2（决定该 PR 的合并方式）。
- **交付物**: 根因记录、迁移修复或 PR 状态变更。
- **风险与缓解**: 根因在 `@nuxt/test-utils` 侧 → 升 test-utils 或按其 release note 调整；测试环境路由注册变化 → 用最小复现确认，不整批改断言。

#### M3.1 失败根因定位

- **目标**: 解释为什么 11 个测试文件的 `$fetch` 请求返回 `Cannot find any path matching /api/...`。
- **验收标准**: 定位到 Nuxt / `@nuxt/test-utils` / Nitro 的具体变更；给出最小复现。
- **交付物**: 根因记录（含来源链接）。
- **依赖**: 无（可与 M2 并行取证）。

#### M3.2 迁移修复

- **目标**: 让 4.7.0 下全量测试恢复通过。
- **验收标准**: 定向测试通过；全量 `test` / `typecheck` / `build` 通过；不删除既有断言。
- **交付物**: 代码与配置改动。
- **依赖**: M3.1。

#### M3.3 门禁与 PR 结论

- **目标**: 给出 PR #754 的最终处置并留痕。
- **验收标准**: 合入或转 draft 二选一并有理由；结论写入阶段记录与 backlog（若延期）。
- **交付物**: 门禁结果、结论记录。
- **依赖**: M3.2。

### M4 Vite 8.4.0 与锁文件解析对齐

- **目标**: 给在途 PR #771 一个结论，并把锁文件的 specifier / peer 元数据与上游 manifest 对齐。
- **优先级**: P2。
- **范围**: `pnpm-lock.yaml`、`package.json`、`scripts/quality/coverage-baseline.json`（如需）。
- **验收标准**: 覆盖率差额有归因（基线滞后 or 真实缺口）；锁文件重建只带来 specifier / peer 元数据变化；安装 / 构建 / 测试冒烟通过。
- **不做什么**: 不为了过门禁下调覆盖率基线；不顺手升级其它依赖。
- **依赖**: M2。
- **交付物**: 结论记录、锁文件重建、冒烟记录。
- **风险与缓解**: 重建引入解析漂移 → 逐条比对 `package.json` specifier 与 `node_modules` 实际值，异常即回退。

#### M4.1 Vite 8.4.0 复测与覆盖率归因

- **目标**: 判断 PR #771 的覆盖率差额是分支滞后还是真实缺口。
- **验收标准**: rebase 到最新 master 后复测；差额逐项归因；给出合入或关闭的结论。
- **交付物**: 复测记录、PR 结论。
- **依赖**: 无（可与 M3 并行取证）。

#### M4.2 锁文件 specifier / peer 元数据重建

- **目标**: 让锁文件记录的 specifier 与 peer 元数据与上游 manifest 一致，消除历史漂移。
- **验收标准**: 重建后差异仅限 specifier / peer 元数据（`better-auth`、`better-call`、`vite`、`zod`、`postcss`、`file-type`、`mjml`）；`--frozen-lockfile` 通过；安装时长与包体无异常。
- **交付物**: `pnpm-lock.yaml`、比对记录。
- **依赖**: M4.1（避免与依赖 PR 的锁文件改动冲突）。

### M5 GitHub Actions 供应链钉定

- **目标**: 持有写权限的 job 不再引用可变 tag，升级仍可持续。
- **优先级**: P2（供应链风险，暂无已知利用）。
- **范围**: `.github/workflows/*.yml`、新增机检脚本、运维文档。
- **验收标准**: 写权限 job 全部钉 commit SHA 并保留版本注释；机检覆盖新增 workflow；Dependabot `github-actions` 生态仍能出升级 PR。
- **不做什么**: 不给只读 job 增加维护成本（可保留 tag，按机检白名单说明）。
- **依赖**: 无。
- **交付物**: workflow 改动、机检脚本、文档。
- **风险与缓解**: SHA 升级人工成本高 → 依赖 Dependabot 出 PR + 机检保证注释与 SHA 对应。

#### M5.1 写权限 workflow 盘点与钉定

- **目标**: 找出所有持有 `issues: write` / `contents: write` 等权限的 job 并钉 SHA。
- **验收标准**: 盘点清单完整；钉定后 workflow 正常运行；保留真实版本号注释。
- **交付物**: workflow 改动、盘点记录。
- **依赖**: 无。

#### M5.2 升级维护方案与机检

- **目标**: 让 SHA 钉定可持续，而不是一次性人工改造。
- **验收标准**: 机检对「写权限 job 使用可变 tag」失败；文档写明升级路径与例外登记方式。
- **交付物**: 机检脚本、`package.json` 脚本、CI 接入、文档。
- **依赖**: M5.1。

### M6 阶段收口

- **目标**: 按规划规范归档并把阶段态同步到全部载体。
- **优先级**: P1（收口门禁）。
- **范围**: `docs/plan/`、`docs/design/governance/`、`.session/`。
- **验收标准**: 阶段正文迁入归档分片、索引倒序无重复、roadmap 与 backlog 清理、`.session` 同步、全量门禁通过。
- **不做什么**: 不改写 `completed-work.md` 正文；不保留完成项摘要。
- **依赖**: M1–M5。
- **交付物**: 归档分片、索引行、收口记录。
- **风险与缓解**: 归档遗漏 → 收口提交前跑 `pnpm planning:check` 与 `docs:anchors`。

#### M6.1 归档、索引与规划载体清理

- **目标**: 阶段正文与里程碑迁入归档并清理 todo / backlog。
- **验收标准**: `pnpm planning:check` 通过；索引覆盖全部分片且倒序。
- **交付物**: 归档分片、索引行、roadmap 指针。
- **依赖**: M1–M5 全部闭环。

#### M6.2 收口记录与质量门证据

- **目标**: 固化质量门与 Review Gate 结论。
- **验收标准**: 收口记录包含门禁结果、审计轮次、未覆盖边界；全量门禁通过。
- **交付物**: 收口记录、门禁证据。
- **依赖**: M6.1。
