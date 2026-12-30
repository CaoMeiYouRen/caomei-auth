# 阶段 42 归档：安全加固与运维韧性

> 归档日期：2026-12-30；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-42](./roadmap-phases-42.md)，收口记录见 [2026-12-30-phase42-closure](../../design/governance/2026-12-30-phase42-closure.md)，范围登记见 [2026-12-25-phase42-registration](../../design/governance/2026-12-25-phase42-registration.md)。

- **阶段**：阶段 42「安全加固与运维韧性」/ 2026-12-25 登记 → 2026-12-30 收口（4 大 / 8 小，8/8 已闭环）
- **大条目**：M1 身份与 SSO 加固（2/2，已闭环）/ M2 部署与外部调用（2/2，已闭环）/ M3 指纹与 CSP（2/2，已闭环）/ M4 凭据评估与阶段门（2/2，已闭环）
- **提交清单**：登记 `bd977d48`；M1.1 `bb569b33` / M1.2 `1aa21f34`（契约断言 `c016dc60`）；M2.1 `f9af7843` / M2.2 `5fdbd6a6`、`d0e25285`、`244439c5`；M3.1 `3386ae96` / M3.2 `648f7610`；M4.1 `ae685a4d` / M4.2 `4a183e4d`；回填 `ea6b4c4d`、`5976ee51`（不归属小条目，不计入容量）。后续裁定实施：SF-03 `99ba2e78`、`e8ba07a0`；SF-06 `5baa41f0`、`79cd925f`、`1fb96f77`；SF-10 `9a4b1adf`、`6802b441`、`b25605b8`；实施记录与口径 `ac6929b7`、`c5601f6d`；SF-06 默认收紧回滚 `61433e23`（阶段外交付，不改变 8/8 容量）
- **容量**：4 大条目 / 8 小条目（8/8 已闭环）；计划 4 → 4、8 → 8；后续 SF-03 / SF-06 / SF-10 实施与 SF-06 回滚另计，不改变本阶段容量与编号。归档时按当前 `master` 可达提交校正进度表 SHA（旧 SHA 为 rebase 前对象，patch-id 一致）
- **质量门**：见 [2026-12-26 阶段 42 门禁证据](../../design/governance/2026-12-26-phase42-gates.md)（typecheck / lint 0 error / lint:css / test 287 文件 2186 用例 / build / docs:build / docs:anchors 369 / planning:check / lint:md:check / security:alerts 通过等）；2026-12-28 裁定实施后全量门禁 test 294 文件 2223 用例、build、security:alerts 通过；2026-12-29 回滚后 test 294 文件 2224 用例、build、security:alerts 通过；2026-12-30 收口文档门禁见 [收口记录](../../design/governance/2026-12-30-phase42-closure.md) §3
- **Review Gate**：登记 R1 Reject → R2 Pass；M1.1 R1 Reject → R2 Pass；M1.2 R1 Pass；M2.1 R1 Reject → R2 Pass；M2.2 R1 Reject → R2 Pass；M3.1 R1 Pass；M3.2 R1 Pass；M4.1 R1 Pass；M4.2 R1 Reject → R2 Pass；后续 SF-03 R1 Reject → R2 Pass；SF-06 R1 Reject → R2 Reject → R3 Reject → R4 Pass；SF-10 R1 Reject → R2 Reject → R3 Pass → R4 Pass → R5 Pass；SF 治理 R1 Reject → R2 Pass；SF-06 回滚 R1 Pass；归档收口 R1 Pass（见 `artifacts/review-gate/2026-12-30-phase42-archive.md`）
- **未覆盖边界**：SF-07 凭据静态加密 / KMS、SF-08 OAuth 客户端密钥轮换未实施（评估结论留档，待另行授权）；SF-11 仅落低风险 CSP 指令，`default-src` / `script-src` / `style-src` nonce / hash 未实施；SF-06 默认收紧因 2026-12-29 生产自签数据库连接失败已回滚为 `Boolean(DATABASE_SSL_CA)`（无 CA 兼容不校验，残余风险保留在 backlog）；SF-03 / SF-10 已按 2026-12-28 裁定实施；② 工程质量与 CI、③ Admin / 移动端、④ `seo-ready` 试点未启动保留 backlog；`getOptionalUserSession` 静默 catch / 重复 session 查询 / 缓存头等非阻塞残余见实施记录；告警豁免台账（tar / parse5 / domutils / Code Scanning #20）维持既有跟踪；未改 `AGENTS.md`。本次收口归档仅本地提交，未 push / 发布 / 触发 release / tag / workflow_dispatch

---

## 阶段 42：安全加固与运维韧性

_目标：按用户 2026-12-25 裁定方向 ① 立项，推进认证面审计中不依赖架构大改的安全加固：实现 SF-04 前提守卫与 SF-13 显式超时，落 SF-03 / SF-06 默认策略与开关契约，完成 SF-10 / SF-11 评估（SF-11 含低风险 CSP 增量）与 SF-07 / SF-08 凭据治理评估结论；SF-03 / SF-06 默认行为变更待用户书面裁定，不擅自改变现有部署默认行为。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 身份与 SSO 加固 | 2/2 | 已闭环 | `bb569b33`、`1aa21f34`（+`c016dc60` 契约断言修正） | R1 Reject → R2 Pass（M1.1）；R1 Pass（M1.2） | 2 → 2 |
| M2 部署与外部调用 | 2/2 | 已闭环 | `f9af7843`、`5fdbd6a6`（+`d0e25285`、`244439c5`） | R1 Reject → R2 Pass（M2.1）；R1 Reject → R2 Pass（M2.2） | 2 → 2 |
| M3 指纹与 CSP | 2/2 | 已闭环 | `3386ae96`、`648f7610` | R1 Pass（M3.1）；R1 Pass（M3.2） | 2 → 2 |
| M4 凭据评估与阶段门 | 2/2 | 已闭环 | `ae685a4d`、`4a183e4d` | R1 Pass（M4.1）；R1 Reject → R2 Pass（M4.2） | 2 → 2 |

- **执行顺序**：M1.1 → M1.2 → M2.1 → M2.2 → M3.1 → M3.2 → M4.1 → M4.2；每个小条目独立提交并经独立 Review Gate；本阶段只本地提交，不 push、不发布。
- **容量说明**：4 大条目 / 8 小条目；大条目处于 3–8 区间，小条目低于 10 条建议下限，按登记 D245 不再合并（4 个安全子域各自独立可验收 / 可回退，SF-03 / SF-06 裁定前只落默认策略选项与开关契约）。
- **不做范围**：不纳入 ② 工程质量与 CI、③ Admin / 移动端、④ `seo-ready` 试点；不改 SF-03 / SF-06 未确认默认行为；不做 SF-07 静态加密 / KMS 与 SF-08 密钥轮换；不做全站 CSP nonce / hash；不改 `AGENTS.md`、不改库表、不加依赖、不 push、不发布。

### M1 身份与 SSO 加固（P1）

#### M1.1 SF-03 SSO 属性直授管理员默认策略与开关契约

- 目标：评估 `department` / `jobTitle` 直接映射 `admin` 的现状与风险，输出默认策略选项（推荐默认关闭直授、以显式白名单或无属性直授为准）、兼容开关契约（环境变量命名 / 取值 / 兼容语义）、迁移与回退步骤、测试计划；默认策略待用户书面裁定，本项不改代码、不改变未配置时的行为。
- 验收标准：契约文档含现状取证、选项对比、推荐默认与影响、开关命名 / 取值矩阵、迁移与回退步骤、待裁定项；明确标注「默认策略待用户确认，未配置时行为不变」；不修改 `lib/auth/sso.ts` 角色映射逻辑；文档门禁通过。
- 交付物：`docs/design/governance/2026-12-25-sso-admin-attribute-grant.md`。
- 依赖：阶段 42 登记（D246）。

#### M1.2 SF-04 trustEmailVerified 隐式前提配置守卫

- 目标：把 `trustEmailVerified: true` 与 `disableImplicitSignUp: false` 成立的前提（SSO 自助注册管理端点在 `disabledPaths` 中关闭且 `providersLimit === 0`）抽成共享常量 + 纯函数守卫，并接入启动期配置守卫：不满足时告警模式记 error，`STRICT_RUNTIME_CONFIG=true` 时拒绝启动（与 SF-05 既有策略一致）。
- 验收标准：`lib/auth/sso.ts` 与守卫读取同一组常量源；当前配置无违规；放开 `/sso/register`、`providersLimit !== 0` 或关闭 `trustEmailVerified` 时的判定分支均有单测覆盖；启动守卫在严格模式下对违规项抛错、告警模式下只记 error；`docs/standards/security.md` 补充口径；typecheck / lint / 相关 test 通过。
- 交付物：`utils/shared/sso-trust-precondition.ts`、`lib/auth/sso.ts`、`server/utils/runtime-config-guard.ts`、`server/plugins/00-config-guard.ts`、`tests/unit/utils/shared/sso-trust-precondition.spec.ts`、`tests/unit/server/runtime-config-guard.spec.ts`、`docs/standards/security.md`。
- 依赖：M1.1；安全规范 §1.1 `trustEmailVerified` 口径。

### M2 部署与外部调用（P1）

#### M2.1 SF-06 数据库 TLS 默认校验收紧策略与开关契约

- 目标：评估 `DATABASE_SSL=true` 且未提供 `DATABASE_SSL_CA` 时 `rejectUnauthorized` 默认不校验的现状与兼容面，输出默认策略选项、既有 `DATABASE_SSL_REJECT_UNAUTHORIZED` 开关语义、迁移与回退步骤、测试计划；默认策略待用户书面裁定，本项不改 `utils/shared/env.ts` 默认值。
- 验收标准：契约文档含现状取证、选项对比（默认校验 + opt-out / 仅生产默认校验 / 维持默认 + 告警文档）、推荐默认与影响、开关取值矩阵、迁移与回退步骤、待裁定项；明确标注「默认策略待用户确认，未配置时行为不变」；不修改 `env.ts` / 数据库连接默认值；文档门禁通过。
- 交付物：`docs/design/governance/2026-12-25-database-tls-default-policy.md`。
- 依赖：阶段 42 登记（D248）；安全规范 §2 数据库 TLS 口径。

#### M2.2 SF-13 外部请求显式超时（邮件 / 短信 / 存储）

- 目标：新增 `EMAIL_TIMEOUT_MS` / `SMS_TIMEOUT_MS` / `STORAGE_TIMEOUT_MS` 环境变量与默认值，为 nodemailer、Spug `fetch`、Twilio Client、S3 `send`、Vercel Blob `put` 设置显式超时；超时错误映射为明确消息并保留原始 cause，不吞异常、不改变成功路径。
- 验收标准：默认值与自定义环境变量解析有单测；邮件 factory 透传 `connectionTimeout` / `greetingTimeout` / `socketTimeout`；Spug 请求带 `AbortSignal`、Twilio Client 带 `timeout` 配置；S3 `send` 与 Blob `put` 带 `abortSignal`；超时 / 中断错误有明确错误消息且保留 cause；既有 provider / 上传测试通过且不回归正常路径；`.env.example` 与安全规范补充配置说明。
- 交付物：`utils/shared/env.ts`、`server/utils/external-timeout.ts`、`server/utils/email/factory.ts`、`server/utils/email/index.ts`、`server/utils/sms/providers/spug.ts`、`server/utils/sms/providers/twilio.ts`、`server/storage/s3.ts`、`server/storage/vercel-blob.ts`、`tests/unit/server/utils/external-timeouts.spec.ts`、`tests/unit/server/storage/vercel-blob-timeout.spec.ts`、`.env.example`、`docs/design/governance/2026-12-25-external-request-timeouts.md`、`docs/standards/security.md`（超阈值说明：含 `.env.example` 配置样例、治理记录与安全规范文档，代码面为 7 个源文件 + 1 个共享超时工具，属同批配置样例与文档，不扩大业务面）。
- 依赖：M2.1；安全规范外部调用超时口径。

### M3 指纹与 CSP（P1）

#### M3.1 SF-10 指纹信息收敛评估（/api 版本号与匿名 includeDisabled）

- 目标：只读评估 `/api` 返回版本号与 `/api/social/providers?includeDisabled=1` 匿名枚举未启用渠道的暴露面、兼容影响与最小化方案（隐藏版本号 / 限制枚举的开关契约与默认值选项），不改响应与默认行为。
- 验收标准：评估文档含现状取证、调用方与兼容面（测试 / 文档 / 脚本）、最小化方案与开关命名、默认值选项与推荐、风险与触发条件；明确本阶段不改任何 API 响应；文档门禁通过。
- 交付物：`docs/design/governance/2026-12-26-fingerprint-exposure-assessment.md`。
- 依赖：阶段 42 登记（D250）。

#### M3.2 SF-11 CSP 覆盖评估与低风险指令增量

- 目标：输出 CSP 覆盖评估（script / style nonce / hash 成本、Nuxt / Vercel 兼容性、第三方脚本影响），并只追加低风险指令 `object-src 'none'` 与 `form-action 'self'`；不设置 `default-src` / `script-src` / `style-src`，不做全站 nonce / hash。
- 验收标准：安全响应头单测断言新 CSP 含 `object-src 'none'` 与 `form-action 'self'` 且不含 `script-src` / `style-src`；安全规范 §3 安全响应头同步新指令；评估文档落档（现状、增量理由、后续 nonce / hash 方案与成本、触发条件）；认证 / OAuth / SSO 相关定向单测与构建产物启动冒烟正常；文档门禁通过。
- 交付物：`docs/design/governance/2026-12-26-csp-coverage-assessment.md`、`server/middleware/0-headers.ts`、`tests/unit/server/middleware/0-headers.spec.ts`、`docs/standards/security.md`。
- 依赖：M3.1。

### M4 凭据评估与阶段门（P1）

#### M4.1 SF-07 / SF-08 凭据治理评估结论

- 目标：记录 SSO 凭据静态加密（KMS / 密钥管理）与 OAuth client secret 轮换的现状、风险、方案选项、成本、兼容性与触发条件的评估结论；不实施加密、不引入 KMS、不加轮换端点。
- 验收标准：评估文档含现状取证、选项与成本、推荐路径与前置条件、复核触发条件，并明确本阶段不实施；不修改实体 / schema / API；文档门禁通过。
- 交付物：`docs/design/governance/2026-12-26-credential-governance-assessment.md`。
- 依赖：M1、M2 评估口径；安全规范 §1.5。

#### M4.2 本轮交付点全量质量门与证据记录

- 目标：对本轮已完成小条目运行质量门（`security:alerts`、`typecheck`、`lint`、`lint:css`、`test`、`build`、`docs:anchors`、`lint:md:check`、`planning:check`、`ai:check`、`audit:check`、`quality:*`）并写入阶段门禁证据文档，确认停在完整可编译、测试全绿的本地交付点。
- 验收标准：质量门全部通过并写入证据文档（含测试数字、告警基线与不新增 high 说明、无 UI 影响的 V 跳过说明、安全敏感改动作为下次周审计复核项记录，不改 `audit-status.md` 审计日期）；各小条目均有独立 Review Gate Pass 记录；本阶段未 push、未发布。进度表 SHA / 审计回填由独立回填提交完成（不归属小条目、不计入容量），阶段收口归档待阶段完结或用户裁定后另立提交。
- 交付物：`docs/design/governance/2026-12-26-phase42-gates.md`。
- 依赖：M1、M2、M3、M4.1。
