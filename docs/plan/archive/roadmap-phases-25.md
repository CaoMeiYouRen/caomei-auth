# 阶段 25 里程碑：安全凭据与 OAuth 边界收口

> 归档日期：2026-12-02；阶段正文见 [todo-archive-phases-25](./todo-archive-phases-25.md)，收口记录见 [2026-12-02-phase25-closure](../../design/governance/2026-12-02-phase25-closure.md)。
> 本文件只保留里程碑视角，详细验收与提交清单不在此重复。

## 阶段 25: 安全凭据与 OAuth 边界收口（已闭环，2026-12-02）

_目标：管理端不再下发会话 bearer 凭据；OAuth 重定向地址从「拒绝新增」推进到「存量可盘点、可迁移」；补齐回环开发开关与微博 `emailVerified` 两条边界判定；收敛三条可修复依赖告警；为阶段外安全整改补可追溯记录。_

- **M1 管理端会话凭据收敛**：按会话 ID 撤销、移除 token 下发、撤销失效一致性验证。
- **M2 OAuth fragment 存量数据卫生**：只读盘点脚本、管理端警示、迁移手册与通知模板。
- **M3 OAuth 校验与登录语义**：逗号 / 空串缺陷、回环开发开关（默认关闭）、微博 `emailVerified` 核验。
- **M4 依赖安全告警收敛**：terser / fast-xml-parser / node-forge 升级，`tar` 豁免到期复核。
- **M5 整改留痕与阶段收口**：阶段外安全整改记录、结论同步、归档收口。

> 5 大条目 / 14 小条目；范围、决策 D113–D119 与证据见 [阶段 25 范围登记](../../design/governance/2026-12-02-phase25-registration.md)。
