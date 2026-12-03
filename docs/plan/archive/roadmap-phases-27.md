# 阶段 27 里程碑：认证内核拆分与管理端体验收口

> 归档日期：2026-12-04；阶段正文见 [todo-archive-phases-27](./todo-archive-phases-27.md)，收口记录见 [2026-12-04-phase27-closure](../../design/governance/2026-12-04-phase27-closure.md)。

## 阶段 27: 认证内核拆分与管理端体验收口（已闭环，2026-12-04）

_目标：把 `lib/auth.ts` 拆成可维护的装配模块并保持行为不变，收尾管理端会话列表 4 项遗留，补齐语言别名、SSO API 文档与 2FA 弹窗视觉覆盖，并落地 DataTable 服务端排序口径。_

- **M1 认证内核拆分**：`lib/auth.ts` 599 → 42 行；底座配置、钩子、插件、OAuth / SSO 分模块，插件顺序与配置值不变。
- **M2 管理端会话列表收尾**：自身会话禁用、自撤销 409、共享 `toAdminSessionView`、`total` / `truncated` 与截断提示。
- **M3 体验与文档补位**：`zh-HK` / `zh-MO` 协商到 zh-TW、SSO providers API 文档、2FA 备份码与验证码错误视觉基线。
- **M4 DataTable 服务端排序口径**：三页中性 accessor 消除当前页二次排序，补静态与交互契约。

> 4 大条目 / 13 小条目；范围、决策 D125–D131 与证据见 [阶段 27 范围登记](../../design/governance/2026-12-03-phase27-registration.md)。CI `9d1fe77` 全绿。
