# 阶段 40 里程碑：UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）

> 归档日期：2026-12-18。阶段正文见 [todo-archive-phases-40](./todo-archive-phases-40.md)，收口记录见 [2026-12-18-phase40-closure](../../design/governance/2026-12-18-phase40-closure.md)，范围登记见 [2026-12-17-phase40-registration](../../design/governance/2026-12-17-phase40-registration.md)。

- **M1 it-IT 翻译与启用**：18 模块 / 1810 键按 core / business / admin 三批交付，术语表新增 Italiano 列与 tu / 祈使动作 / 意大利语拼写规则；以 `ui-ready`（不索引）启用并登记 provenance，语言面到 14 语启用。
- **M2 nl-NL 翻译与启用**：18 模块 / 1810 键三批交付，术语表新增 Nederlands 列与 je / 不定式动作 / 荷兰语拼写规则；以 `ui-ready` 启用，语言面到 15 语启用。
- **M3 pl-PL 翻译与启用**：18 模块 / 1810 键三批交付，术语表新增 Polski 列与 ty / 祈使动作 / 波兰语拼写规则；以 `ui-ready` 启用，语言面到 16 语启用。
- **M4 th-TH 翻译与启用**：18 模块 / 1810 键三批交付，术语表新增 ไทย (th-TH) 列与泰语 UI 风格规则；以 `ui-ready` 启用，17 个语言码全部启用、无停用占位。
- **M5 就绪度与收口**：17 语切换器 / loader / 邮件表 / fallback / noindex / SEO / caomei-ui 注册一致；新增 it-IT / nl-NL / pl-PL / th-TH 390 / 1440 溢出与 noindex 矩阵（48 例，全阶段溢出 108 例 + 17 语切换 14 例通过）；全量门禁与 CI 通过；归档、索引、roadmap、backlog 与 `.session` 同步。

## 关键取舍

- 四语按 it-IT → nl-NL → pl-PL → th-TH 依次交付，每语严格按 core / business / admin 三批，18 模块 `TODO:` 清零后才启用（D226 / D230）。
- 译文统一 `machine+glossary`、`nativeReview=false`、`ui-ready`、`indexable=false`；每语在 `docs/i18n/translation.md` §8 增列并约定人称 / 风格规则；不升级 `seo-ready`（D227）。
- 不新增新语像素基线；只补 4 新语 390 / 1440 溢出与 noindex 断言，复用既有像素基线（D228）。
- 不改默认语言、SEO 索引口径、认证端点、路由前缀、部署配置与 `AGENTS.md`；不做文档站语言面 / 英文长期边界与旧质量与安全候选 5 项（D229）。

## 未覆盖边界 / 后续方向

- 17 语中的 15 个新语言仍为 `ui-ready`、`machine+glossary`、`nativeReview=false`；母语审校与 `seo-ready` 升级待后续另行立项。
- 未新增新语像素基线；溢出矩阵覆盖登录 / 注册 / SSO 登录与 Admin 三张表，不含全部 19 页。
- 阿拉伯语 / 印地语 / RTL 需 caomei-ui 先补语言与 RTL 支持；文档站维持 zh-CN + en-US，`deployment/integrations/` 5 篇与 hreflang / sitemap 为可选后续。
- 旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）保留 backlog；阶段结束后无已授权下一阶段，需用户另行授权立项。
