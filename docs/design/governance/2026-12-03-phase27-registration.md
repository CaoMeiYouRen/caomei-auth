# 2026-12-03 阶段 27 范围登记：认证内核拆分与管理端体验收口

> **状态**：2026-12-03 经用户在候选页选择方案 A「认证内核拆分与管理端体验收口」立项。
> **阶段编号**：**27**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：4 大条目 / 13 小条目（[规划规范](../../standards/planning.md) §4）；M4 于 2026-12-03 经用户授权追加。

## 1. 目标

- 把 `lib/auth.ts`（599 行）按「底座配置 / 认证钩子 / 插件装配 / OAuth 与 SSO 配置」拆到 `lib/auth/`，`lib/auth.ts` 只保留实例装配与导出，运行行为不变。
- 收尾阶段 25 遗留的管理端会话列表 4 项：自身会话按钮禁用、自撤销 409、日志与会话弹窗共享序列化、超过 50 条会话的分页 / 截断提示。
- 补三个体验与文档缺口：根路径 `zh-Hant` / `zh-HK` 语言协商与 alias 对齐、`/api/admin/sso/providers` API 文档、2FA 绑定 / 挑战弹窗视觉覆盖（利用请求拦截，不依赖真实 2FA 账号）。

## 2. 决策记录（2026-12-03）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D125 | `lib/auth.ts` 拆分边界 | 拆为 `lib/auth/base-options.ts`、`lib/auth/hooks.ts`、`lib/auth/plugins.ts`、`lib/auth/oauth-provider.ts`、`lib/auth/sso.ts`；`lib/auth.ts` 只做组合与导出 | 现文件 599 行、接近 600 行门禁；拆分不改变任何运行时行为，靠既有 auth 契约测试兜底 |
| D126 | 会话列表自身会话处理 | 前端用当前会话 ID 禁用自身行的撤销按钮；服务端仍保留 400 兜底，改为 409 表达冲突 | 避免「点击后才报错」；409 与 REST 冲突语义一致，同步文档与单测 |
| D127 | 会话列表序列化 | 抽 `server/utils/admin-session-view.ts`，日志页与用户会话弹窗共用；列表返回 `total` 与 `truncated` | 两处字段已出现漂移风险；超过 50 条时给明确提示，不引入分页组件 |
| D128 | 语言别名 | 根路径探测与 `matchDetectedLocale` 都识别 `zh-Hant` / `zh-HK` / `zh-MO` → `zh-TW`；不改 i18n Registry 的启用语言 | 与服务端 `server/utils/locale.ts`、邮件协商口径对齐；只补别名，不新增语言 |
| D129 | 2FA 弹窗视觉覆盖 | 用 `/api/security/two-factor/*` 请求拦截构造固定状态，覆盖绑定二维码、备份码、验证码错误三类；captcha 启用态仍受 provider 限制，登记 backlog | 阶段 26 已验证拦截方案可行，不需要真实 2FA 账号 |
| D130 | 本阶段不做 | Admin 数据表移动端卡片化、i18n 10 语、caomei-ui 上游候选（FormItem 必填增强、`manualSorting` 透传，待裁定）、`braces` 依赖升级、多租户 / SDK | 保持 4 大条目 / 13 小条目容量；上游候选留在 backlog |
| D131 | DataTable 服务端排序进入阶段 27 | 新增 M4「DataTable 服务端排序口径」（M4.1 取证与修复、M4.2 契约与文档）；不改 caomei-ui 源码，`manualSorting` 仍为上游候选 | 2026-12-03 用户明确要求「DataTable 条目进入当前 todo」；分页与排序已由上游提供，问题在消费方受控口径与二次排序风险 |

## 3. 现状取证（2026-12-03）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| master 状态 | `8955427` 全绿（Test / Visual Regression 424 / Docker / VitePress / TODO） | `gh run list`、`gh pr list --state open` 为空 |
| `lib/auth.ts` | 599 行；包含 base 配置、hooks、session、emailAndPassword、socialProviders、plugins（username / anonymous / magicLink / emailOTP / oauthProvider / jwt / sso 等） | `lib/auth.ts` |
| 文件规模门禁 | 阈值 600 行，`lib/auth.ts` 599 行 | `pnpm quality:file-size` |
| 会话列表 | 阶段 25 已改为按 ID 撤销；弹窗仍可对自己点击、服务端 400、列表最多 50 条且无 total | `components/admin/users/user-sessions-dialog.vue`、`server/api/admin/users/[id]/sessions.get.ts` |
| 语言协商 | `i18n/config/locale-registry.ts` 的 `AUTH_LOCALE_ALIASES` 含 `zh-Hant` → `zh-TW`；根路径探测仍可能落 zh-CN | `matchDetectedLocale`、backlog §3.2 |
| SSO 文档 | `docs/api/admin.md` 有 SSO 提及但无 `/api/admin/sso/providers` 系列完整条目 | `docs/api/admin.md` |
| 2FA 视觉 | 绑定二维码已在阶段 26 建立基线；备份码、验证码错误态尚无视觉覆盖 | `tests/visual/baseline/two-factor-qr.visual.spec.ts` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 认证内核拆分 | 4 | 底座配置、钩子、插件、OAuth/SSO 分文件，保持行为不变 |
| M2 | 管理端会话列表收尾 | 4 | 自身会话禁用、409、共享序列化、截断提示 |
| M3 | 体验与文档补位 | 3 | 语言别名、SSO API 文档、2FA 弹窗视觉 |
| M4 | DataTable 服务端排序口径 | 2 | 三页受控排序取证、修复与契约测试 |

## 5. 容量基线

- **commits 14–18 / files 35–45 / 行 700–1100**。
- 单小条目 ≤10 文件 / 800 行；纯移动不改逻辑的条目允许只跑定向测试，收口跑全量。

## 6. 执行顺序

M1 → M2 → M3 → M4。

- M1 每个拆分提交后跑 auth 契约 / 单测；M1.4 统一复核文件规模与全量测试。
- M2.1 与 M2.2 可同批（同一前端 / 服务端语义），M2.3 依赖 M2.1 的响应字段。
- M3.3 复用阶段 26 的请求拦截与视觉基线方案。
- M4 可在 M2 后并行，先取证当前页是否被客户端二次排序，再决定列级中性化或明确接受。

## 7. 不做什么

- 不改变 `lib/auth.ts` 暴露的 `auth` / `getAuthInstance` 签名，不改插件顺序与配置值。
- 不新增会话存储、不引入 DataTable 分页组件。
- 不为语言别名新增启用语言；不改 i18n Registry 的 `enabled`。
- 不做 Admin 数据表卡片化、上游组件源码改造、依赖升级；`manualSorting` 透传不在本阶段实现。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 拆分改变插件顺序 / 配置求值顺序 | 每个拆分提交只移动代码不改值；用 auth 契约与全量单测兜底，必要时对比实例配置快照 |
| 拆分后循环依赖 | 子模块只依赖 `utils/shared` 与 `lib/auth/` 内部类型；`lib/auth.ts` 最后组合 |
| 自身会话判断在多标签页失效 | 以 `authClient.useSession()` 的当前会话 ID 为准，服务端 409 兜底 |
| 409 改动破坏既有前端 | 前端只按状态码展示错误，更新单测与 API 文档 |
| 语言别名改动影响既有协商 | 只扩别名集合，不改默认语言与启用语言，补回归测试 |
| 2FA 视觉依赖拦截数据 | 夹具固定 URI / 备份码，断言结构与文案，不接真实账号 |
| DataTable 客户端二次排序取证不准 | 先记录实际请求与渲染顺序；以列级中性排序或明确接受为结论，不伪造排序结果 |

## 9. 里程碑与验收

- M1：`lib/auth.ts` ≤ 250 行且只保留装配；全量 `typecheck` / `test` / `build` 通过；auth 契约测试无回归。
- M2：自身会话行按钮禁用；自撤销返回 409；两处会话列表字段来自同一序列化函数；超过 50 条显示截断提示；单测与 API 文档同步。
- M3：`zh-Hant` / `zh-HK` 根路径协商落到 zh-TW；SSO API 文档完整；2FA 绑定 / 备份码 / 验证码错误视觉基线通过。
- M4：三页排序请求与渲染顺序一致；空排序忽略；契约测试覆盖；规范与 backlog 同步。
- 收口：全量门禁 + Review Gate 放行 + 归档。
