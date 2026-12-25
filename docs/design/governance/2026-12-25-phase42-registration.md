# 2026-12-25 阶段 42 范围登记：安全加固与运维韧性

> **状态**：用户 2026-12-25 已裁定下一阶段方向：按 [下一阶段候选规划草案](../../plan/drafts/2026-12-21-next-phase-candidates.md) **候选 ①「安全加固与运维韧性」** 立项；2026-12-25 按 [规划规范](../../standards/planning.md) 登记为阶段 42 并开始执行首批可执行切片。② 工程质量与 CI、③ Admin / 移动端、④ `seo-ready` 试点不纳入本阶段，留在 [backlog](../../plan/backlog.md)。
> **阶段编号**：**42**（按规划规范 §4「已有最大编号 + 1」，已有最大编号为阶段 41）。
> **规划模型**：**4 大条目 / 8 小条目**（M1 2 + M2 2 + M3 2 + M4 2）。
> **范围来源**：[候选规划草案 §3 ①](../../plan/drafts/2026-12-21-next-phase-candidates.md)、[backlog §3.1](../../plan/backlog.md#31-安全与合规)、[认证面安全审计](./2026-12-07-auth-surface-security-audit.md)、[安全开发规范](../../standards/security.md)。

## 1. 目标

- **身份与 SSO 加固**：落 SF-03（SSO `department` / `jobTitle` 直接映射 `admin`）的默认策略选项与开关契约（默认行为变更待用户书面裁定，不擅自改变现有部署行为）；实现 SF-04 `trustEmailVerified` 隐式前提守卫，把「上游自助注册端点已关闭」从注释约定变为启动期机检。
- **部署与外部调用**：落 SF-06（数据库 TLS 未提供 CA 时默认不校验）的默认策略选项与开关契约（默认行为变更待用户裁定）；实现 SF-13 外部请求显式超时，覆盖邮件 / 短信 / 存储 SDK，失败语义清晰、不吞异常。
- **指纹与 CSP**：SF-10（`/api` 版本号暴露、匿名 `includeDisabled` 枚举）只做评估并给出最小化方案与兼容影响，不改默认响应；SF-11 输出 CSP 覆盖评估，并只落低风险增量指令，不强行全站 nonce / hash。
- **凭据治理评估**：SF-07（SSO 凭据明文入库）与 SF-08（OAuth 客户端密钥无轮换）只登记评估结论、成本与后续触发条件，不纳入默认实施。
- **阶段门**：本轮交付点全量质量门与证据记录；不 push、不发布、不改 `AGENTS.md`。

## 2. 决策记录（2026-12-25 用户裁定 / 登记）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D243 | 阶段范围 | 只纳入候选 ①「安全加固与运维韧性」：SF-03 / SF-04 / SF-06 / SF-13 / SF-10 / SF-11 及 SF-07 / SF-08 评估；② 工程质量与 CI、③ Admin / 移动端、④ `seo-ready` 试点不纳入，保留 backlog | 用户 2026-12-25 裁定；[候选规划草案](../../plan/drafts/2026-12-21-next-phase-candidates.md) §4.1 |
| D244 | 阶段编号与登记日期 | 分配 **阶段 42**；2026-12-25 登记；同步 `todo.md` / `roadmap.md` / `backlog.md` / `.session/` | 规划规范 §4；候选草案不预占编号 |
| D245 | 阶段名称与容量 | 名称「安全加固与运维韧性」；**4 大 / 8 小**（M1 2、M2 2、M3 2、M4 2）；大条目 4 处于 3–8 区间，每大 2 小，小条目 8 低于 10 条建议下限 | 规划规范 §4：每小条目独立提交 + 独立 Review Gate，不再合并是为了保持 4 个安全子域各自可验收、可回退；容量按草案上限 8 小登记；登记时把候选 ① 的双轴评分（重要 3 / 紧急 2）留痕（规划规范 §9） |
| D246 | SF-03 默认策略未定前不改行为 | M1.1 只交付默认策略选项、兼容开关契约（环境变量命名 / 取值 / 迁移步骤 / 测试计划）与推荐默认；**不修改当前 `lib/auth/sso.ts` 的角色映射行为**，未配置时安全边界与现状一致 | 任务要求：SF-03 默认行为变更需用户明确确认，不擅自改变现有部署行为；推荐默认（关闭直授，需显式白名单）待用户裁定后另行实施 |
| D247 | SF-04 前提守卫策略 | 把 `trustEmailVerified: true` + `disableImplicitSignUp: false` 的成立前提（SSO 自助注册管理端点全部在 `disabledPaths` 中、`providersLimit === 0`）做成共享常量 + 纯函数 + 启动期配置守卫：不满足时在告警模式记 error、`STRICT_RUNTIME_CONFIG=true` 时拒绝启动（与 SF-05 既有策略一致） | 安全规范 §1.1 已有文字约束；守卫把隐式前提变为机检，不改变当前运行配置（当前前提成立，无违规） |
| D248 | SF-06 默认策略未定前不改行为 | M2.1 只交付默认策略选项、开关契约（`DATABASE_SSL_REJECT_UNAUTHORIZED` 既有语义）、迁移说明与测试计划；**不改变 `utils/shared/env.ts` 当前默认值**（未提供 CA 仍默认不校验）；推荐默认（启用 SSL 时默认校验，提供显式 opt-out）待用户裁定后另行实施 | 任务要求：SF-06 默认行为变更需用户明确确认；不改变未配置时安全边界 |
| D249 | SF-13 超时配置 | 新增显式超时环境变量 `EMAIL_TIMEOUT_MS`（默认 15000）、`SMS_TIMEOUT_MS`（默认 15000）、`STORAGE_TIMEOUT_MS`（默认 30000），统一经 `utils/shared/env.ts` 解析；邮件用 nodemailer `connectionTimeout` / `greetingTimeout` / `socketTimeout`，短信经 `AbortSignal.timeout`（Spug `fetch`）与 Twilio Client `timeout`，存储经 S3 `send(..., { abortSignal })` 与 Vercel Blob `put(..., { abortSignal })`；超时错误映射为明确消息并保留原始 cause，不改变正常成功路径 | 安全规范：外部调用需显式超时、失败语义清晰、不吞异常；沿用仓库单测与 provider mock 模式 |
| D250 | SF-10 只评估不改默认响应 | M3.1 只读评估 `/api` 版本号与 `includeDisabled` 匿名枚举的兼容面，输出最小化方案（配置开关命名、默认值待裁定）与触发条件；本阶段不改 API 响应 | 候选草案：SF-10 为低优先级；避免破坏既有集成 / 版本探测脚本；默认变更须用户确认 |
| D251 | SF-11 低风险 CSP 增量 | M3.2 输出 CSP 覆盖评估（script / style nonce / hash 成本、Nuxt / Vercel 兼容性），并只追加低风险指令 `object-src 'none'` 与 `form-action 'self'`；不设置 `script-src` / `style-src` / `default-src`，不做全站 nonce / hash | 候选草案：CSP 默认只落评估与低风险指令；新增指令不能影响 Nuxt 内联 payload 与第三方统计脚本 |
| D252 | SF-07 / SF-08 只留评估结论 | M4.1 记录 SSO 凭据静态加密（KMS / 密钥管理）与 OAuth client secret 轮换的现状、风险、方案选项、成本与触发条件；不引入 KMS、不改实体、不加轮换端点 | 候选草案：SF-07 / SF-08 属较大功能或外部密钥依赖，只登记评估结论 |
| D253 | 本阶段不做什么 | 不改 `AGENTS.md`、不改其他仓库；不改变 SF-03 / SF-06 未确认的默认安全行为；不改数据库表结构；不引入新依赖；不 push、不发布、不创建 release / tag、不合并 PR / 关闭 issue | 用户要求：只本地提交，不 push、不发布；范围保持最小 |
| D254 | 执行顺序与交付策略 | M1.1 → M1.2 → M2.1 → M2.2 → M3.1 → M3.2 → M4.1 → M4.2；每小条目独立提交 + 独立 Review Gate（安全 / 权限改动叠加 `security-guardian`）+ 最小质量门；无可见 UI 影响写「V 跳过：无 UI 影响」；停在全量门禁通过的本地交付点 | 用户要求逐片验收与独立 Review Gate；本阶段不 push |

## 3. 现状取证（2026-12-25）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| ST-42-1 | git | 登记前 `master` @ `8671b098`（与 `origin/master` 同步，本地无未推送提交），工作区干净；阶段 41 已于 2026-12-20 收口归档；本阶段不 push | `git status` / `git log` |
| ST-42-2 | [todo.md](../../plan/todo.md) / [roadmap.md](../../plan/roadmap.md) | 当前无进行中阶段；候选草案（2026-12-21）已落档待裁定 | todo / roadmap / 候选草案 |
| ST-42-3 | `lib/auth/sso.ts` | `organizationProvisioning.getRole` 按 `department === 'it' / '信息技术部'` 或 `jobTitle` 含 `manager` / `director` / `admin` 直接返回 `admin`；`trustEmailVerified: true`、`disableImplicitSignUp: false`、`providersLimit: 0`；前提守卫仅存在于注释 | 源码；[认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-03 / SF-04 |
| ST-42-4 | `utils/shared/env.ts` / `server/middleware/0-headers.ts` | `DATABASE_SSL_REJECT_UNAUTHORIZED` 未显式设置时取 `Boolean(DATABASE_SSL_CA)`（无 CA 默认 `false`）；CSP 仅 `frame-ancestors 'none'; base-uri 'self'` | 源码；[安全规范](../../standards/security.md) §2 / §3 |
| ST-42-5 | `server/utils/email/factory.ts` / 短信 / 存储 | nodemailer 未配置 `connectionTimeout` / `greetingTimeout` / `socketTimeout`；Spug `fetch` 无 `signal`、Twilio 未传 `timeout`；S3 `send` 与 Vercel Blob `put` 未传 `abortSignal` | 源码；[认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-13 |
| ST-42-6 | `server/api/index.ts` / `server/api/social/providers.get.ts` | `/api` 返回 `package.json` 的 `version`；`/api/social/providers?includeDisabled=1` 匿名返回未启用渠道元数据 | 源码；[认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-10 |
| ST-42-7 | 告警基线 | 安全告警门禁通过：critical 0 / high 25（21 tar + parse5 #425 + 2 domutils，均豁免至 2027-03-31）/ medium 8 非阻塞；本阶段不得新增 high、不得改动豁免与基线 | `.github/security-alert-exemptions.json`；[2026-12-23 domutils 告警修复](./2026-12-23-domutils-alert-fix.md) |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | 身份与 SSO 加固 | 2 | SF-03 默认策略与开关契约（不改默认行为）；SF-04 `trustEmailVerified` 前提机检守卫 |
| M2 | 部署与外部调用 | 2 | SF-06 DB TLS 默认策略与开关契约（不改默认行为）；SF-13 邮件 / 短信 / 存储显式超时 |
| M3 | 指纹与 CSP | 2 | SF-10 指纹暴露只读评估；SF-11 CSP 覆盖评估 + 低风险增量指令 |
| M4 | 凭据评估与阶段门 | 2 | SF-07 / SF-08 凭据治理评估结论；本轮交付点全量质量门与证据 |

## 5. 容量基线

- **4 大条目 / 8 小条目**：大条目 4 处于 3–8 区间；每大 2 小（上限 5）；小条目 8 低于 10 条建议下限，按 D245 不再合并（4 个安全子域各自独立可验收 / 可回退，且 SF-03 / SF-06 需用户裁定前只能落契约 docs）。
- **单小条目上限**：≤10 文件 / 800 行新增；M2.2 含部署 / 安全规范文档与 `.env.example` 配置样例，超出时在交付物行写明「超阈值说明」；lockfile 与生成物不计入。
- **预期提交**：登记 1 + 条目提交 8 + 回填 1（回填只补进度表 SHA / 审计，不归属小条目、不计入容量）；不运行视觉重采（无可见 UI 变化，V 跳过）；阶段收口归档待阶段完结或用户裁定后另立提交，本阶段只到 M4.2 交付点。
- **本轮可完成量**：8/8 小条目（其中 SF-03 / SF-06 交付的是默认策略选项与开关契约，默认行为变更不在本阶段落地）。

## 6. 执行顺序

M1.1 → M1.2 → M2.1 → M2.2 → M3.1 → M3.2 → M4.1 → M4.2；每小条目独立提交、独立 Review Gate；本阶段只本地提交，不 push、不发布。

## 7. 不做什么

- 不纳入 ② 工程质量与 CI 可靠性、③ Admin / 移动端体验收口、④ i18n 单语 `seo-ready` 试点（保留 backlog）。
- **不改变 SF-03 / SF-06 当前默认安全行为**（未配置时的边界与现状一致），不替用户裁定默认值。
- 不做 SF-07 凭据静态加密 / KMS 接入、不做 SF-08 secret 轮换端点与过期策略（只留评估结论）。
- 不做全站 CSP nonce / hash、不设置 `script-src` / `style-src` / `default-src`。
- 不改数据库实体 / 表结构、不改 `AGENTS.md`、不新增依赖、不改其他仓库；不 push、不发布、不创建 release / tag、不关闭 / 删除 issue。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| SF-03 / SF-06 默认值被误改，影响既有部署 | 本阶段只落契约与选项文档；代码不改默认分支；契约写明环境变量命名、取值、迁移与回退 |
| SF-04 守卫引用 `lib/auth/sso.ts` 导致 Nitro 插件引入 better-auth 副作用 | 把常量与前提判定放入 `utils/shared/sso-trust-precondition.ts` 纯模块，`lib/auth/sso.ts` 与启动守卫共用同一常量源，插件只引用纯模块与 `AUTH_DISABLED_PATHS` |
| SF-13 超时改动影响正常发送路径或错误语义 | 只追加超时参数与 `abortSignal`；超时错误保留 cause 与明确消息；用 provider mock 覆盖默认值、自定义值与超时映射；不改变成功路径返回值 |
| CSP 新增指令影响 Nuxt 内联脚本 / 表单提交 / 第三方脚本 | 只追加 `object-src 'none'` 与 `form-action 'self'`，不设 `default-src` / `script-src` / `style-src`；静态单测 + 构建产物冒烟；评估文档列出后续 nonce / hash 成本 |
| SF-10 改动破坏既有集成 | 本阶段只评估不改响应；最小化方案列出兼容开关与发布说明要求，默认变更待用户确认 |
| 本地提交堆积与状态漂移 | 每片独立提交与 Review Gate，收尾回填进度表 SHA 与门禁证据；`.session/` 同步阶段态 |

## 9. 里程碑与验收

- **M1（2/2）**：SF-03 默认策略选项与开关契约文档落档（未改代码默认行为）；SF-04 前提守卫纯函数 + 启动期接入 + 单测通过（前提成立时零违规，放开端点 / `providersLimit` 非 0 时报违规，严格模式拒绝启动）。
- **M2（2/2）**：SF-06 默认策略选项与开关契约文档落档（未改 `env.ts` 默认值）；SF-13 邮件 / 短信 / 存储显式超时默认值与自定义值可配置，单测覆盖默认值、覆盖值、超时映射与不吞异常。
- **M3（2/2）**：SF-10 评估文档落档（现状 / 兼容面 / 最小化方案 / 触发条件，未改响应）；SF-11 评估文档落档且 CSP 追加 `object-src 'none'` / `form-action 'self'`，单测与安全规范同步，不设 `default-src` / `script-src` / `style-src`；认证 / OAuth / SSO 定向单测与构建产物启动冒烟通过。
- **M4（2/2）**：SF-07 / SF-08 评估结论文档落档（不含实施）；交付点全量门禁（`security:alerts` / `typecheck` / `lint` / `lint:css` / 相关与全量 `test` / `build` / 文档门禁 / `planning:check` / `lint:md:check` / `docs:anchors` / `ai:check` / `audit:check`）通过并写入门禁证据文档；安全敏感改动列入下次周审计复核项（不改 `audit-status.md` 审计日期），阶段收口归档待阶段完结或用户裁定后另行执行。
- **Review Gate**：每个小条目独立 reviewer Pass（安全 / 权限改动叠加 `security-guardian`）；无可见 UI 变化写「V 跳过：无 UI 影响」；本地提交、中文 Conventional Commits、不 push、不发布。

## 10. 与后续方向 / 候选的关系

- **② 工程质量与 CI 可靠性**、**③ Admin / 移动端体验收口**、**④ i18n 单语 `seo-ready` 试点**：保留 [backlog §4.1](../../plan/backlog.md#41-候选组合状态未授权) 候选，不并入本阶段。
- **SF-03 / SF-06 默认策略裁定**：本阶段交付选项与契约文档，用户裁定后另立条目实施（含兼容开关、迁移说明、测试与发布说明）。
- **SF-07 / SF-08**：本阶段只留评估结论；若后续纳入实施，需先确认密钥管理（KMS）与轮换策略。
- **SF-10 最小化**：默认值变更需用户确认后另行实施。
- **既有依赖告警跟踪**：`braces`（上游无补丁）、`commitizen` glob 7（major）、`tar` / `parse5` / `domutils` 豁免（至 2027-03-31）维持现状，不因本阶段改变。
