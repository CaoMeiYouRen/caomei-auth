# 2026-11-29 阶段 20 范围登记：站内路径收敛、i18n 结构占位与 OAuth 回环文档

> **状态**：2026-11-29 经用户审批立项（范围 ①②④，不含 ③ Admin 卡片化），2026-11-29 收口（见 [阶段 20 收口记录](./2026-11-29-phase20-closure.md)）；草案见 [下一阶段候选](../../plan/drafts/2026-11-29-next-phase-candidates.md)。
> **阶段编号**：**20**（此前同名阶段的立项未经审批，已于 2026-11-29 撤销；本次为用户明确授权的重新立项）。
> **规划模型**：4 大条目 / 11 小条目（[规划规范](../../standards/planning.md) §4）。

## 1. 目标

- **① 站内路径语言前缀收敛**：先把「站内跳转必须经 `localePath()`」变成可执行门禁，再分三批收敛现有 19 文件 / 45 处字面路径，让非默认语言用户不再被弹回默认语言。
- **② i18n 多语言结构与占位**：为 5 个 `enabled=false` 语言补齐与默认语言同构的键骨架，值统一标注为未翻译占位；**不产出机器翻译、不声称已翻译、不启用**。
- **④ OAuth web 回环残余**：补齐本地联调文档缺口（部署侧 https 示例）与安全口径（`allowInsecureRedirectUri` 保持关闭）。

## 2. 决策记录（2026-11-29）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D73 | 门禁口径 | `scripts/quality/check-locale-paths.mjs` + `locale-paths-baseline.json`：文件 → 数量基线，新增或增加即失败，迁移后 `--update` 收紧 | 与硬编码中文基线同构；backlog 已写明「先补扫描门禁，再分批收敛」 |
| D74 | 扫描范围与写法 | `pages/`、`components/`、`layouts/`、`composables/`、`middleware/`、`utils/`；识别 `to="/…"`、`:to="'/…'"`、`navigateTo`、`navigateTo({path})`、`window.location.href`、`router.push` | 覆盖 backlog 口径并补模板字面量与 `router.push` |
| D75 | 排除项 | 外部 URL / 协议相对 / 纯锚点 / `/api/**` / `/_*` / 已包在 `localePath(` 的调用 | 接口与静态资源不是页面路由 |
| D76 | i18n 占位口径 | 为 es-ES / fr-FR / de-DE / ru-RU / pt-BR 建立与 zh-CN **键完全同构**的模块文件，值统一为 `TODO:` + en-US 文案；保持 `enabled=false`；**不登记 provenance**、不产出机器翻译 | `check-locale-parity` 对「已创建目录的未启用语言」执行同一套同构校验；provenance 校验明确要求未启用语言不得登记 |
| D77 | OAuth 回环口径 | 文档补强（本地 https 反代示例 + 两类可行路径），`allowInsecureRedirectUri` **保持关闭**；是否在开发环境启用仍需用户单独决策 | 安全默认优先；该开关一旦开启可能随配置带入生产 |
| D78 | 本阶段不做 | Admin 数据表卡片化（③）、i18n 策略与路由改动、真实翻译与母语审校、OAuth 流程改造、`navigateToWithDelay` 封装器扫描 | 保持阶段聚焦；③ 需设计取舍，翻译需外部预算 |

## 3. 现状取证（2026-11-29）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 字面站内路径 | 19 文件 / 45 处（页面 9 / 15、布局与组件 2 / 9、composable 8 / 21） | `node scripts/quality/check-locale-paths.mjs --update`（实现见 `wip/phase20-locale-paths`） |
| 既有范式 | 登录页与页脚已用 `localePath()`（阶段 14 D36） | `pages/login.vue`、`components/app-footer.vue` |
| 未启用语言 | 5 个语言仅在 Registry 登记，`enabled=false`，`i18n/locales/` 下无目录 | `i18n/config/locale-registry.ts`、`ls i18n/locales` |
| 同构门禁 | 未启用语言「目录未创建只输出待建清单；一旦创建即进入同构校验」 | `scripts/i18n/check-locale-parity.mjs` |
| OAuth 文档 | 本地联调（http 回环）小节已交付，缺部署侧 https 示例与 `allowInsecureRedirectUri` 口径 | `docs/api/oauth.md` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 站内路径门禁与迁移（①） | 5 | 门禁脚本与 CI、页面 / 布局 / composable 三批迁移、基线归零 |
| M2 | i18n 多语言结构与占位（②） | 3 | 5 语骨架生成、占位标记校验、规范同步 |
| M3 | OAuth 回环文档补强（④） | 2 | 部署侧 https 示例、安全口径 |
| M4 | 阶段收口 | 1 | 归档与索引 |

## 5. 容量基线

- **commits 8–12 / files 120–135（含 90 个语言包文件）/ 行 1,200–1,600**（语言包多为生成，按小条目记录归属）。
- 单小条目 ≤10 文件 / 800 行；② 的语言包按「每语言 18 个文件」拆为 5 个小条目之外的一次提交，并在提交说明标注为生成物。

## 6. 执行顺序

M1 → M2 → M3 → M4。M1 的实现在 `wip/phase20-locale-paths` 已有完整版本，可按提交重放；M2 依赖 M1 的门禁脚本不受影响，可与 M3 并行评审。

## 7. 不做什么

- 不做 Admin 数据表卡片化（③，用户明确排除）。
- 不做真实翻译与母语审校、不启用新语言、不改 i18n 策略与路由。
- 不启用 `allowInsecureRedirectUri`、不改 OAuth / OIDC 流程。
- 不扩展 `navigateToWithDelay` 等封装器的扫描口径（另立候选）。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 语言包一次性新增 90 个文件，审查成本高 | 全部由 zh-CN / en-US 生成，键结构与值都可由脚本复算；单测校验「每个值以 `TODO:` 开头」 |
| 占位被误当成已翻译 | 保持 `enabled=false`；规范写明占位约定；单测与 `i18n:check` 双重把守 |
| `localePath` 需要 setup 上下文 | composable 在首个 `await` 前取值；单测用 `mockNuxtImport('useLocalePath')` |
| 迁移期间基线先拦后放 | 每批结束 `--update`，批次结束基线只降不升 |
| 部署示例被误用到生产 | 示例明确标注「仅本地开发」，安全规范写明 `allowInsecureRedirectUri` 默认关闭 |
