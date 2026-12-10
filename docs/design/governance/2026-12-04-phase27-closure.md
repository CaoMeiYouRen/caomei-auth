# 2026-12-04 阶段 27 收口记录：认证内核拆分与管理端体验收口

> **状态**：已收口并推送，CI `9d1fe77` 全绿。
> **归档**：[todo-archive-phases-27](../../plan/archive/todo-archive-phases-27.md)、[roadmap-phases-27](../../plan/archive/roadmap-phases-27.md)；范围与决策见 [阶段 27 范围登记](./2026-12-03-phase27-registration.md)。

## 1. 交付结论

| 大条目 | 结论 | 提交 |
| :--- | :--- | :--- |
| M1 认证内核拆分 | 已闭环 | `837d47e`、`9346785`、`4e55663` |
| M2 管理端会话列表收尾 | 已闭环 | `4ad962d`、`f509858`、`8254470`、`02a65f9`、`184d60d` |
| M3 体验与文档补位 | 已闭环 | `3278971`、`3a75058`、`6d45487`、`c885ff4`、`962dd00`、`a6deb00`、`588a661` |
| M4 DataTable 服务端排序口径 | 已闭环 | `a6d9867`、`729b152`、`7269673`、`92d094a`、`73390ab`、`73a48d2` |

回填提交 `00bbd40`、`9aa24bf`、`72245fd`、`9d1fe77` 只同步进度表 / 文档，不计入大条目容量。

## 2. 质量门

| 门禁 | 结果 |
| :--- | :--- |
| CI `9d1fe77` Test | 通过（含 **432** 条视觉回归与 `coverage:check`） |
| Publish Docker Image | 通过（`amd64` / `arm64` 与发布前安全告警门禁） |
| Deploy VitePress / CodeQL / TODO to Issue | 通过 |
| `pnpm typecheck` | 通过 |
| `pnpm test` | 通过 |
| `pnpm build` | 通过 |
| `pnpm i18n:check` | 通过（10 语言包同构） |
| `pnpm lint` / `lint:css` / `lint:duplicate` | 通过（ESLint 0 error，27 warning 均为既存；jscpd 3.89%） |
| 文件规模 / Playwright 镜像 / 文档锚点 / `planning:check` | 通过 |

## 3. Review Gate 轮次

| 轮次 | 结论 | 主要内容 |
| :--- | :--- | :--- |
| R1 | Reject | 截断提示把 `total` 当展示条数；规划表未回填。另有配置类型退化、用户字段透传、契约强度等 warning |
| R2 | Reject | B1 已闭环；B2 仍差 `todo.md` 回填 |
| R3 | Pass | `todo.md` / backlog 回填完成；补审计轮次与 M3 提交归属 |
| R4 | Pass | 覆盖率分母修正、默认单元格视觉复刻、2FA 元素基线、VitePress 标题转义均通过；无 blocker |

审查记录：`artifacts/review-gate/`（不入库）。

## 4. 关键事实

- `lib/auth.ts` 599 → 42 行；底座、钩子、插件、OAuth Provider、SSO 拆到 `lib/auth/`；插件注册顺序与配置值不变，`satisfies` 恢复回调类型与多余属性检查。
- 管理端会话列表统一走 `toAdminSessionView`，只下发 `id/name/email/image` 展示字段；当前登录会话行禁用撤销，服务端 409 兜底；超过 50 条返回 `total` / `truncated` / `limit`。
- 根路径 `zh-HK` / `zh-MO` / `zh-Hant-HK` 统一协商到 `zh-TW`；别名查表大小写不敏感。
- DataTable 受控排序改用中性 accessor，三页当前页不再被客户端二次排序；日期列用 `dataTableCellText` 复刻默认 `CaomeiTooltipText` 单元格。
- 新增 `two-factor-dialogs.visual.spec.ts`：备份码元素基线 + 验证码错误表单 / Toast 元素基线，不依赖真实 2FA 账号。
- 文档补齐 `/api/admin/sso/providers` 五类端点；`{id}` / `{client_id}` 结尾标题转义，修复 VitePress 空 id 构建失败。

## 5. 未覆盖边界

- captcha 启用态与提交中 / 提交成功 Toast 视觉仍受 provider / 网络延迟限制。
- SSO 创建 / 更新响应仍回显明文 `clientSecret`；最终应抽 `sanitizeSsoProvider()` 统一四个入口。
- `manualSorting` 透传仍为 caomei-ui 上游候选，当前用中性 accessor 规避。
- facebook / twitter 历史单复数 `scopes` 字段是否实际生效未复核。
- 多标签页下 `authClient.useSession()` 与 409 的竞态未做浏览器级验证。

## 6. 后续候选

- 上游 `manualSorting` 透传、SSO 响应脱敏、sortable 列 `cell` / 插槽守卫、captcha 视觉覆盖条件。详见 [backlog](../../plan/backlog.md) 与 [roadmap](../../plan/roadmap.md)。
