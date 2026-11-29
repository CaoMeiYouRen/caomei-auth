# 2026-11-29 阶段 20 收口记录：站内路径收敛、i18n 结构占位与 OAuth 回环文档

> 范围与决策见 [阶段 20 范围登记](./2026-11-29-phase20-registration.md)；阶段正文见 [todo-archive-phases-20](../../plan/archive/todo-archive-phases-20.md)，里程碑见 [roadmap-phases-20](../../plan/archive/roadmap-phases-20.md)。

## 1. 交付清单

| 大条目 | 交付 | 提交 |
| :--- | :--- | :--- |
| M1 站内路径门禁与迁移（①） | `check-locale-paths.mjs`（六类写法、排除 `/api`/静态/外部/锚点、文件→数量基线、`--update`）+ 初始基线（19 文件 / 45 处）；`pnpm locale-paths:check` 接入 `test.yml` + 5 例单测；页面（9 文件 15 处）、后台与日志面板（2 文件 9 处）、composable（8 文件 21 处）三批迁移，基线归零；i18n 规范 §12 | `89a8a9e`、`7125f05`、`4815d24`、`630f614`、`c05c8e2`、`fa63fe7`、`fd1e781` |
| M2 i18n 结构与占位（②） | 5 语 × 18 模块 = 90 个占位文件（`TODO:` + en-US 文案，键与 zh-CN 同构）；生成器 `scaffold-placeholder-locales.mjs`；逐值占位 + 键同构 + Registry 未启用断言；i18n 规范 §13 | `5c6bd4c`、`e87b5c3`、`4551b2f` |
| M3 OAuth 回环文档补强（④） | `docs/deployment/local-https.md`（Caddy / 自签证书两方案、需同步的三处配置、排查）；部署索引与侧边栏入口；安全规范补 `allowInsecureRedirectUri` 默认关闭口径；API 文档交叉引用 | `6b6f67a` |
| M4 阶段收口 | 归档分片、索引、roadmap、收口记录 | 收口提交 |

## 2. 终态指标

- 字面站内路径：**45 处 → 0 处**，门禁基线清空。
- 未启用语言：**0 → 90 个占位模块**（5 语 × 18 模块），键与默认语言 100% 同构，全部值带 `TODO:` 前缀，Registry 仍 `enabled=false`。
- 测试：**1657** 用例通过（226 文件；+16：路径门禁 5、占位骨架 4、i18n 仓态断言调整等）。
- 覆盖率：Statements 79.29%（+0.22）/ Branch 66.29%（+0.03）/ Functions 72.78%（0.00）/ Lines 79.5%（+0.23）；`coverage:check` 通过。
- i18n：`i18n:check` 全链路通过（含 45 例 i18n 门禁：缺键、同构、台账、回退、硬编码、lint）。
- 重复代码与文件规模通过；`build`（2m37）与 `docs:build`（30s）、`docs:anchors`（175 文件）通过；视觉 389 用例通过。
- 提交：12 个条目提交 + 1 个收口提交（M2.2 的类型断言修复单独成提交）。

## 3. Review Gate 轮次

- M1.1 / M1.2 R1 Pass：门禁先落基线再拦新增，脚本的六类写法与排除项各有单测；`--update` 在每批结束时收紧。
- M1.3 / M1.4 / M1.5 R1 Pass：三批迁移后基线 45→30→21→0；组件单测暴露一处旧断言（期望无前缀），修正为 `/en-US` 前缀；7 个 composable spec 用 `mockNuxtImport('useLocalePath')` 提供身份实现。
- M2.1 / M2.2 / M2.3 R1 Pass：占位生成以 zh-CN 为键模板、en-US 为值来源；单测逐值校验 `TODO:` 前缀并断言 Registry 未启用；既有「未启用目录未创建」的仓态断言更新为「目录已建立且结构同构、无差异报告」。
- M3.1 / M3.2 R1 Pass：文档明确「仅本地开发」，两套方案都可复制；安全规范与 API 文档口径一致。
- M4.1 R1 Pass：归档块 6 项字段齐全，进度表与审计列一致。

## 4. 偏差

- 计划 8–12 commits / 120–135 文件；实际 11 个条目提交 + 1 个收口提交 / 约 115 个文件（90 个语言包 + 25 个代码与文档）。
- ① 的实现在撤销前已完成（原分支 `wip/phase20-locale-paths`），本次按提交重放并剔除旧规划文档（旧归档描述的范围只有 ①，与新范围不符），因此 M1 出现 7 个提交（含 register 页漏改修复与 i18n 规范）。
- M2 的骨架生成器以文件名枚举模块（脚本是纯 Node 运行，不能 import 带 `@` 别名的 TS 常量），与 `LOCALE_MESSAGE_MODULES` 保持同源（同一目录）。
- `i18n:check-sync` 无需 `--allow-incomplete`：占位文件一次性完整同构，不涉及分批补数据。
- 占位文件使 jscpd 把跨语言同构的键结构算成 8.23% 克隆，超出 5% 阈值；判定为「数据文件的设计性重复」而非代码重复，在 `.jscpd.json` 排除 `i18n/locales/**`（`df35476`，不计入条目容量）。文案层面的重复仍由 `i18n:audit:duplicates` 覆盖默认语言内部。

## 5. 已知残留

- `navigateToWithDelay`（`use-login-flow`）等项目封装器不在扫描口径内，仍直接接收字面路径；规范与收口记录均已留痕，另立候选。
- 占位值来自 en-US，文本层无法区分「英文回退」与「未翻译占位」；运行期以 Registry `enabled` 判定，不以文本判定。
- `allowInsecureRedirectUri` 保持关闭；是否在开发环境启用仍需维护者单独评估（D77）。
- 未做浏览器级语言前缀端到端验证（由 `localePath` 单测与组件 href 断言覆盖）。
