# 阶段 42 里程碑：安全加固与运维韧性

> 归档日期：2026-12-30。阶段正文见 [todo-archive-phases-42](./todo-archive-phases-42.md)，收口记录见 [2026-12-30-phase42-closure](../../design/governance/2026-12-30-phase42-closure.md)，范围登记见 [2026-12-25-phase42-registration](../../design/governance/2026-12-25-phase42-registration.md)。

- **M1 身份与 SSO 加固**：交付 SF-03 默认策略与开关契约（原阶段只落选项与兼容开关，不改默认行为）；实现 SF-04 `trustEmailVerified` 前提守卫（共享常量 + 启动期告警 / `STRICT_RUNTIME_CONFIG=true` 拒绝启动），当前运行配置零违规。SF-03 于 2026-12-28 按用户裁定实施：默认关闭 SSO 属性直授（`disabled`），`allowlist` 精确白名单 / `legacy` 过渡。
- **M2 部署与外部调用**：交付 SF-06 数据库 TLS 默认策略与开关契约；实现 SF-13 邮件 / 短信 / 存储外部请求显式超时（15s / 15s / 30s，上限 2147483647，超时保留 cause、不吞异常）。SF-06 于 2026-12-28 实施默认校验，2026-12-29 因生产自签数据库连接失败按用户指示回滚默认收紧：未显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED` 时恢复 `Boolean(DATABASE_SSL_CA)`（提供 CA 默认校验、未提供 CA 兼容不校验），保留共享 TLS helper 与启动非阻断提示。
- **M3 指纹与 CSP**：完成 SF-10 指纹暴露评估，并于 2026-12-28 按用户裁定实施最小化（`/api` 默认隐藏 `data.version`，匿名 `includeDisabled` 默认忽略，仅非匿名有效登录会话生效，提供显式兼容开关）；完成 SF-11 CSP 覆盖评估并落低风险指令 `object-src 'none'` / `form-action 'self'`，未设 `default-src` / `script-src` / `style-src`、未做全站 nonce / hash。
- **M4 凭据评估与阶段门**：登记 SF-07（SSO 凭据静态加密 / KMS）与 SF-08（OAuth 客户端密钥轮换）评估结论，本阶段不实施；完成交付点全量质量门与证据记录，锁定完整可编译、测试全绿的本地交付点（2026-12-26 门禁；后续实施 / 回滚复测通过）。
- **收口（2026-12-30）**：8/8 小条目全部闭环；归档分片、索引、里程碑、roadmap、todo、backlog 与 `.session` 同步；文档门禁与独立 Review Gate Pass；收口提交仅本地，不 push / 发布。

## 关键取舍

- 阶段 42 原定只落 SF-03 / SF-06 默认策略契约与 SF-10 评估，不擅自改变现有部署默认行为；2026-12-28 用户明确裁定后才实施 SF-03 / SF-06 / SF-10，并在 2026-12-29 因生产数据库连接事故回滚 SF-06 默认收紧，优先保证部署可用性。
- SF-04 守卫默认仅记录 error、`STRICT_RUNTIME_CONFIG=true` 才拒绝启动，避免升级后整站不可用；SF-13 只追加超时参数与 `abortSignal`，不改变正常成功路径。
- SF-11 仅落低风险 CSP 指令，避免影响 Nuxt 内联 payload 与第三方脚本；全站 nonce / hash 留待独立专项。
- SF-07 / SF-08 只留评估结论，不引入 KMS / 密钥轮换与数据模型变更。
- ② 工程质量与 CI、③ Admin / 移动端体验收口、④ `seo-ready` 试点不纳入本阶段，保留 backlog 候选。

## 未覆盖边界 / 后续方向

- **SF-06 残余**：未提供 CA 的部署默认仍不校验证书链（兼容自签 / 内部 CA 部署）；建议部署侧补充 `DATABASE_SSL_CA` 或显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=true`，默认策略再次收紧需另行评估兼容与迁移。
- **SF-07 / SF-08**：评估结论已落档，静态加密 / KMS 与客户端密钥轮换端点未实施，需用户另行授权与密钥管理 / 数据模型设计。
- **SF-11 全站 CSP**：`default-src` / `script-src` / `style-src` nonce / hash 未实施，评估成本与触发条件见 [CSP 覆盖评估](../../design/governance/2026-12-26-csp-coverage-assessment.md)。
- **非阻塞残余**：`getOptionalUserSession` 静默 catch、重复 session 查询、`/api/social/providers` 缓存头等见 [2026-12-28 实施记录](../../design/governance/2026-12-28-sf03-sf06-sf10-implementation.md) §6；UI-OBS-01 仍为 backlog warning 跟踪。
- **未启动候选**：② 工程质量与 CI 可靠性、③ Admin / 移动端体验收口、④ i18n 单语 `seo-ready` 试点保留 [backlog](../../plan/backlog.md) §4.1；阶段结束后无已授权下一阶段。
- **告警跟踪**：tar / parse5 / domutils / Code Scanning #20 既有豁免至 2027-03-31 / 2027-05-31 维持；2026-12-29 node-forge 升级为阶段外依赖治理，不改变阶段 42 范围。
