# 2026-12-08 阶段 32 M5.1：全量文档门禁与双语构建

> **状态**：本地门禁全绿；VitePress 部署与 CI 复验随阶段收口提交一并记录。
> **范围**：`docs/en/**`（17 页）、`README.en-US.md`、`.vitepress/config.ts`、`docs/plan/todo.md`、`docs/en/translation.md`。

## 1. 门禁结果

| 门禁 | 命令 | 结果 |
| :--- | :--- | :--- |
| 文档链接与锚点 | `pnpm docs:anchors` | 通过（锚点 266 文件 / 链接 18 文件） |
| Markdown 规范 | `pnpm lint:md:check` | 通过 |
| 双语构建 | `pnpm docs:build` | 通过（37.39s；`dist/en` 17 个页面） |
| 规划机检 | `pnpm planning:check` | 通过 |
| AI 资产治理 | `pnpm ai:check` | 通过 |
| 审计节奏机检 | `pnpm audit:check` | 通过 |
| ESLint | `pnpm lint` | 0 error（23 条既有 warning） |
| 类型检查 | `pnpm typecheck` | 通过 |
| 单元测试 | `pnpm test` | 不在本条验收范围，结果随 M5.2 收口记录 |

## 2. 英文站覆盖面

| 目录 | 页面 |
| :--- | :--- |
| 入口 | `docs/en/index.md` |
| 治理 | `docs/en/translation.md`（术语表 / 同步规则 / 滞后登记） |
| deployment | `index`、`database`、`nodejs`、`docker`、`vercel`、`cloudflare`、`local-https` |
| usage | `index`、`comparison`、`getting-started`、`user-management`、`app-integration`、`demo`、`faq`、`troubleshooting` |
| README | `README.en-US.md`（与 `README.md` 互链） |

英文侧栏只收录上述页面；未翻译页面（`design/`、`plan/`、`standards/`、`archive/`、`development/`、`api/`、`deployment/integrations/`、`login-config/`）从英文页以 `/docs/...` + `(Chinese)` 指回。

## 3. 已知例外

| 例外 | 位置 | 理由 |
| :--- | :--- | :--- |
| 代码块内 3 处 CJK | `docs/en/deployment/docker.md` | `grep -E "(数据库\|Database)"` 等双语日志匹配模式，删除中文分支会改变命令语义 |
| 语言切换标签 | `README.en-US.md`、站点 nav、`docs/en/translation.md` §3 说明 | `简体中文` 是语言菜单的显示名，翻译规则需引用它 |
| 术语表中文词条 | `docs/en/translation.md` | 维护页，术语表必须引用中文源词 |

## 4. 链接与锚点

- 英文页相对链接、站点绝对链接与 `(Chinese)` 回链均由 `docs:anchors` 文件级检查覆盖；英文 nav / sidebar 条目由同一脚本校验目标页面存在。
- 本轮修正：`docs/en/deployment/index.md` 的 `./nodejs#2-configure-environment-variables`；中文 `docs/deployment/index.md` 两处历史失效锚点（Node.js / Vercel 环境变量小节）。
- 中文存量死链（约 67 处）仍由 `ignoreDeadLinks: true` 放行，登记 backlog §3.2，不在本阶段收窄。

## 5. 未覆盖边界

- 英文内容为 AI 起草，人工可读性校对不在本阶段范围内（阶段登记「阶段外」条款）。
- `docs/deployment/integrations/`、`login-config/` 与 API / 设计 / 规范类文档不翻译，英文站不提供入口。
- 语言切换当前只回各语言首页（`i18nRouting: false`），按页映射登记 backlog。
