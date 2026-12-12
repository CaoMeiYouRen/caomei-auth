# 产品 backlog（待办池）

> **状态**：阶段 34「文档站质量收口与 i18n 语言面收尾」已于 2026-12-09 登记（[范围登记](../design/governance/2026-12-09-phase34-registration.md)）。阶段 33「i18n 回调修复与语言面治理」已于 2026-12-09 收口（[归档](../plan/archive/todo-archive-phases-33.md)、[收口记录](../design/governance/2026-12-09-phase33-closure.md)）。阶段 32「文档国际化首期」已于 2026-12-08 收口（[归档](../plan/archive/todo-archive-phases-32.md)、[收口记录](../design/governance/2026-12-08-phase32-closure.md)）。阶段 31 已于 2026-12-07 收口（[归档](../plan/archive/todo-archive-phases-31.md)、[收口记录](../design/governance/2026-12-07-phase31-closure.md)）。阶段 30「组件库 1.6.0 升级与 UI 精致度收口」已于 2026-12-06 收口（[归档](../plan/archive/todo-archive-phases-30.md)、[收口记录](../design/governance/2026-12-06-phase30-closure.md)）。阶段 29「UI 设计审计修复」已于 2026-12-05 收口（[归档](../plan/archive/todo-archive-phases-29.md)、[收口记录](../design/governance/2026-12-05-phase29-closure.md)）。
> 准入、流转与归档规则见 [规划规范](../standards/planning.md)；阶段方向见 [roadmap.md](./roadmap.md)。

---

## 0. 优先级评分视图（当前期）

> 口径见 [规划规范 §9](../standards/planning.md#9-backlog-优先级双轴)（issue #747）。只列已评分候选；未列入者为「未评估」，不得作为高优先依据，触碰时补分。分数为 2026-11-30 判断（阶段 22 立项前复评；2026-12-01 阶段 23 / 12-02 阶段 25 立项时复核；2026-12-05 新登记候选按登记日评分；2026-12-06 阶段 30 立项时复核），季度或状态变化时复评。

| 候选 | 重要 | 紧急 | 建议 | 可复算依据 |
| :--- | :-: | :-: | :--- | :--- |
| [上游未修复依赖 `braces`](#31-安全与合规) | 3 | 2 | 延后 | 仅构建链、上游无补丁；最新仍为 3.0.3（2026-12-02 复核） |
| [commitizen glob 7 阻断 medium 告警](#31-安全与合规) | 2 | 1 | 延后 | 仅 dev 工具链；修复需 commitizen 6 major（Node 版本与 `pnpm commit` 适配需重验） |
| [文档站质量收口](#32-质量与测试) | 3 | 2 | 已立项阶段 34 | 死链约 60 处（2026-12-09 复扫）、README engines、nodemailer 拼写、docker 结构与模板转义；可全自动验证 |
| [i18n 10 语内容扩展](#32-质量与测试) | 3 | 3 | 阶段 34 已交付 es-ES；其余 4 语为阶段 35 候选 | 6 语已启用，其余 4 语各 18 模块 / 1810 个键；需翻译产能与 provenance 登记 |
| [Admin 数据表移动端卡片化](#34-ui-与主题) | 2 | 2 | 延后 | 阶段 15 只做基础可用（D49）；需行 / 列映射设计 |
| [caomei-ui FormItem 必填 / label 语义](#32-质量与测试) | 2 | 1 | 文档已收口，上游候选待裁定 | 必填仅视觉标记、label 走 `aria-labelledby` 属上游有意取舍；消费方按字段绑定 `required` / `aria-required` |
| [日志页 userId 过滤的可见性与统计口径](#34-ui-与主题) | 2 | 1 | 延后 | 仅误导解读、不阻断使用；需过滤 chip 与统计口径说明 |

> 2026-12-06：`caomei-ui 1.6.0` 升级与阶段 29 的 7 条 UI suggest 已上收**阶段 30** 并收口，从候选池移出；记录见 [阶段 30 收口](../design/governance/2026-12-06-phase30-closure.md)。
> 2026-12-07：SSO 凭据打码回写已上收**阶段 31** M2，从候选池移出；Jenkins / Cloudflare 经用户确认已解决，一并移除。
> 2026-12-08：路径前缀 i18n 的三处语言丢失已上收**阶段 33**（[范围登记](../design/governance/2026-12-08-phase33-registration.md)），从候选池移出。
> 2026-12-09：阶段 33 已收口（[收口记录](../design/governance/2026-12-09-phase33-closure.md)）；2FA 挑战、社交登录 / 绑定与注册默认回调的语言保持已交付，门禁与回归用例同批落地。

> 2026-11-28：原「验证码服务端校验与插件注册条件」（4/4 · 首排）与「登录事件 IP 写入契约」（4/3 · 排期）两条 4 分候选已按双轴优先级上收**阶段 17**（见 [阶段 17 范围登记](../design/governance/2026-11-28-phase17-registration.md)），不再作为候选保留；同分数下阶段 17 只取这两条，其余延后项维持原序。
> 2026-11-28：剩余候选中最高分的「时序型测试抖动」（3/3）已按双轴优先级上收**阶段 18**，并同批取同属质量域的两条 2/2 候选「覆盖率模块下限自动化校验」「文档站锚点与 GitHub slug 不一致」（见 [阶段 18 范围登记](../design/governance/2026-11-28-phase18-registration.md)）；同分的 3/2 候选（`braces` 上游无补丁、PKCE、localePath 收敛）维持延后，不并入本阶段。
> 2026-11-28：同分的 3/2 候选中，「OAuth 客户端 PKCE 策略可配置化」已上收**阶段 19**（见 [阶段 19 范围登记](../design/governance/2026-11-28-phase19-registration.md)）；`braces` 需等上游发版、localePath 收敛属 18 文件批量重构，两者继续延后，取舍理由见登记记录。
> 2026-11-29：localePath 收敛已上收**阶段 20** 并随阶段收口交付（门禁 + 全部字面路径归零），该候选已从 §3.2 移除；`braces` 仍待上游发版（最新发布仍为 3.0.3）。
> 2026-11-29：按用户选择立项**阶段 21**（组件库升级与工程门禁收口），上收 10 条候选——按钮根节点 scoped id 缺口、社交按钮等值覆盖、认证页死规则、站内跳转封装器门禁、破坏性提交机检、`conventional-committer` 副本、`AGENTS.md` §7.3 / §7.3.4 对齐、译文台账字段断言、`message-catalog` 断言复现；另新增 TODO-to-Issue 误报与阶段 20 复审残留两条落地项。
> 2026-11-30：阶段 21 已收口，除 `AGENTS.md` 对齐（M3.3 待用户授权）外全部交付并移出候选池；剩余候选维持延后。
> 2026-11-30：下阶段规划复评（阶段 21 收口后）。当前没有 4/4 首排候选；按「单轮可自动完成、不依赖外部产能或维护者安全取舍」筛出两条 3/2 排期候选：better-auth 1.7.29 三包升级、视觉漂移可感知体系。其余候选分数与依据见上表；未经用户选择不登记阶段。

---

## 1. 专项子规划

暂无独立子规划候选。

---

## 2. 功能性需求（Feature Backlog）

> 小节编号沿用历史：2.1 已随阶段 4（caomei-ui 迁移）交付、2.10 已随阶段 5 M10 交付，2.2 / 2.3 / 2.5 / 2.6 已上收阶段 6，编号不连续属预期。

### 2.4 Admin 日志登录事件与热力图

- 独立 IP 精确筛选与统计联动已作为阶段 6 M16 上收。
- **迁入来源**：既有 backlog「Admin 日志可视化」与阶段 6 范围裁定（2026-11-16 用户确认收窄 M16）。

### 2.7 开发者生态（长期方向）

- **轻量化 SDK（Web）**：提供 `auth-client` npm 包，封装登录 / 注册 / OAuth 流程，开箱即用。
- **轻量化 SDK（Node.js）**：服务端专用 SDK，支持 Headless 认证与 Token 管理。
- **文档中心自动化**：Swagger / OpenAPI 在线调试，API Playground。
- **插件 / 钩子系统**：在认证关键节点（`beforeAuth`、`afterLogin`、`beforeSessionCreate`）注入自定义逻辑。
- **社交登录扩展**：飞书、企业微信、钉钉（国内办公场景）。
- **文档国际化第 2 期（2026-12-08，未评估）**：首期已交付英文 README 与 `deployment/` 核心 7 篇 + `usage/` 8 篇（阶段 32）。剩余候选：`deployment/integrations/`（5 篇）与 `login-config/`（15 篇）的英文翻译、API / 设计 / 规范类文档的英文摘要、hreflang 与 sitemap；需先确认英文内容的人工校对产能与维护成本，再决定是否立项。

### 2.8 安全增强（长期方向）

- **风险管控体系**：基于地理位置、设备指纹的登录风险评分与拦截。
- **安全告警系统**：异地登录、高频失败、异常 IP 的实时告警（邮件 / 钉钉 / 飞书）。
- **高级审计日志**：企业级合规审计日志导出（CSV / JSON），满足 SOC2 / ISO27001 要求。

### 2.9 企业级特性（长期方向）

- **多租户 SaaS**：单实例支持管理多个独立组织租户，租户数据隔离。
- **组织 / 部门管理**：多级组织架构、角色委派、权限矩阵。
- **LDAP / AD 集成**：与传统企业目录服务对接，支持同步企业用户。

### 2.11 邮件链接重置（可选通道）

- **现状**：密码重置统一走验证码（邮箱 6 位码 300 秒 / 3 次尝试，短信同规格，均带 captcha 与 3 次/分限流）；`emailAndPassword.sendResetPassword` 已移除，`POST /api/auth/request-password-reset` 返回 `400 RESET_PASSWORD_DISABLED`，`/reset-password` 的白名单、限流与语言模块规则一并通过（2026-11-15，阶段 5 M5）。
- **重启条件**：出现「换设备 / 邮件客户端内一键完成」的明确需求，或外部集成方要求链接式重置；验证码通道仍保留，作为并列选项而非替代。
- **实现要点**：
    1. 恢复 `sendResetPassword` 回调与 `sendPasswordResetEmail` 模板（M15 后需按用户语言渲染两套邮件）。
    2. 新增 `/reset-password/[token]` 页面：路由 params 取 token，表单复用 `resetPasswordFormSchema`，提交 `authClient.resetPassword({ newPassword, token })`；过期 / 无效 token 给出独立提示。
    3. 客户端白名单 `middleware/auth.global.ts` 目前是 `pathname === path`，需改为前缀匹配（或新增 `publicPathPrefixes`），否则带 token 的路径会被拦到登录页；服务端中间件已是 `startsWith`。
    4. token 不随 GET 消费（`GET /api/auth/reset-password/:token` 只重定向），页面必须用 POST 消费，避免企业邮件网关预取把 token 用掉。
    5. 安全加固：`emailOTP.storeOTP` 切 `hashed`、`rateLimit.storage` 接 Redis（多实例下内存存储按实例计数）、重置成功后强制下线该用户全部会话。
    6. 补 i18n 键（`auth.resetPassword.*`）、视觉基线与单测（无效 token / 过期 / 弱密码 / 成功跳转）。
- **迁入来源**：阶段 5 M5 决策记录（2026-11-15 用户确认「验证码已足够，先下线邮件链接」）。

### 2.12 账号找回（阶段 2–5 剩余部分）

- **已交付部分**：阶段 9 / 10 / 11 见 [阶段归档索引](./todo-archive.md)（不再保留交付摘要）。
- **剩余方向**：设计阶段 2 剩余的管理员协助恢复审批流与工单；管理端审计检索（文件审计迁库）与 passkey / 硬件密钥；关闭 2FA 要求第二因子（D15，阶段 11 明确不做）。可信设备列表 / 吊销已于阶段 12 交付。
- **准入条件**：审批流与审计检索需用户另行授权；关闭 2FA 门槛变更须在阶段 11 收口后单独评估（避免与覆盖收紧叠加扩大「同时丢失因子」的死锁面）。
- **明确不做**：管理员重置 2FA / 备份码（D4）、管理员代设密码（D8）保持不允许。
- **迁入来源**：2026-11-18 用户提出的邮箱封禁找回问题与专项分析；外部参照见 [调研](../design/governance/2026-11-18-account-recovery-research.md)。

---

## 3. 技术债务（Tech Debt）

### 3.1 安全与合规

- **上游未修复依赖告警跟进**（重要 3 / 紧急 2 · 延后）：`braces`（GHSA-vfj7-8cjw-p6xm，需 ≥3.0.4，lock 仍为 3.0.3）暂无已发布补丁版本，仅存在于构建 / 开发工具链；待上游发版后升级并复查 `pnpm audit`（2026-12-02 复核仍为 3.0.3）。
- **迁入来源**：既有 backlog「上游未修复依赖告警跟进」与原 `todo.md`「低优先级 · 安全审计工具集成」（安全审计已由 `.github/workflows/security-auto-fix.yml` 每日巡检 + Dependabot 落地，不再作为候选）。
- 2026-12-02：管理端会话令牌按会话 ID 撤销、微博 `emailVerified`、`tar` 豁免复核、terser / fast-xml-parser / node-forge 告警与阶段外安全整改留痕已上收阶段 25（见 [§4.1](#41-候选组合状态未授权)），不再作为候选保留。
- 2026-12-04：阶段 27 的管理端会话列表收尾、`lib/auth.ts` 拆分、根路径语言别名与 SSO providers API 文档已随阶段 27 交付并移出候选池（见 [阶段 27 收口记录](../design/governance/2026-12-04-phase27-closure.md)）。
- **commitizen 4.x 依赖 glob 7.2.3 阻断 medium 告警**（重要 2 / 紧急 1 · 延后，2026-12-05 发现）：`glob` alert #412（≤14.0.5）的修复版本为 14.0.6，主依赖树已全部是 14.0.6，仅 `commitizen@4.3.2` 固定 `glob@7.2.3`（glob 8+ 改为 `globSync`，commitizen 4 的 `glob.sync` 调用不兼容）。可消除路径是升级 `commitizen`（2026-12-07 复核最新为 `6.0.0`，已不再依赖 glob；引擎要求 `^22.23.5 || ^24.22.3 || >=26.13.1`，高于项目当前 engines，属 major 迁移，且需重验 `pnpm commit` 与 `cz-conventional-changelog-cmyr` 适配）。按「依赖大版本先跟踪不立即迁移」处理；Dependabot 的 glob 安全更新任务会持续报 `security_update_not_possible`，属预期噪声。
- **SSO 凭据打码值回写**：2026-12-07 已上收**阶段 31** M2（D162：留空/打码值=保留，显式清除用独立动作），从候选池移出；记录见 [阶段 31 范围登记](../design/governance/2026-12-07-phase31-registration.md)。
- **medium `tar #406`**（`GHSA-p96f-8xj2-g85p`）：与 19 条 high 同因（仅构建期、上游未支持 tar 8），按 medium 不阻塞发布、不登记豁免；tracking = [tar 豁免复核](../design/governance/2026-12-07-tar-exemption-review.md)，随 tar 8 升级修复。
- **认证面审计移交**（2026-12-07，未评估，来源 [认证面安全审计](../design/governance/2026-12-07-auth-surface-security-audit.md)）：
    - **SSO 属性直授管理员（SF-03）**：`department` / `jobTitle` 命中即映射 `admin`，属性由 IdP 租户控制；需改为白名单或人工确认。复核点：修改 `organizationProvisioning.getRole` 或接入新 IdP 时重评。
    - **`trustEmailVerified` 隐式前提（SF-04）**：仅在自助注册端点关闭时成立。复核点：任何放开 `/sso/register` 或 `disableImplicitSignUp` 的改动必须同步评审。
    - **DB TLS 未提供 CA 默认不校验（SF-06）**：既有部署可能静默明文传输；需部署文档与启动检查强化。复核点：每次数据库 / 部署配置变更与 M3 巡检。
    - **SSO 凭据明文入库（SF-07）**：`clientSecret` / `oidcConfig` / SAML 私钥建议静态加密或接 KMS。复核点：接入需要额外密钥的 IdP 或做合规审计时重评。
    - **OAuth 客户端密钥无轮换（SF-08）**：`client_secret_expires_at: 0`，需补轮换端点与过期策略。复核点：新增客户端管理能力或安全公告涉及凭据轮换时。
    - **上传 key 随机段非密码学（SF-09）**：`Math.random()` 改为 `crypto.randomUUID()`。复核点：下一次上传 / 存储相关改动时顺带修复。
    - **指纹信息（SF-10）**：`/api` 返回版本号、`includeDisabled` 匿名可枚举未启用社交渠道。复核点：对外暴露面审计或安全巡检时重评。
    - **CSP 覆盖不足（SF-11）**：仅 `frame-ancestors` / `base-uri`，script / style 待推进。复核点：引入构建期 nonce / hash 或新增内联脚本时。
    - **外部请求无显式超时（SF-13）**：邮件 / 短信 / 存储 SDK 依赖库默认值。复核点：出现请求挂起告警或供应商 SDK 升级时。

### 3.2 质量与测试

> `caomei-ui 1.6.0` 升级与视觉基线重采已于**阶段 30** 完成（2026-12-06）；`caomei-ui 1.7.0` 升级与视觉回归已于 **2026-12-12** 完成，记录见 [1.6.0 升级记录](../design/governance/2026-12-06-caomei-ui-1.6.0-upgrade.md)、[阶段 30 收口记录](../design/governance/2026-12-06-phase30-closure.md) 与 [1.7.0 升级记录](../design/governance/2026-12-12-caomei-ui-1.7.0-upgrade.md)。

- **文档站质量收口（重要 3 / 紧急 2 · 已立项阶段 34，2026-12-09）**：汇总阶段 32 遗留的文档站缺陷——中文存量死链、`ignoreDeadLinks` 收窄、模板插值转义、docker / getting-started 结构、nodemailer 拼写与 README engines 口径；范围见 [阶段 34 范围登记](../design/governance/2026-12-09-phase34-registration.md)。可全自动验证，作为阶段 34 M1–M3 交付。
- **文档站双语首期的遗留项（2026-12-08，已上收阶段 34）**：阶段 32 M1.1 / M1.2 审计与门禁发现，均不影响首期验收：
    - **语言切换的按页映射**：英文页与中文页目录结构不同（`/docs/**` vs `/en/**`），VitePress 默认「当前路径换前缀」会生成 `/en/docs/...` 死链（253 个中文页），M1.1 因此设 `themeConfig.i18nRouting: false`，语言菜单只跳各语言首页。后续若要「切到当前页的英文版」，需为每篇英文页维护中文源 + 英文路由映射（可落在 `docs/en/translation.md` 的滞后登记表扩展上）。
    - **中文存量死链（2026-12-10 已清零）**：`docs/design/governance/**` 等约 60 处相对路径（2026-12-09 基线）指向已归档 / 移动的目标（如 `../plan/backlog.md`），已随阶段 34 M1.1–M1.4a 按批次清理，门禁脚本 `scripts/quality/check-doc-anchors.mjs` 覆盖范围同步扩到 `docs/` + 两份 README（目录页要求尾斜杠、围栏与行内代码内的示例链接豁免）。**站点级收口（2026-12-10）**：`ignoreDeadLinks` 已移除，8 处「非页面目标」按「外链 + 文本」口径处理（`LICENSE` / `.ai/**` 改 GitHub 外链，`*.sql` 与 `localhost` 改行内代码），`pnpm docs:build` 与 `pnpm docs:anchors` 双重阻断；该项已无遗留。
    - **文档内模板插值未转义**：`docs/design/governance/2026-11-15-m2-locale-modules.md` 第 46 行在行内代码里写了双大括号 + `$t(...)` 的 Vue 模板插值，VitePress 构建期打印 `TypeError: _ctx.$t is not a function`（退出码 0，但该段内容不渲染）。修复方向：改用 `v-pre` / 转义占位，或在文档规范补「模板插值需转义」。
    - 复核点：阶段 32 已收口（2026-12-08），该组已上收阶段 34 并按批次清零；`ignoreDeadLinks` 已移除、中文文档回归门禁已补。
    - **站点可服务范围机检（2026-12-10 新登记，重要 2 / 紧急 1）**：`docs:build` 只校验「页面型目标」，`.json` / `.ts` / `.png` 等资源扩展名不在校验范围，`docs:anchors` 又只校验「文件是否存在」，因此仓库内非站点文件（`.github/*.json`、`tests/**`）的相对链接会渲染成线上 404 而无人拦截（2026-12-10 已清 4 处）。建议给 `check-doc-anchors` 补「相对链接目标必须落在站点可服务范围（`docs/`、根级页面或 `public/`）」的机检，并把 `checkEnglishNavLinks` 泛化到中文 nav / sidebar（当前 83 条无失效，仅缺守卫）。
    - **示例 API 拼写**：`docs/usage/troubleshooting.md` 与英文版均写 `nodemailer.createTransporter`（正确为 `createTransport`），读者照抄会报错；修复时中英同批改。
    - **中文源结构缺陷**：`docs/deployment/docker.md` 有一个空标题（`### 生产部署（PostgreSQL + Redis）` 下无内容）与一段四反引号 `env` / 内层 `yaml` 围栏嵌套错位，英文版忠实继承；修的时候源文与译文必须同批改。`docs/usage/getting-started.md` 有 5 处 `/docs/guides/*` 死链（英文版已改指存在的页面），中文源待清理。
- **README 环境要求与 engines 不一致（2026-12-08，已上收阶段 34）**：中英文 README 的「环境要求」均写 `Node.js >= 18`，而 `package.json` 的 `engines.node` 为 `^22.22.3 || ^24.15.0 || >=26.0.0`，徽章为 `>=22.22.3`；照原文翻译会把该错误带进英文主入口。修复时两版一起改为与 `engines` 对齐，避免单边漂移。复核点：`pnpm lint:md:check` 与一次全量 `pnpm install` 的 engine 校验。
- **语言选择器与语言包对齐（2026-12-12 更新）**：切换器当前显示 6 种语言；`es-ES` 已按 `ui-ready` + 机翻 + 术语表口径启用（阶段 34 M5，不进入索引）。`i18n/config/locale-registry.ts` 仍对 fr-FR / de-DE / ru-RU / pt-BR 设 `enabled: false`，这 4 个语言包的 1810 个键仍为 `TODO:` 占位，直接启用会显示占位文案；后续完成翻译后再逐语言启用并更新 `readiness`。复核点：翻译批次交付后逐语言开放，`i18n:check` 与语言切换视觉用例同步。
- **caomei-ui 新增语言对齐（2026-12-12 评估完成，短期不扩面）**：caomei-ui 1.7.0 内置 17 种语言，项目 10 语是其子集；多出的 7 语（id-ID / it-IT / nl-NL / pl-PL / th-TH / tr-TR / vi-VN）没有项目文案，启用需按「语言 × 6 模块」补 18 模块翻译、Registry / 加载器 / provenance / 门禁五项，7 语共 21 个小条目，至少需要两个阶段。结论：阶段 34 不扩面、阶段 35 仍以 fr-FR / de-DE / ru-RU / pt-BR 四语为先，7 语留作语言面第二轮候选。证据与成本见 [2026-12-12 对齐评估](../design/governance/2026-12-12-caomei-ui-locale-surface-assessment.md)。复核点：每次 caomei-ui 大版本升级时重跑 `dist/locale` 清单对比。
- **Spug 短信通知能力**：Spug 渠道只支持模板变量，无法发送任意变更通知文本；手机改绑的旧通道通知在 Spug 下会记录 `sms-provider-does-not-support-notification`。如需覆盖自建 Spug 部署，需在模板平台新增通知模板或改用支持自由文本的渠道。

- **Request 级 locale 解析归属（已并入阶段 34 M3.2，2026-12-09）**：2FA 覆盖挑战需要从 better-auth 的 `Request` 推断语言，当前复用 `server/utils/email/i18n.ts` 的 `getRequestLocaleFromRequest`，认证插件模块图因此带入 5 份邮件语言包。功能正确；后续把该函数与 Cookie / Accept-Language 解析上移到 `server/utils/i18n.ts`，邮件模块改为转调，避免认证面依赖邮件域资源。复核点：`getRequestLocale` 与 `getRequestLocaleFromRequest` 口径一致（query → cookie → Accept-Language → 默认），迁移后跑 2FA 与邮件两组单测。
- **测试覆盖率长期达标**：核心逻辑 Lines 覆盖率长期目标 ≥ 60%，2026-11-05 基线（75.95%）已达到；2026-11-06 阶段 2 复测 Statements 78.26% / Lines 78.49%，后续关注 `pages`（34.92%）与 `plugins`（25.00%）等未覆盖区域，不再以全局数字作为阶段门槛。
    - 阶段 2 按范围设下限并全部达标：`server/api` ≥95%（95.94%）、`composables` ≥80%（84.35%）、`components/base` ≥75%（90.11%），全局不跌破 75.74%。
    - 详见 [测试规范](../standards/testing.md)。
- **caomei-ui `manualSorting` 透传**（重要 2 / 紧急 1 · 上游已在 1.7.0 提供）：消费方已用 `controlledSortAccessor` 消除当前页二次排序。**阶段 28 M3.2 裁定（2026-12-04）**：维持现状——不 fork caomei-ui、不做页面内客户端绕过，排序结果以服务端为准，展示由 `cell` / `#cell-*` 承担；`sortable` 列必须有 `cell` 或同名插槽（守卫见 `tests/unit/pages/admin/admin-sort-contract.spec.ts`）。**2026-12-12 更新**：caomei-ui 1.7.0 已新增 `manualSorting`；后续评估服务端排序页显式传 `manual-sorting`、移除中性 accessor，并处理受控排序第三次点击的空排序（当前 handler 忽略空值，表头回到未排序而数据仍按旧排序）。
- **国际化 10 语内容扩展**（重要 3 / 紧急 3 · es-ES 已于阶段 34 交付，阶段 35 其余 4 语）：阶段 8 只启用 5 语（zh-CN / en-US / zh-TW / ja-JP / ko-KR），es-ES / fr-FR / de-DE / ru-RU / pt-BR 最初仅登记在 Registry 且 `enabled=false`；阶段 20 ② 补齐 5 语的占位骨架，**阶段 34 M5（2026-12-12）完成 es-ES 全量翻译并按 `ui-ready` 启用**，剩余 fr-FR / de-DE / ru-RU / pt-BR 仍为占位。**2026-12-12 流程口径（阶段 34 M4.1）**：批次固定为「语言 × 6 模块」，顺序 core → business → admin；`ui-ready` 允许 `machine+glossary` + `nativeReview=false` 启用，`seo-ready` 仍要求母语终审。术语表、批次与 provenance 字段见 [translation.md §8–§9](../en/translation.md#8-glossary-for-ui-messages)，门禁清单与台账策略见 [i18n 规范 §13](../standards/i18n.md#13-占位骨架翻译批次与启用口径阶段-20-d76--阶段-34-d181)。
- **新语言母语审校与 seo-ready 升级**：zh-TW / ja-JP / ko-KR / es-ES 为机器翻译 + 术语表校订的 `ui-ready`（`nativeReview=false`，不索引；阶段 34 D181 明确 `ui-ready` 允许机翻 + 术语表启用）；母语审校、术语确认与核心页视觉抽检后逐语言升级 `seo-ready` 并进入 sitemap / hreflang。
- **stylelint 18 规则补位**：`stylelint-config-cmyr@1.1.0` 为兼容 SCSS 变量关闭了 `value-no-invalid`（实测现有样式 21 条误报），取值拼写错误暂时不再被拦截；待上游支持 SCSS 变量值后恢复。同配置的 `stylelint-config-recommended-scss@17.0.1` peer 仍为 `stylelint ^17`，需上游升 `^18` 才与 stylelint 18 正式对齐。
- **caomei-ui FormItem 必填 / label 语义**（2026-12-12 更新）：1.7.0 已实现 label 点击聚焦内部控件，并把 `required` / `aria-required` 暴露到插槽；项目旧的全局 `plugins/form-label-focus.client.ts` + `utils/web/focus-form-label.ts` 成为冗余（双击同控件，当前无可见副作用）。后续清理时删除插件、工具与单测；必填仍由字段族显式绑定 `required` / `aria-required`，表单校验归 `useForm` + Zod。直接 `CaomeiFormItem` + `CaomeiSelect` 的字段（如 SSO 协议类型）尚未消费 `field.required` / `field['aria-required']`，需补可访问性接线。
- **浮动控件与模态层级**（2026-12-12 观察，未评估）：按实际有效层级区分——`ThemeToggle` 1100；`LanguageSwitcher` 组件自身 1200，位于默认布局 `.layout-default__actions`（1100）容器内，实际有效 1100；Admin 布局语言切换器位于 `.admin-sidebar`（100），实际低于遮罩；`GithubCorner` 9999（仅 Demo 模式）；`FeedbackButton` 1000（与基础遮罩同层，低于确认框）。ConfirmDialog 1005 只保证高于 Dialog 层，不高于下拉 1050 / 提示 1060 / Toast 1100 / 图片预览 1100，也不高于高于 1005 的全局浮层（ThemeToggle 1100 / 默认布局语言切换器 1100 / GithubCorner 9999）；是否统一收敛需单独 UI 审计，避免影响全局可达性与既有截图。
- **captcha 启用态与提交中 / 成功 Toast 视觉**（重要 2 / 紧急 1 · 延后）：2FA 绑定 / 备份码 / 验证码错误已由阶段 27 `two-factor-dialogs.visual.spec.ts` 覆盖；剩余 captcha 启用态、提交中 / 成功 Toast 仍需可控 provider 或网络延迟，条件不满足时保持人工抽查，不造假 fixture。
- **迁入来源**：原 `todo.md`「低优先级 · 文档同步」与既有 backlog 质量类条目。

### 3.3 基础设施

- Jenkins / Cloudflare 加固：2026-12-07 经用户确认已解决，从候选池移除（D164）。
- **Dependency Cruiser 依赖图**：配置 `depcruise` 验证 `utils/shared` / `server/utils` / `utils/web` 分层约束。
- **SonarQube / Codecov 集成**：接入外部质量平台，持续追踪覆盖率与代码异味趋势。
- **Nx / Turborepo 调研**：评估分模块构建的可行性，提升超大项目构建速度。

### 3.4 UI 与主题

> **2026-12-04 UI 设计审计 → 2026-12-05 阶段 29 已收口**：9 条 blocker / 18 条 warning 全部关闭。6 条 suggest 已于 2026-12-06 在**阶段 30** 收口，S01 部分 deferred：S03 随 1.6.0 关闭，S04–S07 落地，S02 抽样确认无 3 层嵌套边框；S01 的数字 / 单位 NBSP 转入下方候选。证据见 [阶段 30 收口记录](../design/governance/2026-12-06-phase30-closure.md)。

- **数字 / 单位不换行空格全量替换（S01 残项）**（重要 1 / 紧急 1 · 延后）：阶段 30 已统一省略号与中文引号；NBSP 因单测与视觉夹具按普通空格引用、当前无可见断行问题而 deferred，需先更新断言与基线再按页面组替换。
- **Admin 数据表移动端卡片化**（重要 2 / 紧急 1 · 延后）（2026-11-26 阶段 15 D49 延后）：当前移动端只保证侧栏收起、输入字号 ≥16px 与表格横向滚动；卡片化需要新的行 / 列映射、选择态与视觉矩阵，待评估后另立条目。
- **Demo 模式语言切换偏移验证**：`data-preset` / GitHub 角标与右上角语言切换共存时的偏移仅在 `NUXT_PUBLIC_DEMO_MODE=true` 下可见，需在 Demo 构建中补一次视觉确认。
- **日志页 userId 过滤的可见性与统计口径**（重要 2 / 紧急 1 · 延后，2026-12-04）：会话弹窗截断跳转会带 `userId`，但日志页没有「正在按用户过滤」的提示或清除入口，统计卡片 / 趋势 / 登录事件仍是全局数据，容易被误读。修复方向：过滤 chip + 清除按钮（同步移除 query），或标注统计口径并给登录事件面板传同一过滤。

- **个人资料导航组移动端首帧横向闪现（2026-12-07，未评估）**：`profile-header` 服务端默认横向，挂载后按 `innerWidth <= 1024` 转纵向，移动端首帧有一次局部跳变（不影响滚动锚点与文档高度）。触发条件：下次该组件布局再变更时改用容器查询或 CSS-only 断点，或随 profile 页容器断点方案一起处理；复核点：移动端首帧无横向裁切。
- **Spug 短信通知能力**

### 3.5 移动端与认证可用性

> 2026-11-25 移动端审计（390×844 / 360×640，5 语言 × 19 页）登记；完整证据、复测现状与排期建议见 [移动端认证审计](../design/governance/2026-11-25-mobile-auth-audit.md)。769–1024 平板断点、1024 横向基线、SSO 暗色与 Admin 移动端导航可访问性已于 2026-11-28 由阶段 16 交付（见 [阶段 16 收口记录](../design/governance/2026-11-27-phase16-closure.md)）。

暂无剩余候选：OAuth web http 回环已随阶段 25 M3.2 上收。

---

## 4. 候选阶段组合（未授权）

> 只记录组合与容量估算，不等于启动授权；启动须经用户决策并同步 todo / roadmap / 设计记录。

### 4.1 候选组合状态（未授权）

认证移动端可用性已于 2026-11-26 上收阶段 15；剩余移动端候选合并到 [§3.5](#35-移动端与认证可用性)，不再单列组合。

**2026-11-29 评估（阶段 20 收口后）**：阶段 20 已交付原 3/2 候选「localePath 收敛」，剩余已评分候选仍不满足「单轮可自动完成且不依赖外部决策」的立项条件，因此保持无活跃阶段：

- `braces`（3/2）：上游最新发布仍为 3.0.3，无补丁可升，只能等；
- i18n 10 语（2/1）：需要翻译与母语审校投入，机器翻译产物按现有 provenance 口径不能直接启用；
- Admin 数据表卡片化（2/1）：涉及行 / 列映射、选择态与视觉矩阵扩容的设计取舍；
- OAuth web 回环（2/1）：剩余部分只是 `allowInsecureRedirectUri` 的部署取舍，需维护者裁定。

**2026-11-29 立项（阶段 21）**：用户从候选页选择「组件库升级与工程门禁收口」，已上收 caomei-ui 1.5.0 升级、封装器门禁、提交纪律、i18n 台账与仓库治理共 10 条候选（见 [阶段 21 范围登记](../design/governance/2026-11-29-phase21-registration.md)）。剩余已评分候选与后续组合：

- `braces`（3/2）：上游 3.0.3 无补丁，继续等待；
- 视觉漂移可感知 / Admin 深度覆盖 / 视觉矩阵补位（2/2、2/1、1/1）：可作为下一阶段「测试与视觉基线治理」组合；
- i18n 10 语（2/1）：需翻译与母语审校产能；
- Admin 数据表卡片化（2/1）、OAuth web 回环（2/1）、better-auth 升级（2/1）：各自需设计或维护者决策。

阶段 21 收口后，上述候选按 [规划规范](./../standards/planning.md) 重新评估；当前待办见 [todo.md](./todo.md)。

**2026-11-30 收口（阶段 22）**：better-auth 1.7.29 三包升级、视觉漂移可感知、Admin 页面深度覆盖、视觉矩阵补位四条候选已随阶段 22 交付并移出候选池（见 [阶段 22 收口记录](../design/governance/2026-11-30-phase22-closure.md)）。当时剩余候选：`braces`（等上游 3.0.4）、i18n 10 语（需翻译 / 审校产能）、Admin 数据表卡片化（设计取舍）、OAuth web 回环（维护者安全取舍）、DataTable / FormItem 上游能力缺口、`lib/auth.ts` 拆分、多实例缓存、2FA / captcha 视觉覆盖条件；其中 OAuth web 回环与多实例缓存已随阶段 25 上收。

**2026-12-01 立项（阶段 23）**：master 视觉门禁因 Dependabot 自动合并 `@playwright/test` 1.65.1 而整体失效（镜像停在 chromium 1254），把「依赖与 CI 供应链治理」的紧急度拉到 4。用户选择方案 A 并说明「A+B+C 全做，分期推进」，据此登记**阶段 23**（依赖与 CI 供应链治理），上收两条候选：GitHub Actions 供应链钉定（§3.3）、锁文件 specifier / peer 元数据对齐（§3.2），并新增 §3.2「Playwright / Chromium 升级与基线重采」与 §3.1「阶段外安全整改留痕」两条延后候选。

后续阶段顺序（未授权，只记录顺序与边界）：

1. 阶段 23：依赖与 CI 供应链治理（**2026-12-01 已收口**）。
2. 阶段 24：依赖收敛、Nuxt 4.7 迁移与覆盖补位（**2026-12-02 已收口**）。
3. 阶段 25：安全凭据与 OAuth 边界收口（**2026-12-02 已收口**，见 [收口记录](../design/governance/2026-12-02-phase25-closure.md)）。
4. 阶段 26：caomei-ui 高级组件替换——图表 / 二维码，先建视觉基线再迁移（**2026-12-03 已收口**，见 [收口记录](../design/governance/2026-12-03-phase26-closure.md)；富文本无使用落点，不替换）。
5. 阶段 27：认证内核拆分与管理端体验收口（**2026-12-04 已收口**，见 [收口记录](../design/governance/2026-12-04-phase27-closure.md)）。

**2026-12-01 立项（阶段 24）**：用户选择方案 A「依赖收敛 + 迁移收尾 + 覆盖补位」，上收 8 条候选——覆盖率统计排除 JSON、Nuxt 4.7 余 3 个 spec 的 stub 断言迁移、Playwright / Chromium 升级与基线重采、Admin OAuth 对话框单元测试、Admin 对话框内部滚动区视觉、改绑确认页视觉基线、Mergify 必备 check 名机检、`AGENTS.md` §7.3 / §7.3.4 对齐（用户同批授权）；并新增 Vite 8.4 合并与 Nuxt 4.7 rebase 收尾两条执行项。范围见 [阶段 24 范围登记](../design/governance/2026-12-01-phase24-registration.md)。

**2026-12-02 立项（阶段 25）**：用户选择方案 A「安全凭据与 OAuth 边界收口」，上收 6 条候选——管理端会话令牌按会话 ID 撤销、存量 fragment 回调盘点、`redirectUriValueSchema` 逗号 / 空串缺陷、OAuth web 回环开发开关、微博 `emailVerified` 语义核验、注册规则多实例缓存，并把 terser / fast-xml-parser / node-forge / `tar` 四条依赖告警与阶段外安全整改留痕一并纳入。范围见 [阶段 25 范围登记](../design/governance/2026-12-02-phase25-registration.md)。同批用户把「图表 / 二维码替换为 caomei-ui 高级组件」列为后续目标，登记为阶段 26 候选（先建视觉基线再迁移）；富文本编辑器因项目内无使用落点，用户 2026-12-02 确认不替换。

**2026-12-02 立项（阶段 26）**：用户选择方案 A「caomei-ui 高级组件替换（图表 / 二维码）」，上收 4/2 候选「caomei-ui 高级组件替换」——趋势图迁 `CaomeiChart`（ECharts）、2FA 绑定二维码迁 `CaomeiQRCode`、先建视觉基线再迁移、移除 `chart.js` / `qrcode` 直接依赖。范围见 [阶段 26 范围登记](../design/governance/2026-12-02-phase26-registration.md)。

**2026-12-03 立项（阶段 27）**：用户选择方案 A「认证内核拆分与管理端体验收口」，上收 6 条候选——`lib/auth.ts` 拆分、管理端会话列表收尾（4 项）、根路径 `zh-Hant` / `zh-HK` 语言别名、`/api/admin/sso/providers` API 文档、2FA 弹窗视觉覆盖（captcha 启用态保留）、DataTable 服务端排序口径（同日追加 M4）。范围见 [阶段 27 范围登记](../design/governance/2026-12-03-phase27-registration.md)。

阶段 27 收口后，后续候选需按 [规划规范](../standards/planning.md) 重新评估双轴分数与当时证据（Backlog 优先、不自动升级）。

**2026-12-04 立项（阶段 28）**：用户选择方案 A「认证安全与质量收尾」，上收 SSO 响应脱敏、会话自身全部撤销 409 与截断跳转、DataTable sortable 列守卫与 `manualSorting` 裁定、社交登录 scope 单复数取证与配置契约；范围见 [阶段 28 范围登记](../design/governance/2026-12-04-phase28-registration.md)。

**2026-12-06 阶段 30 已收口**：`caomei-ui` 1.6.0 与阶段 29 suggest（S01–S07）已完成，记录见 [阶段 30 收口](../design/governance/2026-12-06-phase30-closure.md)。SSO 凭据回写已上收阶段 31 M2；Jenkins / Cloudflare 已解决；Admin 数据表卡片化、日志 userId 过滤与 10 语翻译继续保留在候选池；文档国际化已由阶段 32 交付（2026-12-08 收口）。

**2026-12-09 立项（阶段 34）**：用户先选「文档站质量收口」，并备注「应该继续推进 i18n」「推进到 10 语翻译」，最终确认合并范围 A+「文档站质量收口 + i18n 语言面收尾」。按容量拆为：阶段 34 交付文档站质量、i18n 语言面代码、翻译流水线与 es-ES 试点（6 大条目 / 15 小条目）；阶段 35 候选为 fr-FR / de-DE / ru-RU / pt-BR 四语翻译（12 小条目）与 10 语切换器 / SEO 就绪度验收。范围见 [阶段 34 范围登记](../design/governance/2026-12-09-phase34-registration.md)。

后续建议顺序（阶段 34 已登记；其余未授权，只记录依赖与取舍）：阶段 34 收口后依次为「阶段 35：其余 4 语翻译与 10 语就绪度」→「Admin 数据表卡片化 / 日志过滤」→「caomei-ui 17 语言对齐」。英文 README 与 deployment/usage 文档已随阶段 32 交付；阶段 33 的 Request 级 locale 上移义务已并入阶段 34 M3.2。

---

## 5. 已否决 / 暂缓提案


记录曾被考虑但已否决或无限期延后的条目，避免重复讨论。

| 提案 | 结论 | 原因 |
|------|------|------|
| 使用 Valibot 替代 Zod | 暂缓 | Zod 已有成熟生态和大量迁移成本，暂不考虑替换。 |
| 引入 GraphQL | 否决 | 当前 REST API 复杂度不需要 GraphQL，增加维护负担。 |
| 微服务拆分 | 否决 | 项目规模未达到需要拆分的程度，增加运维复杂度。 |
| WebAuthn / FIDO2 支持 | 计划中 | 已在路线图中，暂无紧急需求排期。 |
| PrimeVue 5.x 升级 | 暂缓 | 先评估组件库迁移到 caomei-ui 的方向；在方向确定前维持 PrimeVue 4.x 锁定，避免跨 major 混装。 |
