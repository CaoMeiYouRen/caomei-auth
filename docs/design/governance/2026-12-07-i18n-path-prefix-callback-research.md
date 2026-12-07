# 2026-12-07 调研：路径前缀 i18n 对认证回调的影响

> **状态**：调研结论，2026-12-07；未登记阶段，结论与候选见 [backlog §3.2](../../plan/backlog.md#32-质量与测试)。
> **问题来源**：用户反馈「切换语言采用路径前缀（`/en-US/...`），在部分路径回调时可能出问题，请调研是否真实存在」。
> **口径**：只评估「是否失效 / 是否安全」与「是否有可复现的语言丢失」；不修改行为。

## 1. 结论

**不构成回调失效或安全问题，但存在 2 处确认的语言丢失 + 1 处待验证假设。**

| 判断 | 结论 |
| :--- | :--- |
| 认证回调是否会因路径前缀失效 | **不会**。认证端点全部在 `/api/auth/**`，不带 locale 前缀；外部回调 URI 由 `AUTH_BASE_URL` + `/api/auth/callback/*` 或客户端自有地址构成；`trustedOrigins` 只校验 origin，不校验路径 |
| OAuth / OIDC 授权入口 | **已处理**。`oauth-entry/login|consent`按语言 Cookie 补前缀（`server/utils/oauth-entry.ts`），只消费 query，Location 恒为站内路径 |
| 站内路由守卫 | **已处理**。`middleware/auth.global.ts` 用 `stripLocalePrefix` 判断业务路径，重定向用 `localePath('/login')` |
| 语言切换 | **正常**。`useI18n().setLocale` 走 Nuxt i18n 路由切换，保留 path / query；`localePath` 对已是绝对地址的输入原样返回，对已带前缀的路由由路由器匹配，未见双前缀证据 |
| 语言丢失 | **2 处确认**（服务端 2FA 挑战、社交回调），**1 处待验证**（注册 / 验证默认回调 `/` 可能被 root 语言检测兜住） |

## 2. 语言丢失点（按影响排序）

| 编号 | 位置 | 现象 | 证据 |
| :--- | :--- | :--- | :--- |
| I18N-CB-1 | `server/utils/two-factor-coverage/channels.ts:131-133`（`buildChallengeRedirect`） | 2FA 覆盖挑战由服务端返回 `ctx.redirect('/login?twoFactor=1...')`，不带 locale 前缀；`en-US` 用户回到 zh-CN 登录页 | `server/utils/two-factor-coverage/plugin.ts:60` 调用；`login` 未使用 `localePath` |
| I18N-CB-2 | `composables/use-login-flow.ts:428`、`composables/use-profile-flow.ts:144` | 社交登录 / 绑定回调写死 `${origin}/profile` 或 `${AUTH_BASE_URL}/profile`，未带当前语言前缀 | 同文件；SSO 登录已正确使用 `localePath('/profile')`（`use-sso-login-flow.ts`） |
| I18N-CB-3 | 注册 / 邮箱验证未显式传 `callbackURL`（待验证） | better-auth 默认回调 `/`；但 `detectBrowserLanguage.redirectOn: 'root'` 与 `i18n/localeDetector.ts` 可能在 `/` 按 Cookie / Accept-Language 重定向到目标语言，实际是否丢失语言需实测 | `composables/use-register-flow.ts` 未传 callbackURL；`nuxt.config.ts:97-102`；`i18n/localeDetector.ts:10-30`；magic-link 插件已挂载但当前无 UI 入口，不计入可复现场景 |

## 3. 为什么不是「回调失效」

1. **认证端点不参与本地化**：`/api/auth/**` 由 `server/api/auth/[...all].ts` 托管，`isLocalizedApiPath` 只影响 `Content-Language` 响应头，不改变路径。
2. **外部回调 URI 是 origin + 固定 API 路径**：GitHub / Google / SSO provider 注册的回调为 `https://<host>/api/auth/callback/<provider>` 或 `/api/auth/sso/callback/<providerId>`，与 locale 无关。
3. **`trustedOrigins` 只比较 origin**：`lib/auth/base-options.ts` 配置 `trustedOrigins: [AUTH_BASE_URL]`；`/en-US/...` 与 `/...` 同源，不会触发来源校验失败。
4. **`callbackURL` / `redirect` 校验只看是否站内相对路径**：`resolveSafeRedirect` 拒绝协议、`//`、反斜杠与控制字符；带不带 locale 前缀都被接受。
5. **OAuth 同意页与登录页由服务端按 Cookie 补前缀**：`resolveOAuthEntryPath` 明确丢弃 pathname / host / scheme，只保留 query，避免开放重定向。

## 4. 双前缀风险评估

- `localePath`（`@nuxtjs/i18n`）对字符串输入先解析为路由对象；已带 `/en-US` 的路径会匹配到对应 locale 路由，不会再次加前缀。当前未发现线上双前缀证据。
- 风险在于「未带前缀的路径 + 当前语言」与「已带前缀的路径 + 当前语言」混用时，回跳语言以**当前页面语言**为准，而非 `redirect` 里的前缀；I18N-CB-1 正是这种错位。
- `localePath` 对已是绝对地址的输入原样返回；对已带前缀的路径按当前 locale 重写为对应 locale 路由（`@nuxtjs/i18n@10.7.0` `dist/runtime/routing/routing.js:3-6`、`routing/context.js:47-74`），不会产生 `/en-US/en-US/...`。
- 建议把「不双前缀」断言加到 `tests/unit/scripts/locale-paths.spec.ts` 或 i18n 路由单测，复用现有门禁。

## 5. 建议修复范围（拆为独立候选）

1. `buildChallengeRedirect` 增加 locale 参数：优先取 `callbackURL` 的合法前缀，其次读请求语言 Cookie，最后回落默认语言。
2. 社交登录 / 绑定回调改用 `localePath('/profile')` 生成绝对地址（`new URL(localePath(...), origin)`）。
3. 先实测 I18N-CB-3（带 `i18n_locale=en-US` 打开 `/`，确认 root 检测是否重定向）；若确认丢失语言，再为注册显式传 `callbackURL`。邮箱变更已在前端传 `localePath('/profile')`，无需修复。
4. 补回归：服务端挑战跳转、社交回调为对应语言前缀；「不双前缀」断言复用 `locale-paths` 单测。
5. **门禁联动**：`scripts/quality/check-locale-paths.mjs` 的 `JUMP_FIELDS` 已覆盖 `callbackURL` / `errorCallbackURL` / `redirectTo` / `returnTo`，但只匹配字面量，I18N-CB-2 的模板字符串（`` `${origin}/profile` ``）会逃逸；修复时需补模板字面量覆盖或收紧 `locale-paths-baseline.json`，避免只修代码留下同类口子。

## 6. 未覆盖边界

- 未启动完整服务做真实 OAuth 往返；结论基于路由、中间件、上游 better-auth 配置与代码路径。
- 未验证 `@nuxtjs/i18n` 对「已带其它 locale 前缀」输入的完整矩阵，仅按实现与现有用例判断无双前缀。
- 外部 IdP 侧的回调白名单不在本仓库控制范围。
- 邮件模板页脚使用 `${AUTH_BASE_URL}/privacy`、`/terms`（`server/utils/email/templates-fallback.ts`），非默认语言用户点击会落到 zh-CN 页面；不属于认证回调，属同类轻量语言丢失，未纳入本次确认项。
