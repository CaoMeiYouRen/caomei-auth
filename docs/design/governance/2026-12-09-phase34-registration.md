# 2026-12-09 阶段 34 范围登记：文档站质量收口与 i18n 语言面收尾

> **状态**：2026-12-09 经用户选择并确认范围：先选「文档站质量收口」，备注「应该继续推进 i18n」「推进到 10 语翻译」，最终确认合并范围 A+。阶段 34 交付文档站质量、i18n 语言面代码、翻译流水线与 es-ES 试点；其余 4 语为阶段 35 候选。
> **阶段编号**：**34**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：6 大条目 / 15 小条目。
> **范围来源**：[backlog §3.2](../../plan/backlog.md#32-质量与测试)、[阶段 32 遗留项](../../plan/archive/todo-archive-phases-32.md)、[阶段 33 收口后续义务](./2026-12-09-phase33-closure.md#6-未覆盖边界与后续)、[i18n 规范](../../standards/i18n.md) §4–§5 / §13。

## 1. 目标

- 清理文档站存量死链并收窄 `ignoreDeadLinks`，让死链从「放行」变为「阻断」，同时修复文档渲染、结构与命令口径缺陷。
- 收尾 i18n 语言面代码：语言切换按页映射、Request 级 locale 解析归属、caomei-ui 17 语言与项目 10 语的对齐评估。
- 建立 10 语翻译流水线（术语表 + 批次 + provenance），完成 es-ES（第 6 语）翻译并以 `ui-ready` 启用；其余 4 语留作阶段 35。
- 不改变默认语言、认证端点与路由前缀策略；es-ES 不升级 `seo-ready`。

## 2. 决策记录（2026-12-09）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D175 | 阶段范围 | 合并「文档站质量收口」与「i18n 语言面收尾」，并把 10 语翻译的流水线与首个语言纳入本阶段 | 用户两轮选择与备注；三类工作可独立验收，合并后仍满足 6 大条目 / 15 小条目上限 |
| D176 | 翻译分期 | 10 语分两阶段：阶段 34 交付流水线 + es-ES；fr-FR / de-DE / ru-RU / pt-BR 为阶段 35 候选 | 翻译原子单位为「语言 × 6 模块」（[i18n 规范](../../standards/i18n.md) §5.1）；5 语全量 = 15 个小条目，单阶段无法容纳 |
| D177 | 翻译质量口径 | es-ES 为机器翻译 + 术语表校订，`reviewLevel=machine+glossary`、`nativeReview=false`、`readiness=ui-ready`、`indexable=false` | 与已启用的 ja-JP / ko-KR 口径一致；不得标为已审校或 `seo-ready` |
| D178 | 文档门禁收窄 | 先按批次清理死链，再移除 `ignoreDeadLinks`；`check-doc-anchors` 覆盖中文相对链接并补回归用例 | 阶段 32 由 `ignoreDeadLinks: true` 放行；只清不加门禁会回流 |
| D179 | 语言切换按页映射 | 在 `docs/en/translation.md` 维护中文源 ↔ 英文路由映射，切换器按映射跳转；无映射时回退语言首页，不放宽为猜测路径 | 直接开启 `i18nRouting` 会为中文页生成 `/en/docs/...` 死链 |
| D180 | Request locale 归属 | 把 `getRequestLocaleFromRequest` 与 Cookie / Accept-Language 解析从邮件模块上移到 `server/utils/i18n.ts`，邮件模块改为转调 | 阶段 33 复审 S3；避免认证插件模块图依赖邮件域资源 |
| D181 | i18n 启用前提修订 | 修订 [i18n 规范](../../standards/i18n.md) §13：`ui-ready` 允许机翻 + 术语表、`nativeReview=false` 启用；`seo-ready` 仍要求母语审校 | §13 原文与 §5.1、ja-JP / ko-KR 现状冲突；修订随 M4.1 落地并同步 backlog |
| D182 | 不做 | 不在本阶段启用其余 4 语、不做母语审校、不升级 es-ES 为 `seo-ready`、不调整 caomei-ui 17 语、不改默认语言 / 认证端点 / `trustedOrigins` | 翻译产能与审校不在自动化范围；组件库语言面属单独取舍 |

**候选评分（2026-12-09）**：文档站质量收口 重要 3 / 紧急 2；i18n 10 语内容扩展 重要 3 / 紧急 3。按 §9 均属「延后」，但用户已明确选择立项，分数作为后续排序留痕。

## 3. 现状取证（2026-12-09）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| DOC-1 | `docs/**`（不含 `docs/en`） | 60 处相对路径死链，分布 31 个文件；当前由 `ignoreDeadLinks: true` 放行 | 2026-12-09 扫描：遍历 `docs/**`（不含 `docs/en`）的 markdown 相对链接，按 `.md` / `index.md` 回退判定；产物 `artifacts/docs-dead-links.txt`（不入库，可重跑） |
| DOC-2 | `docs/design/governance/2026-11-15-m2-locale-modules.md:46` | 行内代码中的双大括号插值被 Vue 模板编译，`pnpm docs:build` 输出 `TypeError`（该段不渲染） | `pnpm docs:build` 输出 |
| DOC-3 | `docs/deployment/docker.md:42` | 空标题「生产部署（PostgreSQL + Redis）」；四反引号 `env` / 内层 `yaml` 围栏嵌套错位 | 文件行号 |
| DOC-4 | `docs/usage/getting-started.md:271-281` | 5 处 `/docs/guides/*` 死链（英文版已改指存在页面） | 文件行号 |
| DOC-5 | `docs/usage/troubleshooting.md:134`、`docs/en/usage/troubleshooting.md:136` | `nodemailer.createTransporter`（正确 `createTransport`） | 文件行号 |
| DOC-6 | `README.md:87`、`README.en-US.md:89` | 「Node.js >= 18」与 `engines.node`（`^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0`）不一致 | 文件行号 |
| I18N-1 | `i18n/config/locale-registry.ts` | es-ES / fr-FR / de-DE / ru-RU / pt-BR 均为 `enabled: false` / `draft` | Registry |
| I18N-2 | `i18n/locales/es-ES/**` | 18 模块 / 1810 个键，值为 `TODO:` 占位 | `pnpm i18n:check` 口径 |
| I18N-3 | `server/utils/email/i18n.ts` | `getRequestLocaleFromRequest` 位于邮件模块，随文件带入 5 份邮件语言包 | 阶段 33 复审 S3 |
| I18N-4 | `.vitepress/config.ts` | `themeConfig.i18nRouting: false`，语言菜单只跳各语言首页 | 阶段 32 M1.1 |
| I18N-5 | `node_modules/caomei-ui/dist/locale` | 17 种语言，项目 Registry 为 10 种 | 阶段 32 backlog 记录 |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 文档死链清理与门禁 | 4 | 31 个文件分 4 批清理（前三批各 8 文件、末批 7 文件 + 门禁 3 文件）；移除 `ignoreDeadLinks`；`check-doc-anchors` 覆盖中文相对链接 |
| M2 | 文档渲染与命令口径 | 2 | 模板插值转义 + 规范条款；docker / getting-started 结构 + nodemailer + README engines（中英） |
| M3 | i18n 语言面收尾 | 3 | 按页语言映射；Request 级 locale 上移；caomei-ui 17 语对齐评估 |
| M4 | 翻译基础设施 | 1 | 10 语术语表、批次 / provenance 流程、i18n §13 启用口径修订 |
| M5 | es-ES 试点 | 3 | 18 模块分 3 批翻译、provenance 登记、`ui-ready` 启用 |
| M6 | 收口 | 2 | 全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **6 大条目 / 15 小条目**：大条目在 3–8 区间；小条目处于 10–15 上限。拆分为「文档（M1–M2）」「i18n 代码（M3）」「翻译（M4–M5）」「收口（M6）」，各自可独立验收；不再合并的原因是死链清理按文件族分批后才能满足单条 ≤10 文件。
- **commits 15–18 / files 70–85 / 代码行 1200–1800**（按逐条交付物去重前估算，既有文件修改计入一次；生成物与锁文件不计）。
- **单小条目上限**：≤10 文件 / 800 行；死链批次按 8 + 8 + 8 + 7 + 门禁 3 文件分配；翻译按「语言 × 6 模块」分批，每批 6 个 JSON、约 600 键。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5 → M6。M1.2 / M1.3 / M1.4 依赖前一批清理完成（同一文件族不跨批）；M1.4 的门禁收窄依赖前三批清零；M5 依赖 M4；M6 依赖全部。

## 7. 不做什么

- 不启用 fr-FR / de-DE / ru-RU / pt-BR，不做母语审校（阶段 35 候选）。
- 不把 es-ES 升级为 `seo-ready`，不改 sitemap / hreflang 口径。
- 不调整 caomei-ui 17 语清单，不进入组件库上游。
- 不做 Admin 数据表卡片化、日志 userId 过滤、`/sso-login` 暗色主题。
- 不改默认语言、认证端点、`trustedOrigins` 与路由前缀策略。
- 不清理与文档站无关的仓库历史文件。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 死链清理范围蔓延到全仓文档 | 开工前生成 `artifacts/docs-dead-links.txt` 作为唯一基线；只修清单内链接，不做无关改写；批次按文件族固定 |
| 移除 `ignoreDeadLinks` 后构建红 | 前三批清零后再收窄；M1.4 单条同时改配置与门禁，失败可回退该条 |
| 按页映射维护成本高 | 只登记已翻译的英文页；无映射回退语言首页，不猜测路径 |
| 机器翻译质量不可控 | 术语表 + 占位符校验 + `nativeReview=false` + 不索引；`i18n:check` / `check-provenance` 阻断结构问题 |
| i18n §13 修订影响既有口径 | 修订只把 `ui-ready` 与 §5.1、ja-JP / ko-KR 现状对齐；`seo-ready` 门槛不变；同步 backlog 与单测 |

## 9. 里程碑与验收

- **M1**：`artifacts/docs-dead-links.txt` 清零；`ignoreDeadLinks` 移除；`pnpm docs:build` 零死链；`check-doc-anchors` 覆盖中文相对链接并有回归用例。
    - **2026-12-10 执行记录（M1.4 分两次交付）**：M1.1–M1.3 与 M1.4a（批次 D + 中文门禁覆盖 + 回归用例）已交付，死链基线按新口径重扫为 0；M1.4b 先阻塞于 8 处「非页面目标」链接（`./LICENSE`×2、`database/postgres/*.sql`×2、`AGENTS.md` 的 `./.github/copilot-instructions`、`.ai/overrides/**`、`http://localhost:3000`×2），其中 `AGENTS.md` 的改动受 §7.1 约束。**用户已裁定**：口径为「外链 + 文本」，并授权修改 `AGENTS.md` 的那一行，同时要求 `AGENTS.md` 保留本地路径（行内代码）以避免外链版本过期。按此落地后 `ignoreDeadLinks` 已移除，`pnpm docs:build` 与 `pnpm docs:anchors` 均为零死链，M1 可以标记已闭环。实际交付物：M1.4a 15 文件（含 2 次条目提交）、M1.4b 11 文件（`README.md`、`README.en-US.md` 各 2 处、`docs/deployment/database.md`、`docs/en/deployment/database.md`、`AGENTS.md`、`docs/design/governance/2026-12-04-ui-design-audit.md`、`docs/standards/external-skills-intake.md`、`docs/design/governance/2026-12-02-phase25-tar-exemption-review.md`、`docs/design/governance/2026-11-08-visual-baseline-harness.md`、`.vitepress/config.ts`、`docs/standards/documentation.md`）；其中 `.vitepress/config.ts`、`docs/standards/documentation.md` 为 M1.4a 已改文件的二次修订，两批相加时会重复计 2 个文件。按 R3 复审补齐 `.json` / `.ts` 这类「构建不校验但站点 404」的 4 处链接。
- **M2**：构建不再出现模板插值 `TypeError`；docker / getting-started 结构与链接中英一致；示例代码与 README 版本口径与 `engines` 一致。
- **M3**：语言切换按页映射可用且无 404；Request 级 locale 解析位于 `server/utils/i18n.ts`；caomei-ui 对齐结论与差距登记。
- **M4–M5**：es-ES 18 模块翻译完成、provenance 登记、`ui-ready` 启用；i18n §13 与 backlog 同步；`i18n:check` / `pnpm i18n:check-provenance` / `pnpm test` 全绿。
- **M6**：全量门禁与 CI 通过；阶段归档、索引、roadmap、backlog 与 `.session` 同步。
    - **2026-12-12 执行记录**：M3–M6 的交付事实、提交 hash 与门禁证据统一见 [2026-12-12-phase34-closure](./2026-12-12-phase34-closure.md) 与 [门禁证据](./2026-12-12-phase34-gate-evidence.md)；本登记只保留里程碑指针。
