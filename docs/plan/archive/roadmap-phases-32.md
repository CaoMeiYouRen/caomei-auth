# 阶段 32 里程碑：文档国际化首期

> 归档日期：2026-12-08；阶段正文见 [todo-archive-phases-32](./todo-archive-phases-32.md)，收口记录见 [2026-12-08-phase32-closure](../../design/governance/2026-12-08-phase32-closure.md)，范围登记见 [2026-12-07-phase32-registration](../../design/governance/2026-12-07-phase32-registration.md)。

- **M1 双语结构与治理（完成）**：VitePress `locales`（root `zh-CN` + `en`）与 `rewrites`（`docs/en/**` → `/en/**`）落地；`i18nRouting: false` 避免中文页语言菜单指向不存在的 `/en/<path>`；`check-doc-anchors` 扩展为英文文件级死链、HTML `<a href>`、rewrites 路由与英文 nav / sidebar 条目校验，`docs:anchors` 纳入 `README.en-US.md`；`docs/en/translation.md` 建立术语表、同步规则与滞后登记；`docs.yml` 部署前执行链接门禁。
- **M2 英文 README（完成）**：`README.en-US.md` 覆盖全部章节，与中文 README 顶部互链；命令、环境变量、相对链接逐条核对；语言切换标签登记为唯一 CJK 例外。
- **M3 英文部署文档（完成）**：`deployment/` 7 篇（index / database / nodejs / docker / vercel / cloudflare / local-https）；命令、compose、wrangler 与 SQL 与中文源逐块一致；英文概览与 FAQ 的入口全部切到英文页，integrations 保留 `(Chinese)` 回链。
- **M4 英文使用文档（完成）**：`usage/` 8 篇（index / comparison / getting-started / user-management / app-integration / demo / faq / troubleshooting）；OAuth 参数、角色权限、Demo 限制与 FAQ 一一对应；中文源 5 处 `/docs/guides/*` 死链在英文版改指存在页面并登记。
- **M5 收口（完成）**：全量文档门禁与双语构建通过（英文 17 页）；阶段归档、索引、roadmap 与 backlog 同步，`AGENTS.md` 无需变更。
- **后续义务**：中文存量死链（约 67 处）与 `ignoreDeadLinks` 收窄、语言切换按页映射、文档模板插值转义、docker / faq 源文结构缺陷、README engines 口径五项登记 backlog §3.2；英文内容需人工可读性校对；integrations 与 login-config 的英文翻译未纳入首期。
