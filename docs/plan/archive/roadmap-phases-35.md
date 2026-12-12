# 阶段 35 里程碑：文档站 i18n 路径统一与 fr-FR / de-DE 翻译

> 归档日期：2026-12-12。阶段正文见 [todo-archive-phases-35](./todo-archive-phases-35.md)，收口记录见 [2026-12-12-phase35-closure](../../design/governance/2026-12-12-phase35-closure.md)，范围登记见 [2026-12-12-phase35-registration](../../design/governance/2026-12-12-phase35-registration.md)。

- **M1 文档站 i18n 路径统一**：`docs/en/**` 17 页迁移到 `docs/i18n/en-US/**`；VitePress locale key / 路由前缀统一为 `en-US` / `/en-US/`；`check-doc-anchors`、页面映射、导航 / 侧栏、术语表路径同步；旧 `/en/**` 按 D185 不再提供，站内链接清零。
- **M2 fr-FR**：18 模块 / 1810 键机翻 + 术语表校订，`machine+glossary` / `nativeReview=false`，`ui-ready` 启用（不索引）。
- **M3 de-DE**：同 M2；德语 `du` 口径，备份码统一 `Sicherungscodes`。
- **M4 8 语就绪度**：切换器 / loader / 邮件 / fallback / noindex / SEO 验收；仅 zh-CN / en-US 可索引；ru-RU / pt-BR 保持 draft。
- **M5 收口**：本地全量门禁通过；归档、索引、roadmap、backlog 与 `.session` 同步；CI 待推送后回填。

## 关键取舍

- 文档站 URL 从 `/en/**` 改为 `/en-US/**`，与应用 i18n 对齐；不新增批量 HTML 跳转页，外部旧链接按 D185 接受 404。
- 两语均维持 `ui-ready`，不升级 `seo-ready`；母语审校与视觉长度补验留待后续。
- ru-RU / pt-BR 留阶段 36；caomei-ui 多出的 7 语不扩面。
