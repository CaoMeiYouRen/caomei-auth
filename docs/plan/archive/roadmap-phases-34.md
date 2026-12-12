# 阶段 34 里程碑：文档站质量收口与 i18n 语言面收尾

> 归档日期：2026-12-12。阶段正文见 [todo-archive-phases-34](./todo-archive-phases-34.md)，收口记录见 [2026-12-12-phase34-closure](../../design/governance/2026-12-12-phase34-closure.md)，范围登记见 [2026-12-09-phase34-registration](../../design/governance/2026-12-09-phase34-registration.md)。

- **M1 文档死链清理与门禁**：`docs/` 中文存量死链按 4 批清零；移除 `ignoreDeadLinks`；`check-doc-anchors` 覆盖中文相对链接、目录尾斜杠、围栏 / 行内代码，并新增「站点可服务范围」守卫；`docs:*` 与链接检查纳入 CI。
- **M2 文档渲染与命令口径**：修复模板插值 `TypeError`、docker 空标题与四反引号围栏、getting-started 的 `/docs/guides/*` 死链；`createTransporter` → `createTransport`；中英文 README 的 Node.js 要求与 `engines` 对齐。
- **M3 i18n 语言面收尾**：文档站语言切换改为按页映射（`docs/en/translation.md` 唯一事实源 + 自定义主题切换器，无映射回退语言首页）；`getRequestLocaleFromRequest` 与 Cookie / Accept-Language 解析上移到 `server/utils/i18n.ts`，认证插件不再静态依赖邮件语言包；完成 caomei-ui 17 语与项目 10 语对齐评估（不扩面）。
- **M4 翻译基础设施**：新增 10 语 UI 术语表与「语言 × 6 模块」三批流程；provenance 顶层 `policy` 与 `TRANSLATION_POLICY` 绑定，批次并集与模块表机检；i18n 规范 §13 明确 `ui-ready` 允许 `machine` / `machine+glossary` + `nativeReview=false`，`seo-ready` 仍要求母语终审。
- **M5 es-ES 试点**：18 模块 / 1810 键全量机翻 + 术语表校订，以 `ui-ready` 启用（可切换、可访问、不索引）；邮件语言表、运行时 loader、provenance、测试与语言清单同步到 6 语。
- **M6 收口**：本地全量门禁（277 文件 / 2076 用例；statements 79.93% / lines 80.07%）与文档构建通过；归档、索引、roadmap、backlog 与 `.session` 同步；CI 待推送后回填。

## 关键取舍

- 文档站语言切换不启用 VitePress 默认 `i18nRouting`，避免 `/en/docs/...` 死链；映射表由构建期解析并纳入 `docs:anchors`。
- es-ES 使用 `machine+glossary` + `nativeReview=false`，不升级 `seo-ready`、不进入 sitemap / hreflang；其余 4 语留作阶段 35。
- 不启用 caomei-ui 多出的 7 语（id-ID / it-IT / nl-NL / pl-PL / th-TH / tr-TR / vi-VN），成本与容量见评估记录。
