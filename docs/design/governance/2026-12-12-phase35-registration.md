# 2026-12-12 阶段 35 范围登记：文档站 i18n 路径统一与 fr-FR / de-DE 翻译

> **状态**：2026-12-12 经用户选择方案 C 并授权规划：**文档站 i18n 路径统一 + 先交付 2 语翻译**。
> **阶段编号**：**35**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 12 小条目。
> **范围来源**：[backlog §2.7](../../plan/backlog.md#27-开发者生态长期方向) 文档站语言目录与前缀统一、[backlog §3.2](../../plan/backlog.md#32-质量与测试) i18n 10 语内容扩展、[阶段 34 收口](./2026-12-12-phase34-closure.md)。

## 1. 目标

- 把文档站英文树从 `docs/en/**` 迁移到 `docs/i18n/en-US/**`，路由前缀从 `/en/**` 改为 `/en-US/**`，与应用 i18n 的 `en-US` 统一；VitePress `locales` / `rewrites` / 页面映射 / 门禁同步。
- 交付 fr-FR 与 de-DE 两个语言：各 18 模块 / 1810 键，按「语言 × 6 模块」三批翻译，以 `ui-ready` 启用（可切换、可访问、不索引）。
- 完成 8 语就绪度验收：切换器、运行时 loader、邮件、fallback、noindex 与全量门禁；ru-RU / pt-BR 留作阶段 36。
- 不改默认语言、认证端点、路由前缀策略与应用 SEO 索引口径；不升级任何语言为 `seo-ready`。

## 2. 决策记录（2026-12-12）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D183 | 阶段范围 | 采用方案 C：文档站 i18n 路径统一 + fr-FR / de-DE 两语翻译；ru-RU / pt-BR 留阶段 36 | 用户 2026-12-12 在范围选择页选择 C；12 小条目可容纳在单阶段 10–15 区间 |
| D184 | 文档站目录与前缀 | 英文源迁到 `docs/i18n/en-US/**`，VitePress locale key / 路由前缀统一为 `en-US`；翻译说明迁到 `docs/i18n/translation.md` | 现状 `/en/` 与 `en-US` 不统一；momei / caomei-ui 均以 `docs/i18n/<locale>/` 组织翻译 |
| D185 | 旧 `/en/**` URL | M1.1 先验证 VitePress 是否支持低成本别名；**默认接受文档站 URL 变更**，更新全部站内链接并在发布说明标注；不新增大批 HTML 跳转页 | GitHub Pages 无服务端重定向；为 17 篇旧页维护跳转页超出本阶段容量 |
| D186 | 翻译质量口径 | fr-FR / de-DE 均采用 `machine+glossary`、`nativeReview=false`、`readiness=ui-ready`、`indexable=false` | 与 es-ES / ja-JP / ko-KR 口径一致；[i18n 规范 §5.1 / §13](../../standards/i18n.md#51-译文来源与标注阶段-8-起) |
| D187 | 执行顺序 | M1 文档路径 → M2 fr-FR → M3 de-DE → M4 8 语就绪度 → M5 收口；每语言 3 批完成后启用，不提前暴露 TODO | 避免 /en 链接与新增翻译叠加返工；每语言启用前 18 模块清零 |
| D188 | 8 语就绪度定义 | 8 语全部 `enabled` / `switchable`，zh-TW / ja-JP / ko-KR / es-ES / fr-FR / de-DE 保持 `ui-ready` / `indexable=false`；仅 zh-CN / en-US 进入 sitemap / hreflang | 不改变既有 SEO 口径；ru-RU / pt-BR 仍为 `draft` |
| D189 | 文档翻译说明归属 | `docs/en/translation.md` 迁到 `docs/i18n/translation.md`，继续作为中英页面映射与术语表 / 批次流程的唯一事实源 | 与目录布局统一；页面映射表路径与 `check-doc-anchors` 同步 |
| D190 | 不做 | 不做 ru-RU / pt-BR、不做 es-ES / fr-FR / de-DE 母语审校、不升级 `seo-ready`、不启用 caomei-ui 多出的 7 语、不做文档国际化第 2 期正文扩容 | 产能与审校不在自动化范围；文档扩容需另立阶段 |

## 3. 现状取证（2026-12-12）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| DOC-I18N-1 | `docs/en/**`、`.vitepress/config.ts` | 英文源目录为 `docs/en/**`，locale key / 路由前缀为 `en` / `/en/`；应用 Registry 使用 `en-US` | 目录与配置 |
| DOC-I18N-2 | `.vitepress/config.ts` | `rewrites: { 'docs/en/:path*': 'en/:path*' }`；`locales.en.link = '/en/'` | 配置行 |
| DOC-I18N-3 | `docs/en/translation.md` | 页面映射表以 `/en/**` 为英文路由；术语表 / 批次流程位于该文件 | 文件 §7–§9 |
| I18N-6 | `i18n/config/locale-registry.ts` | 当前 6 语启用（zh-CN / en-US / zh-TW / ja-JP / ko-KR / es-ES）；fr-FR / de-DE / ru-RU / pt-BR 仍 `draft` + TODO 占位 | `pnpm i18n:check` |
| I18N-7 | `i18n/locales/fr-FR/**`、`de-DE/**` | 各 18 模块 / 1810 键，值 100% 为 `TODO:` 占位 | `grep -c TODO:` |
| CI-1 | GitHub Actions | 阶段 34 head `fd147239`：Test / Deploy VitePress / Run TODO to Issue / CodeQL / Release 成功；Docker 重跑后成功；Dependabot Updates 因 css-what medium 上游无修复失败 | `gh run list` |
| GH-1 | GitHub | open PR 0；open issue：`#782` 周审计追踪、`#114` 反馈 / 交流群，无阻塞本阶段的代码事项 | `gh pr list` / `gh issue list` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | 文档站 i18n 路径统一 | 3 | `docs/i18n/en-US/**` + `/en-US/**`；VitePress、页面映射、门禁、链接与验证 |
| M2 | fr-FR 翻译与启用 | 3 | core / business / admin 三批 18 模块，provenance 与 Registry 启用 |
| M3 | de-DE 翻译与启用 | 3 | 同上 |
| M4 | 8 语就绪度验收 | 1 | 切换器 / loader / 邮件 / fallback / noindex / 全量 i18n 门禁 |
| M5 | 收口 | 2 | 全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **5 大条目 / 12 小条目**：大条目 5 处于 3–8 区间；小条目 12 处于 10–15 建议区间。
- **commits 12–16 / files 55–70 / 代码与译文行 4500–5000**（fr-FR / de-DE 各 1810 键，按值替换计约 3620 行；文档迁移与门禁约 400–600 行）。
- **单小条目上限**：≤10 文件 / 800 行；翻译按「语言 × 6 模块」分批，每批 6 个 JSON；文档迁移单独成条，不夹带翻译。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。M1.2 / M1.3 依赖 M1.1 完成；M2 / M3 各自三批完成后再启用；M4 依赖 M2 / M3；M5 依赖 M1–M4。每完成一个小条目做一次条目提交。

## 7. 不做什么

- 不交付 ru-RU / pt-BR，不做任何语言的母语审校与 `seo-ready` 升级。
- 不做 es-ES / fr-FR / de-DE 的核心页视觉基线重采（仅保留语言切换与 noindex 断言）。
- 不做文档国际化第 2 期正文扩容（integrations / login-config / API 摘要）。
- 不调整 caomei-ui 17 语、不启用多出的 7 语。
- 不改默认语言、认证端点、`trustedOrigins`、应用路由前缀与 SEO 索引口径。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| `/en/**` → `/en-US/**` 造成外部链接 404 | M1.1 先验证别名 / 重定向能力；默认接受 URL 变更并在发布说明标注；站内链接全量更新，`docs:anchors` 阻断残留 |
| `docs/i18n/` 与 VitePress `srcDir` / `rewrites` 解析不一致 | M1.1 先做最小构建实验（单页迁移 + `docs:build`），确认后再批量移动；`docs:anchors` / vitest 同步 |
| 两语翻译量导致阶段超时 | 严格按语言 × 6 模块三批；每批独立提交与门禁，不跨语言混批 |
| 翻译质量不可控 | 术语表 + 占位符同构 + `nativeReview=false` + 不索引；`i18n:check` / `check-provenance` 阻断结构问题 |
| Dependabot css-what 失败被误判为本阶段回归 | 记录为上游阻塞（cheerio-select 2.1.0 固定 css-what ^6），本阶段不处理 |

## 9. 里程碑与验收

- **M1**：英文树位于 `docs/i18n/en-US/**`，路由 `/en-US/**`；VitePress 配置、页面映射、英文导航 / 侧栏、`check-doc-anchors` 前缀与测试全部更新；`pnpm docs:build` / `docs:anchors` / `lint:md:check` 通过；三档浏览器核对 `/en-US/` 切换。
- **M2**：fr-FR 18 模块 1810 键完成，`TODO:` 0、占位符 / 类型同构；`ui-ready` 启用（`indexable=false`）；provenance 登记；`i18n:check` / `test:i18n` 通过。
- **M3**：de-DE 同 M2。
- **M4**：8 语启用；切换器 8 项、运行时 loader / 邮件覆盖 8 语；仅 zh-CN / en-US 可索引；全量 i18n 与定向测试通过。
- **M5**：全量门禁与 CI 通过；阶段归档、索引、roadmap、backlog 与 `.session` 同步；ru-RU / pt-BR 候选留在 backlog。
    - **2026-12-12 执行记录**：M1–M5 全部交付，事实、提交 hash 与 Review Gate 见 [收口记录](./2026-12-12-phase35-closure.md) 与 [门禁证据](./2026-12-12-phase35-gate-evidence.md)；CI 未运行（未推送）。
