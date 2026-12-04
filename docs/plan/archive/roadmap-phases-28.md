# 阶段 28 里程碑：认证安全与质量收尾

> 归档日期：2026-12-04；阶段正文见 [todo-archive-phases-28](./todo-archive-phases-28.md)，收口记录见 [2026-12-04-phase28-closure](../../design/governance/2026-12-04-phase28-closure.md)。

## 阶段 28: 认证安全与质量收尾（已闭环，2026-12-04）

_目标：关闭阶段 27 复审留下的 SSO 凭据回显、会话安全边界、DataTable 排序列守卫与社交 scope 配置缺口，并在全量门禁通过后收口。_

- **M1 SSO 凭据响应脱敏**：抽 `sanitizeSsoProvider()`，列表 / 详情 / 创建 / 更新四入口统一打码；非法配置改为整段失败关闭。
- **M2 会话安全边界**：撤销自身全部会话返回 409 并禁用入口；会话截断链接带 `userId` 落到按用户过滤的日志页；补多标签页识别回归。
- **M3 DataTable 排序质量收口**：`sortable` 列必须有 `cell` 或同名 `#cell-*` 插槽的静态守卫；`manualSorting` 维持中性 accessor 口径并写入规范 / backlog。
- **M4 社交登录 scope 配置契约**：以真实 provider 复算证明复数 `scopes` 被忽略，facebook / twitter 迁移到单数 `scope`，请求范围默认不变。
- **M5 阶段收口**：全量门禁、CI、归档与收口记录。

> 5 大条目 / 11 小条目；范围、决策 D132–D137 与证据见 [阶段 28 范围登记](../../design/governance/2026-12-04-phase28-registration.md)。CI 结果与未覆盖边界见收口记录。
