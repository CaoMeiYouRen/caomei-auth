# 2026-12-02 阶段 25 收口记录：安全凭据与 OAuth 边界收口

> **状态**：本地收口（推送与 CI 待执行；`security:alerts` 本地缺 token 未跑）。
> **归档**：[todo-archive-phases-25](../../plan/archive/todo-archive-phases-25.md)、[roadmap-phases-25](../../plan/archive/roadmap-phases-25.md)；范围与决策见 [阶段 25 范围登记](./2026-12-02-phase25-registration.md)。

## 1. 交付结论

| 大条目 | 结论 | 提交 |
| :--- | :--- | :--- |
| M1 管理端会话凭据收敛 | 已闭环 | `634ede4` |
| M2 OAuth fragment 存量数据卫生 | 已闭环 | `83966fa`、`555fed6`、`e31d042` |
| M3 OAuth 校验与登录语义 | 已闭环 | `161d791`、`555fed6`、`e31d042` |
| M4 依赖安全告警收敛 | 已闭环（M4.1 由阶段 24 收尾批次完成） | `87bc35b`、`6a466a2` |
| M5 整改留痕与阶段收口 | 已闭环 | `6a466a2`、收口提交 |

## 2. 质量门（本地）

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm lint` / `lint:css` | 通过（ESLint 0 error，29 warning 均为既存） |
| `pnpm typecheck` | 通过 |
| `pnpm test` | 253 文件 / **1899** 用例通过 |
| `pnpm test:coverage` | statements 79.59%（7553/9489）/ branches 67.57% / functions 72.76% / lines 79.75% |
| `pnpm build` | 通过（Nitro 68.80 MB） |
| `migration:check-imports` / `migration:check-budget` | 通过（入口 CSS +5.03%，上限 +10%） |
| `i18n:check` / `ai:check` | 通过 |
| `lint:duplicate` | 3.78%（阈值 5%） |
| `docs:anchors` / `planning:check` | 通过（锚点扫描 209 文件） |
| `pnpm test:visual --grep 用户会话` | 改动前通过（2 例）；改动后复跑被容器内 better-sqlite3 编译失败阻断（环境问题） |
| `pnpm security:alerts` | 本地未跑（缺 `DEPENDABOT_TOKEN` / `GH_TOKEN`），CI 发布门禁执行 |

## 3. Review Gate 轮次

| 轮次 | 结论 | 主要内容 |
| :--- | :--- | :--- |
| M1 R1 | Reject | 新撤销接口绕过 Demo 写保护；两个新端点缺 401/403 单测；Demo 会话仍生成 `sessionToken`；审计目录未同步 |
| M1 R2 | Pass | Demo 守卫补前缀与单测、401/403 断言、Demo 令牌清理、审计目录同步；`take: 50` 静默截断降级为 suggest 并登记 backlog |
| M2–M5 R1 | Reject | 写入 / 回显链路仍按裸逗号拆分（含 PUT 字符串形态 200 但静默不更新）；收口记录预写未发生的 Pass；M5.1 记录文件数与汇总断言与历史不符；fragment 尾随 `#` 漏判；数组形态缺 `min(1)` |
| M2–M5 R2 | Pass | 修复 RG-B01（统一 `normalizeRedirectUris` 并补接口级回读测试）、RG-B03（文件数与汇总句修正）、RG-W01–W03；RG-W07–W10 随收口提交清理 |

审查记录：`artifacts/review-gate/2026-12-02-phase25-m1-r{1,2}.md`、`2026-12-02-phase25-m2m5-r{1,2}.md`（`artifacts/` 不入库）；R2 结论以本行回填为准。

## 4. 关键事实

- `splitRedirectUriInput` 只在「逗号 / 空白后紧跟 URI scheme」处切分，query 内逗号与空白保留，且不静默改写地址本体；纯分隔符 token 被丢弃，空串因此无法绕过非空校验。管理端 `redirectURLs` 已改为数组契约（`555fed6`）。
- `OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI` 默认关闭，开启后仅放行 `localhost` / `127.0.0.1` / `[::1]` 的 http 回调且拒绝带凭据 URL；生产必须保持关闭。
- 微博 `users/show` 官方字段表无 `email` / `email_verified`，邮箱属单独申请的高级权限且不带验证状态，故 `emailVerified` 固定 `false`。
- 会话撤销复用 admin 插件（非直接删库），cookie cache 与 secondaryStorage 两条配置下 `get-session` 均在撤销后立即失效（集成测试覆盖）。
- Demo 守卫按危险路径前缀拦截；新增管理端写接口必须同步登记，否则 Demo 部署可真实写库（本轮 RG 拦截）。

## 5. 未覆盖边界

- `pnpm security:alerts` 与推送后的 CI（Test / Visual Regression / Docker）待执行；`tar` 豁免 2026-12-31 到期前需再次复核。
- Demo 模式端到端（撤销按钮 403 提示）未做人工浏览器验证。
- 管理端会话列表 `take: 50` 静默截断未补 `total` / 分页，已登记 backlog。

## 6. 后续候选

- 管理端自身会话行禁用撤销按钮（RG-S1）、自撤销 409 语义（RG-S3）、日志与会话列表共享序列化函数（RG-S4）、会话列表分页（RG-W3 残余）——见 [backlog](../../plan/backlog.md)。
- 阶段 26 候选：caomei-ui 高级组件替换（图表 / 二维码，先建视觉基线），待用户授权后另行立项。
