# 2026-12-02 阶段 25 M5.1：阶段外安全整改记录（2026-11-30–12-01）

> 范围：`8addaad`……`0d0a6ba` 共 10 个安全整改提交。这些提交在阶段 24 收口后、阶段 25 立项前直接落到 `master`，此前只在 [安全开发规范](../../standards/security.md) 与部署文档留痕，没有独立阶段登记。
> 本记录只做取证与追溯，不改写历史提交；未验证的结论不写成事实。

## 1. 提交清单

| 提交 | 类型 | 改动范围（文件数） | 风险结论 | 验证方式 |
| :--- | :--- | :--- | :--- | :--- |
| `8addaad` | 来源 IP 信任与准入限流 | 15 | XFF 只有在直连方命中 `TRUSTED_PROXIES` 时才采信，限流 / 审计共用 `resolveRequestIp`；注册准入限制前置 | `client-ip` / `rate-limit` / `registration-guard` / `audit-log` 定向单测 |
| `b3a4343` | 文件上传与响应头 | 4 | 上传校验补类型 / 大小 / 路径边界；全站响应头统一（CSP 等） | `upload.post` / `0-headers` 定向单测 |
| `872d71f` | 2FA 密码校验与投递隔离 | 11 | 2FA 操作要求密码复核；恢复渠道与证明投递隔离，避免跨渠道枚举 | `security-endpoints` / `recovery-channels` / `recovery-proof` 定向单测 |
| `c138b17` | OAuth/SSO 外链协议与错误回显 | 12 | 外链地址限定 `http(s)` / 安全 scheme；错误回显收敛，不回传内部细节 | `validate.spec`、OAuth 端点定向单测 |
| `dccd672` | 数据库证书与生产配置守卫 | 5 | 数据库 TLS 支持 CA 校验；启动期配置守卫（默认告警） | `runtime-config-guard` 定向单测 |
| `fb0d317` | 管理员角色判定统一 | 7 | 前后端共用 `utils/shared/roles.ts`，消除两套判定漂移 | 相关组件与中间件单测随全量套件 |
| `7aa008f` | 审计阻断项与限流覆盖 | 20 | 修复审计阻断项；上传与 2FA 发送纳入限流；安全规范同步 | `upload.post`（大幅重写）/ 限流 / 通道定向单测 |
| `a2e5e84` | 部署文档补充 | 3 | 可信代理、配额与上传加固说明入文档，不涉及运行时代码 | 文档锚点与规划机检 |
| `2e4fc44` | 配置守卫默认告警 | 3 | 启动期守卫不再 throw，避免 Vercel 全量路由 500；fail-closed 由显式 env 控制 | 配置守卫单测 + 部署冒烟记录（见规范） |
| `0d0a6ba` | 数据库 TLS 默认口径 | 3 | 仅在提供 `DATABASE_SSL_CA` 时默认校验证书，兼容托管 Postgres 自签 / 私有 CA | `env` 派生值单测 |

## 2. 门禁与取证口径

- 带代码改动的提交均带随改动范围的定向单测（`fb0d317` 为角色判定复用、`a2e5e84` 为纯文档，两条无新增测试）；`2e4fc44` 之后在 `master` 上跑过全量门禁（`typecheck` / `test` / `build` / `lint`），本次未逐提交复核当时结果。
- 2026-12-02 阶段 25 立项时复跑基线：`master 3cd30c9` 的 Test / Visual Regression / Docker / VitePress / TODO to Issue / CodeQL 全绿。
- 本次记录不重新执行历史提交的门禁；如需复算，按 `git show <sha> --stat` + 当前 `master` 全量门禁判定。

## 3. 遗留项

- 阶段 25 M3.3 的微博 `emailVerified` 结论已并入 `c138b17` 之后的 OAuth 边界收口，单独记录在 [阶段 25 登记 §2.1](./2026-12-02-phase25-registration.md)。
- `allowInsecureRedirectUri` 在 `c138b17` 时仍保持未接线；阶段 25 M3.2 以 `OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI`（仅回环）补齐，结论同步到 [安全开发规范](../../standards/security.md)。
- 依赖类告警（`tar` 批次）不在本次整改范围，豁免与复核见 [M4.2 复核记录](./2026-12-02-phase25-tar-exemption-review.md)。
- 无其他未闭环的安全整改事项；新增问题按 [规划规范](../../standards/planning.md) 登记 `backlog.md`。
