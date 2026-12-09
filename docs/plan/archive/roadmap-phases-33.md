# 阶段 33 里程碑：i18n 回调修复与语言面治理

> 归档日期：2026-12-09；阶段正文见 [todo-archive-phases-33](./todo-archive-phases-33.md)，收口记录见 [2026-12-09-phase33-closure](../../design/governance/2026-12-09-phase33-closure.md)，范围登记见 [2026-12-08-phase33-registration](../../design/governance/2026-12-08-phase33-registration.md)。

- **M1 回调语言修复（完成）**：`buildChallengeRedirect` 增加 locale 参数，按 Locale Registry 前缀补语言并在缺失 / 未知语言时回退默认语言（默认语言无前缀）；回跳目标先 `stripLocalePrefix`，登录页继续用 `localePath(redirect)` 重建，避免双前缀；社交登录与绑定 `callbackURL` 改为 `localePath('/profile')`，与 SSO 口径一致；注册默认回调 `/` 实测不丢语言，只补断言（`redirectOn: 'root'` + `localeDetector`）。
- **M2 门禁与回归（完成）**：`check-locale-paths` 新增回调字段模板字面量规则，`normalizeTemplateLiteral` 按 `${…}` 括号深度剥离静态片段；回调字段与跳转别名正则改由常量生成；补 2FA（服务端两层）、社交登录 / 绑定、注册默认回调与「不双前缀」回归用例。
- **M3 收口（完成）**：全量本地门禁通过（2043 用例）；门禁证据、归档、索引、roadmap、backlog 与 `.session` 同步；`AGENTS.md` 无需变更。
- **后续义务**：`Request` 级 locale 解析从邮件模块上移已登记 backlog §3.2；2FA 挑战跳转的浏览器级验证、停用语言前缀作为 `callbackURL` 的行为登记为已知边界（暂不排期）；回跳语言以请求语言为准，`callbackURL` 自带其它语言前缀会被改写，属既定口径。
