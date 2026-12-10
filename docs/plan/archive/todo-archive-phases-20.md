# 阶段 20 归档：站内路径收敛、i18n 结构占位与 OAuth 回环文档

> 归档日期：2026-11-29；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-20](./roadmap-phases-20.md)，收口记录见 [2026-11-29-phase20-closure](../../design/governance/2026-11-29-phase20-closure.md)。

- **阶段**：阶段 20「站内路径收敛、i18n 结构占位与 OAuth 回环文档」/ 2026-11-29 经用户审批立项（范围 ①②④，③ 不做）→ 2026-11-29 收口
- **大条目**：M1 站内路径门禁与迁移（已闭环） / M2 i18n 多语言结构与占位（已闭环） / M3 OAuth 回环文档补强（已闭环） / M4 阶段收口（已闭环）
- **提交清单**：立项 `979d8d6`；M1 `89a8a9e`、`7125f05`、`4815d24`、`630f614`、`c05c8e2`、`fa63fe7`、`fd1e781`；RG-B1 返工 `9075668`；M2 `5c6bd4c`、`e87b5c3`、`4551b2f`；M3 `6b6f67a`；M4 收口提交
- **质量门**：`lint`（0 error / 27 既有 warning）/ `lint:css` / `typecheck` / `test:coverage`（226 文件 / 1660 用例，Statements 79.30% / Branch 66.31% / Functions 72.79% / Lines 79.51%）/ `coverage:check` / `locale-paths:check`（0 处）/ `i18n:check`（含 45 例 i18n 门禁）/ `docs:anchors`（178 文件）/ `planning:check` / `ai:check` / `quality:file-size` / `lint:duplicate` / `migration:check-imports` / `build` / `docs:build` / `test:visual`（389 用例）全绿；独立复审基线见收口记录 §6；门禁写法在 RG-B1 返工后扩为八类，阶段 21 M2 再扩为九类（新增 `navigateToWithDelay` 字面调用）
- **Review Gate**：M1.1–M1.5 R1 Pass；M2.1–M2.3 R1 Pass；M3.1 / M3.2 R1 Pass；M4.1 R1 Pass（本地自审，证据为提交 diff 与门禁输出）
- **未覆盖边界**：`navigateToWithDelay` 等封装器不在扫描口径内（阶段 21 M2 已纳入字面调用扫描）；未启用语言的占位文本与英文回退在文本层不可区分（以 Registry `enabled` 为准）；`allowInsecureRedirectUri` 保持关闭，是否在开发环境启用仍待维护者决策；未做浏览器级语言前缀端到端验证

---

## 阶段 20：站内路径收敛、i18n 结构占位与 OAuth 回环文档（2026-11-29 登记，2026-11-29 收口）

_目标：① 把「站内跳转必须经 localePath()」变成门禁并收敛 45 处字面路径；② 为 5 个未启用语言补齐同构键骨架与「TODO:」占位；④ 补齐 OAuth 本地联调文档缺口。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 站内路径门禁与迁移（①） | 5/5 | 已闭环 | `89a8a9e`、`7125f05`、`4815d24`、`630f614`、`c05c8e2`、`fa63fe7`、`fd1e781`、`9075668` | R1 Pass → 独立复审 Reject（RG-B1）→ 返工 | 5 → 8 commits |
| M2 i18n 多语言结构与占位（②） | 3/3 | 已闭环 | `5c6bd4c`、`e87b5c3`、`4551b2f` | R1 Pass（M2.1–M2.3） | 3 → 3 commits |
| M3 OAuth 回环文档补强（④） | 2/2 | 已闭环 | `6b6f67a` | R1 Pass（M3.1 / M3.2） | 2 → 1 commit |
| M4 阶段收口 | 1/1 | 已闭环 | 收口提交 | R1 Pass（M4.1） | 1 → 1 commit |

- **执行顺序**：M1 → M2 → M3 → M4。
- **不做范围**：Admin 数据表卡片化（③）、真实翻译与母语审校、i18n 策略与路由改动、启用 `allowInsecureRedirectUri`、OAuth 流程改造（详见 [登记记录 §7](../../design/governance/2026-11-29-phase20-registration.md#7-不做什么)）。

### M1 站内路径门禁与迁移（①）

- **目标**: 站内字面路径可扫描可阻断，并把 19 文件 45 处收敛为 `localePath()`。
- **优先级**: P2（用户可见的丢前缀）。
- **范围**: `scripts/quality/check-locale-paths.mjs`、基线、`package.json`、`test.yml`、9 个页面、`layouts/admin.vue`、登录事件面板、8 个 composable。
- **验收标准**: `pnpm locale-paths:check` 通过且基线归零；新增字面路径被阻断；`/api` 与外部地址不误报；`test` / `typecheck` / `build` / `test:visual` 全绿。
- **不做什么**: 不改 i18n 策略与路由结构、不引入新跳转封装器、不改文案与视觉。
- **依赖**: 无（实现可从 `wip/phase20-locale-paths` 重放）。
- **交付物**: 门禁脚本、基线、三批迁移、单测。
- **风险与缓解**: `localePath` 需 setup 上下文 → composable 在首个 `await` 前取值；单测 `mockNuxtImport`。

#### M1.1 门禁脚本与基线

- **目标**: 六类写法可识别，基线可收紧（RG-B1 返工后扩为八类；阶段 21 M2 再扩为九类）。
- **验收标准**: `--update` 生成基线；非回归模式列出新增项并退出码 1。
- **交付物**: 脚本、基线、5 例单测。
- **依赖**: 无。

#### M1.2 门禁接入 CI

- **目标**: 本地与 CI 一条命令可跑。
- **验收标准**: `pnpm locale-paths:check` 可用并在 `test.yml` 执行。
- **交付物**: npm script、工作流。
- **依赖**: M1.1。

#### M1.3 页面批次

- **目标**: 9 个页面 15 处改 `localePath()`。
- **验收标准**: 页面文件在基线中消失；`tests/unit/pages` 通过。
- **交付物**: 页面改动、基线收紧。
- **依赖**: M1.2。

#### M1.4 布局与组件批次

- **目标**: 后台导航 8 处 + 日志面板 1 处。
- **验收标准**: 两文件基线归零；组件单测通过（href 断言带前缀）。
- **交付物**: 改动、基线更新。
- **依赖**: M1.3。

#### M1.5 composable 批次与基线归零

- **目标**: 8 个 composable 21 处。
- **验收标准**: 基线归零；`tests/unit/composables` 通过。
- **交付物**: 改动、spec mock、基线清零。
- **依赖**: M1.4。

### M2 i18n 多语言结构与占位（②）

- **目标**: 5 个未启用语言具备与默认语言同构的键骨架，且占位可辨识。
- **优先级**: P2（扩语言的前置结构，不含翻译）。
- **范围**: `i18n/locales/{es-ES,fr-FR,de-DE,ru-RU,pt-BR}/`、`tests/i18n/`、`docs/standards/i18n.md`。
- **验收标准**: 每语言 18 个模块、键与 zh-CN 同构；每个叶子值以 `TODO:` 开头；`enabled=false` 不变；`i18n:check` 全绿；不登记 provenance。
- **不做什么**: 不产出机器翻译、不启用语言、不改 Registry readiness、不进 sitemap。
- **依赖**: 无。
- **交付物**: 90 个语言包文件、占位断言、规范条目。
- **风险与缓解**: 审查成本 → 全部可由脚本复算；占位误用 → 单测 + `enabled=false` 双保险。

#### M2.1 语言骨架生成

- **目标**: 以 zh-CN 为键模板、en-US 为值来源生成 5 语占位文件。
- **验收标准**: 键集合与 zh-CN 完全一致；占位标记统一。
- **交付物**: 90 个 JSON。
- **依赖**: 无。

#### M2.2 占位标记校验

- **目标**: 防止未翻译内容被冒充。
- **验收标准**: 单测断言每个叶子值以 `TODO:` 开头；`i18n:check` 通过。
- **交付物**: `tests/i18n/**`。
- **依赖**: M2.1。

#### M2.3 规范同步

- **目标**: 占位约定与启用前提写入 i18n 规范。
- **验收标准**: 规范写明「占位 ≠ 翻译」「启用需母语审校」「门禁如何校验」。
- **交付物**: `docs/standards/i18n.md`。
- **依赖**: M2.2。

### M3 OAuth 回环文档补强（④）

- **目标**: 本地联调的部署侧缺口与安全口径补齐。
- **优先级**: P3。
- **范围**: `docs/deployment/`、`docs/api/oauth.md`、`docs/standards/security.md`。
- **验收标准**: 提供可复制的本地 https 反代示例；`allowInsecureRedirectUri` 口径明确为默认关闭（仅开发可选，需用户决策）；文档锚点校验通过。
- **不做什么**: 不改代码、不启用该开关、不改 OAuth 流程。
- **依赖**: 无。
- **交付物**: 部署文档、API 文档、安全规范条目。

#### M3.1 本地 https 反代示例

- **目标**: 给出不依赖 `allowInsecureRedirectUri` 的本地联调路径。
- **验收标准**: 示例标注「仅本地开发」，包含 web 客户端回调配置要点。
- **交付物**: `docs/deployment/local-https.md`。
- **依赖**: 无。

#### M3.2 安全口径

- **目标**: 明确开关默认关闭与启用条件。
- **验收标准**: 安全规范有条目，且与 API 文档口径一致。
- **交付物**: `docs/standards/security.md`、`docs/api/oauth.md` 交叉引用。
- **依赖**: M3.1。

### M4 阶段收口

- **目标**: 归档阶段 20。
- **优先级**: P1。
- **范围**: 归档分片、索引、roadmap、收口记录。
- **验收标准**: 全量门禁通过；阶段正文迁入归档并同步索引。
- **交付物**: 归档分片、收口记录。
- **依赖**: M1–M3。

#### M4.1 归档与索引

- **目标**: 完成归档。
- **验收标准**: 归档块 6 项字段齐全；`planning:check` 通过。
- **交付物**: 归档分片、索引、roadmap。
- **依赖**: M3.2。
