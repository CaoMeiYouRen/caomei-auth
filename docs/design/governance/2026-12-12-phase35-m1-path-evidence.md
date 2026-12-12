# 2026-12-12 阶段 35 M1 证据：文档站 i18n 路径统一

> **状态**：M1.1–M1.3 已交付；本记录为 M1.3 验证证据。
> **范围**：`docs/en/**` → `docs/i18n/en-US/**`、`docs/i18n/translation.md`、VitePress locale / rewrites、页面映射、门禁与链接。
> **决策**：[D184 / D185 / D189](./2026-12-12-phase35-registration.md#2-决策记录2026-12-12)。

## 1. 迁移与配置

| 项 | 结果 |
| :--- | :--- |
| 源文件迁移 | `git show --stat --find-renames 1351a674`：17 个 `docs/en/**` 与 `translation.md` 均以 rename 形式记录（100% / 76% similarity） |
| VitePress rewrites | `docs/i18n/en-US/:path*` → `en-US/:path*` |
| locale | key `'en-US'`、`lang: 'en-US'`、`link: '/en-US/'`；nav / sidebar 全部 `/en-US/` |
| 页面映射 | `docs/i18n/translation.md` §7 全部 `/en-US/`；`EN_HOME=/en-US/` |
| 门禁 | `EN_LOCALE_PREFIX=/en-US/`；英文目录 / 覆盖 / rewrites 测试同步 |
| 术语表路径 | `TRANSLATION_POLICY.glossaryPath=docs/i18n/translation.md#8-glossary-for-ui-messages` |

## 2. 构建产物

- `pnpm docs:build` 成功；生成 `.vitepress/dist/en-US/**` 与 `.vitepress/dist/i18n/translation.html`。
- 旧 `.vitepress/dist/en/**` 不再生成；访问 `/en/deployment/docker` 返回 404（D185 授权取舍，不提供 301）。
- 站点未配置 sitemap / hreflang 生成，W3 的 SEO 产物检查为 N/A。

## 3. 浏览器核对

以 `vitepress preview` + Playwright 在 1440 / 1024 / 768 / 375 四档核对（等 hydration 完成后读取）：

| 页面 | 结果 |
| :--- | :--- |
| `/docs/deployment/docker` | `html lang=zh-CN`；切换器 href `/en-US/deployment/docker`，`hreflang=en` |
| `/en-US/deployment/docker` | `html lang=en-US`；切换器 href `/docs/deployment/docker`，`hreflang=zh-CN` |
| 375px 移动端 | 导航抽屉切换器 href 同上，44px 触控高度 |
| `/en/deployment/docker` | 404（旧前缀不再服务） |

## 4. 残留检索

- `docs/`、`README.md`、`README.en-US.md`、`AGENTS.md`、`CLAUDE.md`、`scripts/`、`.vitepress/`、`tests/` 中检索 `docs/en/` 与 `/en/`：仅命中阶段 35 计划 / 历史归档记录（描述迁移前状态），运行代码与当前文档无残留。
- `docs/i18n/translation.md` 是维护页，不进入 nav，但保持站点可访问；文件 §1 已标注「maintenance page, not part of the end-user documentation tree」。

## 5. 门禁

- `pnpm docs:build`：通过。
- `pnpm docs:anchors`：283 文件通过。
- `pnpm lint:md:check`：通过。
- `pnpm vitest run tests/unit/vitepress/i18n-page-map.spec.ts tests/unit/scripts/doc-anchors.spec.ts tests/unit/i18n/translation-provenance.spec.ts`：52/52 通过。
