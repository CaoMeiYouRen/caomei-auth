# 阶段 39 里程碑：英文文档优化（文档国际化第 2 期）

> 归档日期：2026-12-17。阶段正文见 [todo-archive-phases-39](./todo-archive-phases-39.md)，收口记录见 [2026-12-17-phase39-closure](../../design/governance/2026-12-17-phase39-closure.md)，范围登记见 [2026-12-16-phase39-registration](../../design/governance/2026-12-16-phase39-registration.md)。

- **M1 英文待同步修正**：英文首页对齐中文任务入口（部署 / 应用接入 / 登录配置 / 选型参考）；getting-started 改为应用接入最短路径并补 S256 PKCE 流程；FAQ 补主题索引、Node.js 版本对齐 `package.json` engines；docker / database / app-integration 补页首任务入口与完整 HTML 单文件示例、移动端 PKCE FAQ；`translation.md` §5 全部 6 条 pending 清零。
- **M2 基础登录配置英文翻译**：`en-US/login-config/` 交付总览、匿名、邮箱、短信 4 篇英文文档，与中文源逐段同构并保留 `zh-source`；含短信 840 行单页成组。
- **M3 社交登录配置英文翻译**：`en-US/login-config/social/` 交付 GitHub / Google / Microsoft / Apple / Twitter / Discord / Facebook / 微博 / QQ / 微信 / 抖音 11 篇，回调域 / scope / 环境变量与中文源一致。
- **M4 api 英文翻译**：`en-US/api/` 交付概览 / 认证 / 用户 / OAuth / 文件 / 管理员 6 篇，保持端点路径、参数、示例、状态码与 SSO 脱敏口径，管理员 999 行单页成组。
- **M5 英文站接入与门禁**：en-US nav 增 Login configuration / API，侧栏补 6 组 37 链接（只列已翻译页）；`translation.md` §1 范围、§5 台账 21 行、§7 页面映射 21 行与 `documentation.md` §6 同步；清理英文页与 README.en-US 的中文旧链接；`docs:anchors` / `docs:build` / `docs:front-door` 与 1440 / 390 浏览器核验通过。
- **M6 收口**：全量门禁通过；CI 在 `6df5d53b` 全绿；阶段正文、索引、roadmap、backlog、收口记录与 `.session` 同步。

## 关键取舍

- 英文页与中文源 1:1 同构，保留 `zh-source`、术语表与中文-only 链接 `(Chinese)` 口径；译文为机器翻译 + 术语表 / 人工抽检（D218 / D220）。
- 页面映射 21 行随各翻译条目先落地（`docs:anchors` 要求每个英文页都有映射），M5.1 统一接入导航并复核 37 页覆盖。
- M5.1 首轮 Review Reject 后补 en-US 侧栏 Facebook 项并复验 37 链接；中文侧栏既有漏列 Facebook 未改动（D217 仅限英文 nav / sidebar），留待后续评估。
- 不改产品运行时、i18n UI 语言包、认证端点、数据库、部署配置与 `AGENTS.md`；文档站维持 zh-CN + en-US 双语（D217 / D221）。

## 未覆盖边界 / 后续方向

- 英文译文未做母语审校；`deployment/integrations/` 5 篇与 `design/**` / `plan/**` / `standards/**` / `archive/**` / `development/**` 保持中文单语。
- hreflang / sitemap 与 `docs:front-door --strict` 未做；`docs:front-door` 保持 warning-only。
- UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH）列为阶段 39 收口后优先方向，需另行立项授权，不提前占号。
- 旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）保留 backlog；阶段结束后无已授权下一阶段。
