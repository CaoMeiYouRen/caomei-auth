# 阶段 36 里程碑：10 语收尾（ru-RU / pt-BR）

> 归档日期：2026-12-13。阶段正文见 [todo-archive-phases-36](./todo-archive-phases-36.md)，收口记录见 [2026-12-13-phase36-closure](../../design/governance/2026-12-13-phase36-closure.md)，范围登记见 [2026-12-13-phase36-registration](../../design/governance/2026-12-13-phase36-registration.md)。

- **M1 ru-RU**：18 模块 / 1810 键机翻 + 术语表校订，`machine+glossary` / `nativeReview=false`，`ui-ready` 启用（不索引）；core / business / admin 三批交付。
- **M2 pt-BR**：同 M1；巴西葡语 `você` 口径，统一文档名大小写与 Provider ID 术语。
- **M3 10 语就绪度**：切换器 / loader / 邮件 / fallback / noindex / SEO 验收；10 语全部启用，仅 zh-CN / en-US 可索引；ru / pt 在 390 / 1440 的登录、注册、SSO 与 Admin 三表无横向溢出（24 例）。
- **M4 收口**：本地全量门禁与定向视觉通过；归档、索引、roadmap、backlog 与 `.session` 同步；CI 待推送后回填。

## 关键取舍

- 两语均维持 `ui-ready`，不升级 `seo-ready`；母语审校与 ru / pt 像素基线留后续批次。
- 10 语启用后移除语言级负向 glob；未来新增停用语言时须恢复并同步测试守卫。
- 阶段 36 期间同时完成文档前门候选（issue #783）研判与登记，但未立项、未写入 `todo.md`。
- 阶段 36 未覆盖：README / 文档前门重构、母语审校、caomei-ui 多出的 7 语、Admin 体验债。
