# 2026-11-29 阶段 20 收口记录：站内路径收敛、i18n 结构占位与 OAuth 回环文档

> 范围与决策见 [阶段 20 范围登记](./2026-11-29-phase20-registration.md)；阶段正文见 [todo-archive-phases-20](../../plan/archive/todo-archive-phases-20.md)，里程碑见 [roadmap-phases-20](../../plan/archive/roadmap-phases-20.md)。

## 1. 交付清单

| 大条目 | 交付 | 提交 |
| :--- | :--- | :--- |
| M1 站内路径门禁与迁移（①） | `check-locale-paths.mjs`（初版六类写法，RG-B1 返工后扩为八类，阶段 21 M2 再扩为九类；排除 `/api`/静态/外部/锚点、文件→数量基线、`--update`）+ 初始基线（19 文件 / 45 处）；`pnpm locale-paths:check` 接入 `test.yml` + 5 例单测；页面（9 文件 15 处）、后台与日志面板（2 文件 9 处）、composable（8 文件 21 处）三批迁移，基线归零；i18n 规范 §12 | `89a8a9e`、`7125f05`、`4815d24`、`630f614`、`c05c8e2`、`fa63fe7`、`fd1e781` |
| M2 i18n 结构与占位（②） | 5 语 × 18 模块 = 90 个占位文件（`TODO:` + en-US 文案，键与 zh-CN 同构）；生成器 `scaffold-placeholder-locales.mjs`；逐值占位 + 键同构 + Registry 未启用断言；i18n 规范 §13 | `5c6bd4c`、`e87b5c3`、`4551b2f` |
| M3 OAuth 回环文档补强（④） | `docs/deployment/local-https.md`（Caddy / 自签证书两方案、需同步的三处配置、排查）；部署索引与侧边栏入口；安全规范补 `allowInsecureRedirectUri` 默认关闭口径；API 文档交叉引用 | `6b6f67a` |
| M4 阶段收口 | 归档分片、索引、roadmap、收口记录 | 收口提交 |

## 2. 终态指标

- 字面站内路径：**按初版口径 45 处 → 0 处**；独立复审发现门禁漏报（RG-B1）后扩展口径，
  共检出 **61 处**（45 + 审查报告列出的 15 处 + 增强后新检出 1 处）并全部迁移，基线保持 0；`locale-paths:check` 现在扫描 162 个文件。
- 未启用语言：**0 → 90 个占位模块**（5 语 × 18 模块），键与默认语言 100% 同构，全部值带 `TODO:` 前缀，Registry 仍 `enabled=false`。
- 测试：**1660** 用例通过（226 文件；相对阶段 19 的 1636 增加 24：路径门禁 8、占位骨架 16）。
- 覆盖率：Statements 79.30%（+0.23）/ Branch 66.31%（+0.05）/ Functions 72.79%（+0.01）/ Lines 79.51%（+0.24）；`coverage:check` 通过。
- i18n：`i18n:check` 全链路通过（含 45 例 i18n 门禁：缺键、同构、台账、回退、硬编码、lint）。
- 重复代码 3.94%（阈值 5%）与文件规模通过；`build`（2m21）与 `docs:build`（21s）、`docs:anchors`（178 文件）通过；视觉 389 用例通过。
- 提交：13 个条目提交 + 4 个治理/回填/返工提交（截至 `9075668`，本范围共 17 个提交 / 153 文件）。

## 3. Review Gate 轮次

- M1.1 / M1.2 R1 Pass：门禁先落基线再拦新增，脚本的六类写法（返工后八类）与排除项各有单测；`--update` 在每批结束时收紧。
- M1.3 / M1.4 / M1.5 R1 Pass：三批迁移后基线 45→30→21→0；组件单测暴露一处旧断言（期望无前缀），修正为 `/en-US` 前缀；7 个 composable spec 用 `mockNuxtImport('useLocalePath')` 提供身份实现。
- M2.1 / M2.2 / M2.3 R1 Pass：占位生成以 zh-CN 为键模板、en-US 为值来源；单测逐值校验 `TODO:` 前缀并断言 Registry 未启用；既有「未启用目录未创建」的仓态断言更新为「目录已建立且结构同构、无差异报告」。
- M3.1 / M3.2 R1 Pass：文档明确「仅本地开发」，两套方案都可复制；安全规范与 API 文档口径一致。
- M4.1 R1 Pass：归档块 6 项字段齐全，进度表与审计列一致。

## 4. 偏差

- 计划 8–12 commits / 120–135 文件；实际 17 个提交 / 153 个文件（90 个语言包 + 63 个代码、测试与文档）。
- ① 的实现在撤销前已完成（原分支 `wip/phase20-locale-paths`），本次按提交重放并剔除旧规划文档（旧归档描述的范围只有 ①，与新范围不符），因此 M1 出现 7 个提交（含 register 页漏改修复与 i18n 规范）。
- M2 的骨架生成器以文件名枚举模块（脚本是纯 Node 运行，不能 import 带 `@` 别名的 TS 常量），与 `LOCALE_MESSAGE_MODULES` 保持同源（同一目录）。
- `i18n:check-sync` 无需 `--allow-incomplete`：占位文件一次性完整同构，不涉及分批补数据。
- 占位文件使 jscpd 把跨语言同构的键结构算成 8.23% 克隆，超出 5% 阈值；判定为「数据文件的设计性重复」而非代码重复，在 `.jscpd.json` 排除 `i18n/locales/**`（`df35476`，不计入条目容量）。文案层面的重复仍由 `i18n:audit:duplicates` 覆盖默认语言内部。

## 5. 已知残留

- `navigateToWithDelay`（`use-login-flow`）等项目封装器不在扫描口径内，仍直接接收字面路径；规范与收口记录均已留痕，另立候选（阶段 21 M2 已纳入字面调用扫描，2FA 回跳补 `localePath`）。
- 占位值来自 en-US，文本层无法区分「英文回退」与「未翻译占位」；运行期以 Registry `enabled` 判定，不以文本判定。
- `allowInsecureRedirectUri` 保持关闭；是否在开发环境启用仍需维护者单独评估（D77）。
- 未做浏览器级语言前缀端到端验证（由 `localePath` 单测与组件 href 断言覆盖）。

## 6. 独立复审与返工（RG-B1）

- **首轮独立复审**（子 agent 新会话、`code-reviewer`、audit-depth=deep）：**Reject / blocker 1 条**，报告见 `artifacts/review-gate/2026-11-29-phase20-1to16-deep.md`（本地，gitignored）。
- **RG-B1**：门禁按 `navigateTo` 字面匹配，别名（`navigateHandler`）、第三方回调字段（`callbackURL` / `errorCallbackURL`）与根级 `error.vue` 全部漏报，仓库内实际还有 15 处（增强后新检出 1 处，共 16 处）。
- **返工**（`9075668`）：门禁新增 `jump-alias` / `jump-field` 两种模式并纳入 `error.vue`；扫描根缺失与文件数低于 100 时按未通过处理；16 处全部迁移为 `localePath()`；补「别名 / 回调字段被检出」「图片类字段不误报」单测；同步处理 W2–W8（`security.md` 句子归位、`local-https` 变量与主机名、生成器按 Registry 跳过已启用语言 + `--force`、补 `i18n:scaffold-placeholders` 脚本、新门禁接入 release / weekly、单测改为断言最终 URL）。
- **复审基线**：第 2 轮只复查 RG-B1 修复 diff（`9075668`）、`locale-paths-baseline.json`、脚本新增模式与其单测、本记录 §2 的数字口径。
- 首轮复审报告中**未发现**迁移等价性回归，也未发现占位语言被启用或键不同构。
