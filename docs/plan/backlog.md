# 产品 backlog（待办池）

> **状态**：阶段 36「10 语收尾（ru-RU / pt-BR）」已于 2026-12-13 收口（[归档](../plan/archive/todo-archive-phases-36.md)、[里程碑](../plan/archive/roadmap-phases-36.md)、[收口记录](../design/governance/2026-12-13-phase36-closure.md)）。阶段 37「文档前门与任务分层」已于 2026-12-14 收口（[收口记录](../design/governance/2026-12-14-phase37-closure.md)）；阶段 38「UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径」已于 2026-12-15 收口（[归档](../plan/archive/todo-archive-phases-38.md)、[里程碑](../plan/archive/roadmap-phases-38.md)、[收口记录](../design/governance/2026-12-15-phase38-closure.md)）。阶段 39「英文文档优化（文档国际化第 2 期）」已于 2026-12-17 收口（[归档](../plan/archive/todo-archive-phases-39.md)、[里程碑](../plan/archive/roadmap-phases-39.md)、[收口记录](../design/governance/2026-12-17-phase39-closure.md)）。阶段 40「UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）」已于 2026-12-18 收口（[归档](../plan/archive/todo-archive-phases-40.md)、[里程碑](../plan/archive/roadmap-phases-40.md)、[收口记录](../design/governance/2026-12-18-phase40-closure.md)）。阶段 41「质量安全收口、浮层层级治理与 i18n 审校试点」已于 2026-12-20 收口（[归档](../plan/archive/todo-archive-phases-41.md)、[里程碑](../plan/archive/roadmap-phases-41.md)、[收口记录](../design/governance/2026-12-20-phase41-closure.md)），M4.3 母语审校 / `seo-ready` 放量按用户裁定延后并迁回候选，后续候选组合见 [§4.1](#41-候选组合状态未授权)；**当前进行中阶段为阶段 42「安全加固与运维韧性」**（2026-12-25 按用户裁定候选 ① 立项，[范围登记](../design/governance/2026-12-25-phase42-registration.md)）。阶段 35「文档站 i18n 路径统一与 fr-FR / de-DE 翻译」已于 2026-12-12 收口（[归档](../plan/archive/todo-archive-phases-35.md)、[里程碑](../plan/archive/roadmap-phases-35.md)、[收口记录](../design/governance/2026-12-12-phase35-closure.md)）。阶段 34「文档站质量收口与 i18n 语言面收尾」已于 2026-12-12 收口（[归档](../plan/archive/todo-archive-phases-34.md)、[里程碑](../plan/archive/roadmap-phases-34.md)、[收口记录](../design/governance/2026-12-12-phase34-closure.md)）。阶段 33「i18n 回调修复与语言面治理」已于 2026-12-09 收口（[归档](../plan/archive/todo-archive-phases-33.md)、[收口记录](../design/governance/2026-12-09-phase33-closure.md)）。阶段 32「文档国际化首期」已于 2026-12-08 收口（[归档](../plan/archive/todo-archive-phases-32.md)、[收口记录](../design/governance/2026-12-08-phase32-closure.md)）。阶段 31 已于 2026-12-07 收口（[归档](../plan/archive/todo-archive-phases-31.md)、[收口记录](../design/governance/2026-12-07-phase31-closure.md)）。阶段 30「组件库 1.6.0 升级与 UI 精致度收口」已于 2026-12-06 收口（[归档](../plan/archive/todo-archive-phases-30.md)、[收口记录](../design/governance/2026-12-06-phase30-closure.md)）。阶段 29「UI 设计审计修复」已于 2026-12-05 收口（[归档](../plan/archive/todo-archive-phases-29.md)、[收口记录](../design/governance/2026-12-05-phase29-closure.md)）。
> 准入、流转与归档规则见 [规划规范](../standards/planning.md)；阶段方向见 [roadmap.md](./roadmap.md)。

---

## 0. 优先级评分视图（当前期）

> 口径见 [规划规范 §9](../standards/planning.md#9-backlog-优先级双轴)（issue #747）。只列已评分候选；未列入者为「未评估」，不得作为高优先依据，触碰时补分。分数为 2026-11-30 判断（阶段 22 立项前复评；2026-12-01 阶段 23 / 12-02 阶段 25 立项时复核；2026-12-05 新登记候选按登记日评分；2026-12-06 阶段 30 立项时复核；2026-12-13 新登记候选按登记日评分；2026-12-14 阶段 37 立项时复核并补入 css-what / SF-09；2026-12-15 阶段 38 立项时复核并移出已上收候选；2026-12-16 阶段 39 立项时复核并移出英文文档优化候选；2026-12-17 阶段 39 收口后复核，保留 UI 语言面第二轮为下一阶段优先候选；2026-12-17 阶段 40 立项时复核并移出 UI 语言面第二轮候选；2026-12-18 阶段 40 收口后复核；2026-12-20 阶段 41 立项 / 收口时复核并移出已上收候选；2026-12-25 阶段 42 立项时复核并确认候选 ① 上收，SF 条目迁出本视图），季度或状态变化时复评。

| 候选 | 重要 | 紧急 | 建议 | 可复算依据 |
| :--- | :-: | :-: | :--- | :--- |
| [上游未修复依赖 `braces`](#31-安全与合规) | 3 | 2 | 延后 | 仅构建链、上游无补丁；最新仍为 3.0.3（2026-12-02 复核） |
| [commitizen glob 7 阻断 medium 告警](#31-安全与合规) | 2 | 1 | 延后 | 仅 dev 工具链；修复需 commitizen 6 major（Node 版本与 `pnpm commit` 适配需重验） |
| [Admin 数据表移动端卡片化](#34-ui-与主题) | 2 | 2 | 延后 | 阶段 15 只做基础可用（D49）；需行 / 列映射设计 |
| [日志页 userId 过滤的可见性与统计口径](#34-ui-与主题) | 2 | 1 | 延后 | 仅误导解读、不阻断使用；需过滤 chip 与统计口径说明 |

> 2026-12-06：`caomei-ui 1.6.0` 升级与阶段 29 的 7 条 UI suggest 已上收**阶段 30** 并收口，从候选池移出；记录见 [阶段 30 收口](../design/governance/2026-12-06-phase30-closure.md)。
> 2026-12-07：SSO 凭据打码回写已上收**阶段 31** M2，从候选池移出；Jenkins / Cloudflare 经用户确认已解决，一并移除。
> 2026-12-08：路径前缀 i18n 的三处语言丢失已上收**阶段 33**（[范围登记](../design/governance/2026-12-08-phase33-registration.md)），从候选池移出。
> 2026-12-09：阶段 33 已收口（[收口记录](../design/governance/2026-12-09-phase33-closure.md)）；2FA 挑战、社交登录 / 绑定与注册默认回调的语言保持已交付，门禁与回归用例同批落地。
> 2026-12-14：文档前门与任务分层（#783，4/3）已上收**阶段 37**，从 §3.6 与视图移出（[范围登记](../design/governance/2026-12-14-phase37-registration.md)）；本轮新登记 css-what override 与 SF-09 两条候选并按登记日评分进入视图；质量与安全小额收口候选组合见 [§4.1](#41-候选组合状态未授权)。
> 2026-12-15：阶段 38「UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径」立项（[范围登记](../design/governance/2026-12-15-phase38-registration.md)）；昵称字符集提示与校验、2FA 备份码 / 恢复码命名上收阶段 38 M1 并从视图移出；「caomei-ui 新增语言对齐」拆分为阶段 38 的 3 语与新的「UI 语言面第二轮」候选；「文档国际化第 2 期」收窄并复评为「英文文档优化」。
> 2026-12-17：阶段 40「UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）」立项（[范围登记](../design/governance/2026-12-17-phase40-registration.md)）；UI 语言面第二轮从优先级视图移出（§3.2 留上收说明），旧质量与安全候选 5 项保留未授权组合；本轮登记后由定时任务触发开工。
> 2026-12-18：阶段 40 已收口（[收口记录](../design/governance/2026-12-18-phase40-closure.md)）；it-IT / nl-NL / pl-PL / th-TH 已交付并启用（17 码全部启用），UI 语言面第二轮从 §3.2 移除；旧质量与安全候选 5 项与英文文档长期边界保留为未授权后续。

> 2026-12-20：阶段 41「质量安全收口、浮层层级治理与 i18n 审校试点」已按用户 2026-12-19 裁定立项（[范围登记](../design/governance/2026-12-20-phase41-registration.md)）。旧质量与安全 5 项（#784 忽略修复、css-what 8.1.0 override、站点可服务范围机检、caomei-ui manualSorting、SF-09）、caomei-ui FormItem 遗留、1.8.0 浮层层级治理与 UI 语言母语审校 / seo-ready 试点从优先级视图移出；③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向保留候选；`braces`、`commitizen` glob 7、`tar` 豁免继续按阻塞 / 跟踪项保留。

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

- **2026-12-21 依赖安全告警复核**：21 条 tar high（`no-fix` 豁免至 2027-03-31，上游 `@mapbox/node-pre-gyp@2.0.3` 仍固定 tar ^7.4.0、tar 8 不兼容）与 medium tar #406 延后结论维持；glob #412 因 `commitizen@4.3.2` 固定的 glob 7.2.3 与 glob 14.0.6 CJS/API 不兼容、commitizen 6 major engines 高于项目声明而延后（open medium 非阻塞，保留可见性）；详见 [2026-12-21 依赖告警复核](../design/governance/2026-12-21-dependency-alert-review.md)。
- **2026-12-22 依赖安全告警修复**：`mysql2` 由 3.24.6 升级至 3.27.0（GHSA-f763-mv98-7rv9 / CVE-2026-139877，修复版本 3.25.0）；`parse5` 7.3.0 通过 `patches/parse5@7.3.0.patch` 回移上游 8.1.1 修复（GHSA-wp8c-jm64-5g84 / CVE-2026-133245；8.1.1 为纯 ESM，不兼容 cheerio CJS 链路），并补 mysql2 / parse5 回归测试；首次 push 后 GitHub 生成 Dependabot #425（parse5 open high），因 CJS 兼容阻塞无法升级 8.1.1，已按 `hard-fix` 登记豁免至 2027-03-31（tracking 本记录）；`pnpm audit` 仍按版本号报告 parse5 high，待上游提供 CJS 兼容 8.1.1+ 升级路径后升级并移除补丁与豁免；详见 [2026-12-22 依赖安全告警修复](../design/governance/2026-12-22-dependency-security-fix.md)。
- **2026-12-23 domutils 告警部分修复**：`htmlparser2@12>domutils: 4.1.2` 仅将 `sanitize-html → htmlparser2@12` 4.x 链由 4.0.2 升至 4.1.2（清除该路径 high GHSA-67qx-9g9r-35qr / GHSA-42h4-gpjh-8xhf 及 4 条 moderate）；`mjml` 渲染 CJS 链残留 `domutils@3.2.2`/`2.8.0` 仍命中 2 high+4 moderate，因 domutils 4.1.2 为纯 ESM 且 cheerio@1.2.0 不兼容 4，未全局 override；push 后生成的 Dependabot #431/#432 已按 `hard-fix` 登记豁免至 2027-03-31；同轮阻塞门禁的 dev `es-toolkit` #426（GHSA-mc5p-3gj7-h877）经 `es-toolkit: ^1.53.1` override 升至 1.54.0 修复；better-auth 1.7.29 已高于修复版本 1.7.16，无告警；详见 [2026-12-23 domutils 告警修复](../design/governance/2026-12-23-domutils-alert-fix.md)。
- **上游未修复依赖告警跟进**（重要 3 / 紧急 2 · 延后）：`braces`（GHSA-vfj7-8cjw-p6xm，需 ≥3.0.4，lock 仍为 3.0.3）暂无已发布补丁版本，仅存在于构建 / 开发工具链；待上游发版后升级并复查 `pnpm audit`（2026-12-02 复核仍为 3.0.3）。
- **迁入来源**：既有 backlog「上游未修复依赖告警跟进」与原 `todo.md`「低优先级 · 安全审计工具集成」（安全审计已由 `.github/workflows/security-auto-fix.yml` 每日巡检 + Dependabot 落地，不再作为候选）。
- 2026-12-02：管理端会话令牌按会话 ID 撤销、微博 `emailVerified`、`tar` 豁免复核、terser / fast-xml-parser / node-forge 告警与阶段外安全整改留痕已上收阶段 25（见 [§4.1](#41-候选组合状态未授权)），不再作为候选保留。
- 2026-12-04：阶段 27 的管理端会话列表收尾、`lib/auth.ts` 拆分、根路径语言别名与 SSO providers API 文档已随阶段 27 交付并移出候选池（见 [阶段 27 收口记录](../design/governance/2026-12-04-phase27-closure.md)）。
- **commitizen 4.x 依赖 glob 7.2.3 阻断 medium 告警**（重要 2 / 紧急 1 · 延后，2026-12-05 发现）：`glob` alert #412（≤14.0.5）的修复版本为 14.0.6，主依赖树已全部是 14.0.6，仅 `commitizen@4.3.2` 固定 `glob@7.2.3`（glob 8+ 改为 `globSync`，commitizen 4 的 `glob.sync` 调用不兼容）。可消除路径是升级 `commitizen`（2026-12-07 复核最新为 `6.0.0`，已不再依赖 glob；引擎要求 `^22.23.5 || ^24.22.3 || >=26.13.1`，高于项目当前 engines，属 major 迁移，且需重验 `pnpm commit` 与 `cz-conventional-changelog-cmyr` 适配）。按「依赖大版本先跟踪不立即迁移」处理；Dependabot 的 glob 安全更新任务会持续报 `security_update_not_possible`，属预期噪声。
- **SSO 凭据打码值回写**：2026-12-07 已上收**阶段 31** M2（D162：留空/打码值=保留，显式清除用独立动作），从候选池移出；记录见 [阶段 31 范围登记](../design/governance/2026-12-07-phase31-registration.md)。
- **medium `tar #406`**（`GHSA-p96f-8xj2-g85p`）：与 19 条 high 同因（仅构建期、上游未支持 tar 8），按 medium 不阻塞发布、不登记豁免；tracking = [tar 豁免复核](../design/governance/2026-12-07-tar-exemption-review.md)，随 tar 8 升级修复。
- **`css-what` medium #421–423 override**（重要 2 / 紧急 1 · 延后，2026-12-12 首次出现，2026-12-14 入池评分；2026-12-20 阶段 41 M1.1 曾上收 override 8.1.0，但因 css-what 8 为纯 ESM 导致 Vercel 生产 ERR_REQUIRE_ESM（2026-12-20 事故），已由 `8b7b1a46` 回滚，3 条 medium 告警按 [研判记录](../design/governance/2026-12-20-css-what-advisory-triage.md) 以 `tolerable_risk` dismiss（不阻塞发布），候选保留并附复核条件）：首个修复版本 8.1.0，但 `cheerio@1.2.0` 仍锁 `cheerio-select ^2.1.0` → `css-select@5` → `css-what@6`（运行期邮件渲染 `mjml → juice → cheerio`），无直接升级路径；`svgo → css-select@6 → css-what@7` 为构建期。两处消费者只解析项目自控选择器，用户数据只进文本节点，**无法由外部请求触发**；GitHub medium 不阻塞发布。曾尝试 `pnpm.overrides` 强制 8.1.0（隔离探针见 [阶段 37 登记 §3 DOC-18](../design/governance/2026-12-14-phase37-registration.md#3-现状取证2026-12-14)）但导致 Vercel 生产 `ERR_REQUIRE_ESM` 事故，已回滚且不再以 override 实施；当前按研判记录 `tolerable_risk` dismiss，待上游提供 CJS 兼容 / ESM 双入口修复或复核条件满足后再评估（2026-12-14 / 2026-12-20 本地安全研判与告警 #421–423）。
- **认证面审计移交**（2026-12-07 登记，2026-12-25 阶段 42 上收 SF-03 / SF-04 / SF-06 / SF-07 / SF-08 / SF-10 / SF-11 / SF-13，来源 [认证面安全审计](../design/governance/2026-12-07-auth-surface-security-audit.md)；2026-12-25 阶段 42 上收范围见各条标注）：
    - **SSO 属性直授管理员（SF-03）**：`department` / `jobTitle` 命中即映射 `admin`，属性由 IdP 租户控制；需改为白名单或人工确认。复核点：修改 `organizationProvisioning.getRole` 或接入新 IdP 时重评。**2026-12-25 已上收阶段 42 M1.1（只落默认策略选项与开关契约）；2026-12-28 用户确认方案 A 并实施完成（默认 disabled；allowlist 精确匹配 / legacy 迁移过渡），见 [实施记录](../design/governance/2026-12-28-sf03-sf06-sf10-implementation.md)**。
    - **`trustEmailVerified` 隐式前提（SF-04）**：仅在自助注册端点关闭时成立。复核点：任何放开 `/sso/register` 或 `disableImplicitSignUp` 的改动必须同步评审。**2026-12-25 已上收阶段 42 M1.2（启动期前提机检守卫）**。
    - **DB TLS 未提供 CA 默认不校验（SF-06）**：既有部署可能静默明文传输；需部署文档与启动检查强化。复核点：每次数据库 / 部署配置变更与 M3 巡检。**2026-12-25 已上收阶段 42 M2.1（只落默认策略选项与开关契约）；2026-12-28 用户确认方案 A 并实施完成（启用 SSL 默认校验，未提供 CA 仅启动 error 提示不阻断，显式 `DATABASE_SSL_REJECT_UNAUTHORIZED=false` opt-out 并记 warn）；2026-12-29 因生产自签数据库连接失败按用户指示回滚默认收紧（未显式设置时恢复为 `Boolean(DATABASE_SSL_CA)`，提供 CA 才校验、未提供 CA 兼容不校验；显式开关 / 共享 helper / 启动提示保留），见 [实施记录](../design/governance/2026-12-28-sf03-sf06-sf10-implementation.md) 与 [SF-06 契约 §7](../design/governance/2026-12-25-database-tls-default-policy.md#7-2026-12-29-回滚记录当前生效口径)**。
    - **SSO 凭据明文入库（SF-07）**：`clientSecret` / `oidcConfig` / SAML 私钥建议静态加密或接 KMS。复核点：接入需要额外密钥的 IdP 或做合规审计时重评。**2026-12-25 已纳入阶段 42 M4.1（只留评估结论，不实施）**。
    - **OAuth 客户端密钥无轮换（SF-08）**：`client_secret_expires_at: 0`，需补轮换端点与过期策略。复核点：新增客户端管理能力或安全公告涉及凭据轮换时。**2026-12-25 已纳入阶段 42 M4.1（只留评估结论，不实施）**。
    - **上传 key 随机段非密码学（SF-09）**（重要 2 / 紧急 1 · 延后，2026-12-14 补分；2026-12-20 已上收阶段 41 M1.4）：`server/api/file/upload.post.ts` 用 `Math.random().toString(36)` 生成随机段；无外部触发路径，随上传 / 存储改动改为 `crypto.randomUUID()` 并补测试。复核点：下一次上传 / 存储相关改动时顺带修复。
    - **指纹信息（SF-10）**：`/api` 返回版本号、`includeDisabled` 匿名可枚举未启用社交渠道。复核点：对外暴露面审计或安全巡检时重评。**2026-12-25 已上收阶段 42 M3.1（只读评估）；2026-12-28 用户确认按最小化建议实施（`/api` 默认隐藏版本；匿名 `includeDisabled` 默认忽略，仅非匿名有效登录会话可请求，并提供显式兼容开关），见 [实施记录](../design/governance/2026-12-28-sf03-sf06-sf10-implementation.md)**。
    - **CSP 覆盖不足（SF-11）**：仅 `frame-ancestors` / `base-uri`，script / style 待推进。复核点：引入构建期 nonce / hash 或新增内联脚本时。**2026-12-25 已上收阶段 42 M3.2（评估 + 低风险指令增量，不做全站 nonce）**。
    - **外部请求无显式超时（SF-13）**：邮件 / 短信 / 存储 SDK 依赖库默认值。复核点：出现请求挂起告警或供应商 SDK 升级时。**2026-12-25 已上收阶段 42 M2.2（显式超时）**。

### 3.2 质量与测试

> `caomei-ui 1.6.0` 升级与视觉基线重采已于**阶段 30** 完成（2026-12-06）；`caomei-ui 1.7.0` 升级与视觉回归已于 **2026-12-12** 完成，记录见 [1.6.0 升级记录](../design/governance/2026-12-06-caomei-ui-1.6.0-upgrade.md)、[阶段 30 收口记录](../design/governance/2026-12-06-phase30-closure.md) 与 [1.7.0 升级记录](../design/governance/2026-12-12-caomei-ui-1.7.0-upgrade.md)；`caomei-ui 1.8.0` 升级与视觉回归已于 **2026-12-19** 完成，记录见 [1.8.0 升级记录](../design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md)；`caomei-ui 1.9.0` 升级、UI-03 复测与视觉回归已于 **2026-12-21** 完成，记录见 [1.9.0 升级与复测](../design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md)。

- **站点可服务范围机检（2026-12-10 新登记，重要 2 / 紧急 1；2026-12-20 已上收阶段 41 M1.2）**：`docs:build` 只校验「页面型目标」，`.json` / `.ts` / `.png` 等资源扩展名不在校验范围，`docs:anchors` 又只校验「文件是否存在」，因此仓库内非站点文件（`.github/*.json`、`tests/**`）的相对链接会渲染成线上 404 而无人拦截（2026-12-10 已清 4 处）。阶段 34 已补页面映射目标 / 英文页覆盖守卫，但「相对链接目标必须落在站点可服务范围（`docs/`、根级页面或 `public/`）」与中文 nav / sidebar 泛化仍未做，保留为本条剩余范围。
- **Spug 短信通知能力**：Spug 渠道只支持模板变量，无法发送任意变更通知文本；手机改绑的旧通道通知在 Spug 下会记录 `sms-provider-does-not-support-notification`。如需覆盖自建 Spug 部署，需在模板平台新增通知模板或改用支持自由文本的渠道。

- **测试覆盖率长期达标**：核心逻辑 Lines 覆盖率长期目标 ≥ 60%，2026-11-05 基线（75.95%）已达到；2026-11-06 阶段 2 复测 Statements 78.26% / Lines 78.49%，后续关注 `pages`（34.92%）与 `plugins`（25.00%）等未覆盖区域，不再以全局数字作为阶段门槛。
    - 阶段 2 按范围设下限并全部达标：`server/api` ≥95%（95.94%）、`composables` ≥80%（84.35%）、`components/base` ≥75%（90.11%），全局不跌破 75.74%。
    - 详见 [测试规范](../standards/testing.md)。
- **caomei-ui `manualSorting` 透传**（重要 2 / 紧急 1 · 上游已在 1.7.0 提供；2026-12-20 已上收阶段 41 M1.3）：消费方已用 `controlledSortAccessor` 消除当前页二次排序。**阶段 28 M3.2 裁定（2026-12-04）**：维持现状——不 fork caomei-ui、不做页面内客户端绕过，排序结果以服务端为准，展示由 `cell` / `#cell-*` 承担；`sortable` 列必须有 `cell` 或同名插槽（守卫见 `tests/unit/pages/admin/admin-sort-contract.spec.ts`）。**2026-12-12 更新**：caomei-ui 1.7.0 已新增 `manualSorting`；后续评估服务端排序页显式传 `manual-sorting`、移除中性 accessor，并处理受控排序第三次点击的空排序（当前 handler 忽略空值，表头回到未排序而数据仍按旧排序）。
- **新语言母语审校与 seo-ready 升级**（阶段 41 M4.1 / M4.2 已于 2026-12-20 交付试点规范与只读预检；单语 M4.3 母语审校 / 放量按用户 2026-12-20 裁定延后并迁回候选，无阶段编号）：zh-TW / ja-JP / ko-KR / es-ES / fr-FR / de-DE / ru-RU / pt-BR / id-ID / vi-VN / tr-TR / it-IT / nl-NL / pl-PL / th-TH 为机器翻译 + 术语表校订的 `ui-ready`（`nativeReview=false`，不索引；阶段 34 D181 明确 `ui-ready` 允许机翻 + 术语表启用）。后续试点需用户提供：试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、sitemap / hreflang / `og:locale` 放量授权、回退确认人；先按 [2026-12-20 试点规范](../design/governance/2026-12-20-seo-ready-pilot.md) 与 `pnpm i18n:check-seo-ready-pilot --locale <code>` 预检，再逐语言升级 `seo-ready`。
- **TODO-to-Issue 忽略范围漏掉就绪度测试（2026-12-13 新登记，重要 1 / 紧急 1 · 延后；2026-12-20 已上收阶段 41 M1.1）**：阶段 36 新增的 `tests/i18n/locale-readiness.spec.ts` 含 4 处 `TODO` 字样（L12 头部注释「无 TODO / 无中文残留」、L64 测试名、L70 正则字面量、L71 断言消息），`alstr/todo-to-issue-action` 按其前缀忽略口径未覆盖该文件，收口推送后自动开出误报 issue [#784](https://github.com/CaoMeiYouRen/caomei-auth/issues/784)（2026-12-13T06:52Z，晚于 `52577ff2` 推送）。因注释不是唯一来源，修复按**文件整体忽略**：`.github/workflows/todo.yml` 的 `IGNORE` 增加 `tests/i18n/locale-readiness[.]spec[.]ts`，`tests/unit/scripts/todo-workflow.spec.ts` 的忽略断言补一条（与 issue #750 / #752 同口径，该测试同时锁「真实源码不被忽略」），并同步 `todo.yml` 注释里「两个 i18n 测试」的措辞；修复合入后关闭 #784。不阻塞交付，仅 CI 通知噪声。
- **stylelint 18 规则补位**：`stylelint-config-cmyr@1.1.0` 为兼容 SCSS 变量关闭了 `value-no-invalid`（实测现有样式 21 条误报），取值拼写错误暂时不再被拦截；待上游支持 SCSS 变量值后恢复。同配置的 `stylelint-config-recommended-scss@17.0.1` peer 仍为 `stylelint ^17`，需上游升 `^18` 才与 stylelint 18 正式对齐。
- **caomei-ui FormItem 必填 / label 语义**（2026-12-12 更新；2026-12-20 已上收阶段 41 M2.1）：1.7.0 已实现 label 点击聚焦内部控件，并把 `required` / `aria-required` 暴露到插槽；项目旧的全局 `plugins/form-label-focus.client.ts` + `utils/web/focus-form-label.ts` 成为冗余（双击同控件，当前无可见副作用）。后续清理时删除插件、工具与单测；必填仍由字段族显式绑定 `required` / `aria-required`，表单校验归 `useForm` + Zod。直接 `CaomeiFormItem` + `CaomeiSelect` 的字段（如 SSO 协议类型）尚未消费 `field.required` / `field['aria-required']`，需补可访问性接线。
- **CaomeiSelect 必填语义 DOM 覆盖（UI-03，2026-12-20 周审计发现 → 2026-12-21 已解决）**：caomei-ui 1.8.0 `Select` 未把 `required` 传给 Reka `SelectRoot`，导致 SSO 协议类型 / OAuth 认证方式 DOM 为 `aria-required="false"`。**2026-12-21 已随 caomei-ui 1.9.0 `required` 能力修复**：两个字段绑定 `:required` / `:name` / `:invalid`，真实浏览器复测通过（`aria-required=true`、隐藏原生 `<select required>`、validity 与空表单提交拦截）；记录见 [1.9.0 升级与复测](../design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md) §3；候选可关闭/移出。
- **浮动控件与模态层级**（2026-12-12 观察，未评估；2026-12-20 已上收阶段 41 M3）：按实际有效层级区分——`ThemeToggle` 1100；`LanguageSwitcher` 组件自身 1200，位于默认布局 `.layout-default__actions`（1100）容器内，实际有效 1100；Admin 布局语言切换器位于 `.admin-sidebar`（100），实际低于遮罩；`GithubCorner` 9999（仅 Demo 模式）；`FeedbackButton` 1000（与基础遮罩同层，低于确认框）。ConfirmDialog 1005 只保证高于 Dialog 层，不高于下拉 1050 / 提示 1060 / Toast 1100 / 图片预览 1100，也不高于高于 1005 的全局浮层（ThemeToggle 1100 / 默认布局语言切换器 1100 / GithubCorner 9999）；是否统一收敛需单独 UI 审计，避免影响全局可达性与既有截图。 **2026-12-19 更新**：caomei-ui 1.8.0 起 Dialog / ConfirmDialog 默认按打开顺序自动分层（第 2/3 层为 1100–1200 档，高于上述部分全局浮层）；本次升级暂不退役 `utils/web/dialog-layers.ts` 的手动层级（1003 / 1005），退役需与全局浮层一起收敛并同步层级单测与视觉用例，评估见 [1.8.0 升级记录](../design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md) §4.2。**2026-12-20 阶段 41 M3.1 已落定契约**：暂保留显式层级（1003 / 1005），不退役、不改全局浮层优先级；层级表、理由与未来退役条件见 [2026-12-20 浮层层级契约](../design/governance/2026-12-20-floating-layer-contract.md)。
- **captcha 启用态与提交中 / 成功 Toast 视觉**（重要 2 / 紧急 1 · 延后）：2FA 绑定 / 备份码 / 验证码错误已由阶段 27 `two-factor-dialogs.visual.spec.ts` 覆盖；剩余 captcha 启用态、提交中 / 成功 Toast 仍需可控 provider 或网络延迟，条件不满足时保持人工抽查，不造假 fixture。
- **迁入来源**：原 `todo.md`「低优先级 · 文档同步」与既有 backlog 质量类条目。

- **caomei-ui FormItem label 聚焦命中隐藏原生 select（UI-OBS-01，2026-12-26 周审计发现，重要 2 / 紧急 1 · 延后）**：caomei-ui 1.9.0 `CaomeiSelect` 补齐隐藏原生 `<select required>`（1×1、`aria-hidden="true"`、`tabindex="-1"`）后，`CaomeiFormItem` 的 `resolveControl()` 先命中该 `select` 而非可见 `button[role=combobox]`；鼠标点击 label 时焦点落到视觉隐藏且读屏不可见的控件（无可见焦点环），与 2026-12-20 基线（聚焦可见 button）不同。键盘 Tab / `focus()` 可见 combobox 仍可达，`aria-required` / 原生 required 与提交行为正常。修复方向：上游 `resolveControl()` 排除 `aria-hidden` / 优先可见控件，或项目侧确认后采用显式 `label-focus` 处理；复核点：caomei-ui 升级或 `FormItem` 修复后按 `artifacts/ui-audit/2026-12-26-uiobs01-probe.json` 取证复验。详见 [2026-12-26 UI 审计](../design/governance/2026-12-26-ui-audit.md)。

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

### 3.6 文档与信息架构

暂无剩余候选。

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

**2026-12-12 阶段 34 已收口**：文档站死链 / 渲染口径、按页语言映射、Request locale 上移、翻译基础设施与 es-ES（6 语）均已交付，记录见 [收口记录](../design/governance/2026-12-12-phase34-closure.md)。**2026-12-12 阶段 35 已收口**：文档站 i18n 路径统一 + fr-FR / de-DE 翻译交付，记录见 [收口记录](../design/governance/2026-12-12-phase35-closure.md)。**2026-12-13 阶段 36 已登记**：10 语收尾（ru-RU / pt-BR + 就绪度，4 大 / 9 小条目），范围见 [阶段 36 范围登记](../design/governance/2026-12-13-phase36-registration.md)。后续候选：「Admin 数据表卡片化 / 日志过滤」→「caomei-ui 多出的 7 语评估」。英文 README 与 deployment/usage 文档已随阶段 32 交付；阶段 33 的 Request 级 locale 上移义务已随阶段 34 M3.2 完成。

**2026-12-13 阶段 36 已收口**：ru-RU / pt-BR 各 18 模块 / 1810 键交付并以 `ui-ready` 启用，10 语全部启用；就绪度、溢出矩阵与全量门禁通过，记录见 [收口记录](../design/governance/2026-12-13-phase36-closure.md)。10 语翻译候选已从 backlog 移出；后续候选：母语审校 / `seo-ready`，以及下方质量与安全小额收口候选组合（原拟阶段 38，2026-12-15 起拆分调整）。

**2026-12-14 立项（阶段 37）**：用户确认「文档前门与任务分层」，上收 issue #783（原 4/3 排期）并按规划规范增列 M5 收口，登记 5 大 / 11 小条目；P0 / P1 仅动 README / `docs/**` / `.vitepress/config.ts`，P2 动 `scripts/` / `package.json` / CI，`docs:front-door` 先 warning-only。范围、决策 D197–D204 与证据见 [阶段 37 范围登记](../design/governance/2026-12-14-phase37-registration.md)。同批登记**质量与安全小额收口候选组合（未授权，原拟阶段 38）**：#784 忽略修复（1/1）、css-what 8.1.0 override（2/1）、昵称字符集提示与校验（2/2）、2FA 备份码 / 恢复码命名（2/1）、站点可服务范围机检（2/1）、caomei-ui `manualSorting` 采纳（2/1）、SF-09 上传 key 随机段（2/1）；估算 5–6 大 / 11–12 小条目（7 条候选各计 1–3 小条目，立项时按规范复核），启动须另行授权。2026-12-15：昵称字符集与 2FA 命名已并入阶段 38 M1，其余 5 条保留候选。

**2026-12-14 阶段 37 已收口**：README 中英裁剪、首页四入口、getting-started 接入最短路径、导航 5 项 +「项目」下拉、6 长页页首与 `docs:front-door` 门禁已交付，记录见 [收口记录](../design/governance/2026-12-14-phase37-closure.md)。CI 在 `dc5048d3` 全绿（Docker 阿里云 manifest 两次超时后重跑通过）；未覆盖边界：`docs:front-door` 仍 warning-only（切 `--strict` 前需关闭顶层导航计数、解析复用、复合标题 / 列表标记 / GitHub 直链三组问题）、en-US 首页与 5 个英文页待同步。

**2026-12-15 立项（阶段 38）**：用户确认「UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径」并选择方案 A（3 语 + 语言面基座 + 昵称 / 2FA 命名预修，5 大 / 15 小条目；昵称策略为允许拉丁重音字母），本次只登记、待确认开工（[范围登记](../design/governance/2026-12-15-phase38-registration.md)）。原「质量与安全小额收口」候选组合中，昵称字符集与 2FA 命名并入阶段 38 M1；其余 5 条（#784 忽略修复、css-what 8.1.0 override、站点可服务范围机检、caomei-ui `manualSorting` 采纳、SF-09 上传 key 随机段）保留为未授权候选组合，不再占用阶段编号。后续未授权优先方向：① UI 语言第二批 4 语（it-IT / th-TH / pl-PL / nl-NL）；② 英文文档优化（6 条待同步 + `login-config` 15 篇 + `api` 6 篇）；均待另行立项，不预留阶段编号。阶段 38 计划把 7 个新语言码全部登记为停用占位（M1.1），因此第二批只需翻译与启用。

**2026-12-15 阶段 38 已收口**：id-ID / vi-VN / tr-TR 18 模块 / 1810 键分别按 core / business / admin 交付并以 `ui-ready` 启用，语言面扩到 17 码（13 语启用、4 语停用占位）；昵称允许拉丁重音字母、2FA 备份码 / 恢复码命名统一；13 语就绪度、溢出矩阵与全量门禁通过，记录见 [收口记录](../design/governance/2026-12-15-phase38-closure.md)。后续未授权方向：① UI 语言第二批 4 语（it-IT / th-TH / pl-PL / nl-NL）；② 英文文档优化（6 条待同步 + `login-config` 15 篇 + `api` 6 篇）。

**2026-12-16 立项（阶段 39）**：用户确认「英文文档优化（文档国际化第 2 期）」并备注「A+B」；二次确认拆为两个连续阶段——本次只登记阶段 39 英文文档优化（6 条英文待同步 + `login-config` 15 篇 + `api` 6 篇，6 大 / 15 小条目），UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH）列为阶段 39 收口后优先方向，不提前占号（[范围登记](../design/governance/2026-12-16-phase39-registration.md)）。开工时机等待下一个定时任务触发；旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）保留未授权组合。

**2026-12-17 阶段 39 已收口**：英文待同步 6 条清零、`login-config` 15 篇与 `api` 6 篇共 21 个英文页交付、en-US 导航 / 侧栏 37 页接入、台账与页面映射各 21 行及文档规范同步；全量门禁与 CI 在 `6df5d53b` 全绿，记录见 [收口记录](../design/governance/2026-12-17-phase39-closure.md)。后续未授权方向：① UI 语言面第二轮 4 语为下一阶段优先候选（待用户授权立项）；② 英文文档长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap 可选）；③ 旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）保留未授权组合。

**2026-12-17 立项（阶段 40）**：用户选择「UI 语言面第二轮 4 语（推荐）」与「登记后由定时任务触发开工」；登记阶段 40「UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）」（5 大 / 15 小条目，[范围登记](../design/governance/2026-12-17-phase40-registration.md)），UI 语言面第二轮从候选池上收；旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）与英文文档长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap）保留为未授权后续。

**2026-12-18 阶段 40 已收口**：it-IT / nl-NL / pl-PL / th-TH 四语各 18 模块 / 1810 键（共 7240 键）按 core / business / admin 三批交付并以 `ui-ready` 启用，17 码全部启用、无停用占位；17 语就绪度、4 新语 390 / 1440 溢出与 noindex 断言（108 例）、全量门禁与 CI 通过，记录见 [收口记录](../design/governance/2026-12-18-phase40-closure.md)。

**2026-12-19 下一阶段候选规划草案（未授权）**：候选方向、排序与推荐见 [下一阶段候选规划草案](./drafts/2026-12-19-next-phase-candidates.md)；仅用于审查与取舍，不构成启动授权，未写入 `todo.md`、未分配阶段编号。

**2026-12-20 立项（阶段 41）**：用户 2026-12-19 裁定组合 ①+②+④，按 [阶段 41 范围登记](../design/governance/2026-12-20-phase41-registration.md) 登记 5 大 / 12 小条目；上收旧质量与安全 5 项、caomei-ui FormItem 遗留、1.8.0 浮层层级治理与 UI 语言母语审校 / seo-ready 试点。③ Admin 数据表移动端卡片化与 ⑤ 开发者生态 / 企业级长期方向保留候选，未授权不启动。后续未授权方向：母语审校 / `seo-ready` 后续批次（阶段 41 先做 1 语试点规范与预检）、英文文档长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap）、③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向；`braces` / `commitizen` glob 7 / `tar` 豁免继续跟踪。

**2026-12-20 生产事故与回滚**：阶段 41 M1.1 的 `css-what` 8.1.0 override 在 Vercel Production 触发 `ERR_REQUIRE_ESM`（cheerio-select CJS require），`auth.cmyr.dev` 全部路由 500；已回滚 override / lockfile 并推送 `8b7b1a46`，生产恢复（`/login` 200、`/api/auth/ok` 200），记录见 [事故记录](../design/governance/2026-12-20-css-what-esm-production-incident.md)；`css-what` #421–423 medium 告警已按 [研判记录](../design/governance/2026-12-20-css-what-advisory-triage.md) 以 `tolerable_risk` dismiss，候选重新评估条件见 §3.1。

**2026-12-20 阶段 41 已收口**：旧质量与安全 5 项、caomei-ui FormItem 遗留、1.8.0 浮层层级契约与守卫、`seo-ready` 单语试点规范与只读预检共 10/12 小条目交付；M4.3 母语审校 / 放量按用户 2026-12-20 裁定延后并迁回本候选（需试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、SEO 放量授权与回退确认人）；2026-12-20 安全 / UI 周审计 Pass 并回填 #786 与 `audit-status.md`，历史 review suggest 全部修复；记录见 [收口记录](../design/governance/2026-12-20-phase41-closure.md)。2026-12-20 用户指示关闭已确认完成的 open issue：#786（周审计 Pass）与 #783（阶段 37 已交付）已关闭并留说明，#114 讨论帖保留 open；[#787](https://github.com/CaoMeiYouRen/caomei-auth/issues/787)（TODO-to-Issue 对 `check-seo-ready-pilot.spec.ts` 注释的误报）已于 2026-12-21 修复并关闭（`9594c9d8` 忽略该测试，Run TODO 工作流成功）。后续未授权方向：③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向、M4.3 母语审校 / `seo-ready` 放量、英文文档长期边界，以及 `braces` / `commitizen` glob 7 / `tar` 豁免跟踪。

**2026-12-21 下一阶段候选规划草案（未授权）**：候选方向、评分、范围 / 验收 / 工作量 / 风险与推荐组合见 [下一阶段候选规划草案](./drafts/2026-12-21-next-phase-candidates.md)；仅用于审查与取舍，不构成启动授权，未写入 `todo.md`、未分配阶段编号。

**2026-12-25 立项（阶段 42）**：用户 2026-12-25 裁定候选 ①「安全加固与运维韧性」立项（登记时双轴评分留痕：重要 3 / 紧急 2），登记**阶段 42**（4 大 / 8 小，[范围登记](../design/governance/2026-12-25-phase42-registration.md)）；上收 SF-03 / SF-04 / SF-06 / SF-13 / SF-10 / SF-11 与 SF-07 / SF-08 评估（§3.1 各条已标注），从待选方向移出；② 工程质量与 CI 可靠性、③ Admin / 移动端体验收口、④ i18n 单语 `seo-ready` 试点保留未授权候选，未纳入；SF-03 / SF-06 默认行为变更待用户书面裁定。本阶段只本地提交、不 push、不发布。

**2026-12-26 阶段 42 交付点（待阶段收口）**：M1–M4 小条目实现 / 评估与门禁证据已本地交付（质量门证据见 [2026-12-26 阶段 42 门禁证据](../design/governance/2026-12-26-phase42-gates.md)，条目复核轮次见该文档 §3）；SF-03 / SF-06 默认策略、SF-10 最小化、SF-07 / SF-08 实施仍待用户裁定后另立条目；② 工程质量与 CI 可靠性、③ Admin / 移动端体验收口、④ i18n 单语 `seo-ready` 试点仍为未授权候选；未 push、未发布。

**2026-12-28 用户裁定实施（SF-03 / SF-06 / SF-10）**：用户确认 SF-03、SF-06 默认安全行为并按 M3.1 建议执行 SF-10 最小化；三项已在本地实施并独立 Review Gate Pass（见 [实施记录](../design/governance/2026-12-28-sf03-sf06-sf10-implementation.md)），相应 §3.1 条目标注完成；SF-07 / SF-08 实施与全站 CSP nonce 仍待另行裁定，② 工程质量与 CI、③ Admin / 移动端、④ i18n 单语 `seo-ready` 试点暂缓不启动；未 push、未发布。

**2026-12-29 回滚 SF-06 默认收紧**：2026-12-28 push `c5601f6d` 后生产自签数据库连接报 `self-signed certificate in certificate chain` 不可用，用户指示回滚默认行为：`DATABASE_SSL_REJECT_UNAUTHORIZED` 未设置时恢复为 `Boolean(DATABASE_SSL_CA)`（提供 CA 才校验，未提供 CA 兼容不校验）；显式 `true` / `false`（仅精确 `'false'` 关闭）、共享 TLS helper 与启动非阻断提示保留；测试 / 部署文档 / `.env.example` / 安全规范同步更新并推送触发重新部署。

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
