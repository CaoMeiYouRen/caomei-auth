# 产品 backlog（待办池）

> **状态**：进行中阶段：阶段 23「依赖与 CI 供应链治理」（2026-12-01 登记，见 [阶段 23 范围登记](../design/governance/2026-12-01-phase23-registration.md)）。阶段 22 已于 2026-11-30 收口（见 [阶段 22 收口记录](../design/governance/2026-11-30-phase22-closure.md)）。本表只保留**尚未进入阶段**的候选与未完成项汇总。
> 准入、流转与归档规则见 [规划规范](../standards/planning.md)；阶段方向见 [roadmap.md](./roadmap.md)。

---

## 0. 优先级评分视图（当前期）

> 口径见 [规划规范 §9](../standards/planning.md#9-backlog-优先级双轴)（issue #747）。只列已评分候选；未列入者为「未评估」，不得作为高优先依据，触碰时补分。分数为 2026-11-30 判断（阶段 22 立项前复评；2026-12-01 阶段 23 立项时复核，无候选升到首排），季度或状态变化时复评。

| 候选 | 重要 | 紧急 | 建议 | 可复算依据 |
| :--- | :-: | :-: | :--- | :--- |
| [上游未修复依赖 `braces`](#31-安全与合规) | 3 | 2 | 延后 | 仅构建链、上游无补丁；最新仍为 3.0.3（2026-11-30 复核） |
| [i18n 10 语内容扩展](#32-质量与测试) | 2 | 1 | 延后 | 5 语已启用，其余 `enabled=false`；需翻译与母语审校产能 |
| [Admin 数据表移动端卡片化](#34-ui-与主题) | 2 | 2 | 延后 | 阶段 15 只做基础可用（D49）；需行 / 列映射设计 |
| [caomei-ui DataTable 分页 / 排序能力](#32-质量与测试) | 2 | 2 | 延后 | 上游能力缺口，页面内不做临时绕过 |
| [caomei-ui FormItem 必填语义 / label 聚焦](#32-质量与测试) | 2 | 2 | 延后 | 库级 a11y 缺口，需上游或统一评估 |
| [OAuth web 客户端 http 回环](#35-移动端与认证可用性) | 2 | 1 | 延后 | 仅本地联调，native + PKCE 可用；需维护者安全取舍 |
| [`lib/auth.ts` 能力拆分](#32-质量与测试) | 2 | 1 | 延后 | 589 行，尚可维护；拆分为 session / password / mfa 三段 |
| [注册规则多实例缓存](#33-基础设施) | 2 | 1 | 延后 | 仅多实例部署受 30s TTL 影响 |
| [Playwright / Chromium 升级与基线重采](#32-质量与测试) | 2 | 1 | 延后 | 需同步 409 条基线并逐项归因（2026-12-01 登记） |
| [阶段外安全整改留痕](#31-安全与合规) | 2 | 1 | 延后 | 8 个整改提交无阶段登记或收口记录（2026-12-01 登记） |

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

- **管理端会话令牌改按会话 ID 撤销**（重要 2 / 紧急 1 · 延后）：管理端日志与用户会话弹窗目前会向前端下发 `sessionToken`（better-auth `listUserSessions` / `revokeUserSession` 契约）。计划改为服务端按会话 ID 查询令牌并撤销，前端不再接触 bearer 凭据；需同步日志页与用户会话弹窗。
- **微博 `emailVerified` 语义核验**（重要 2 / 紧急 1 · 延后）：`lib/auth/generic-oauth.ts` 目前以 `!!userInfo.email` 作为 `emailVerified`。需确认微博 `users/show` 返回邮箱是否必然经过微博验证；若否，应改为 false 或显式绑定流程，避免同邮箱隐式关联。
- **上游未修复依赖告警跟进**（重要 3 / 紧急 2 · 延后）：`braces`（GHSA-vfj7-8cjw-p6xm，需 ≥3.0.4，lock 仍为 3.0.3）暂无已发布补丁版本，仅存在于构建 / 开发工具链；待上游发版后升级并复查 `pnpm audit`。`node-forge` 已升至 1.4.3（满足 GHSA-86w9-cpqp-85rv 的 ≥1.4.1），从本条移除。
- **阶段外安全整改留痕**（重要 2 / 紧急 1 · 延后）：2026-11-30–12-01 的 8 个安全整改提交（`8addaad`–`0d0a6ba`）只更新了 `docs/standards/security.md` 与部署文档，没有阶段登记或收口记录，审计结论与未覆盖边界无法追溯。处理方向：补一份安全整改记录（取证、决策、验证门禁、遗留项），放在 `docs/design/governance/`，不改写历史提交。
- **迁入来源**：既有 backlog「上游未修复依赖告警跟进」与原 `todo.md`「低优先级 · 安全审计工具集成」（安全审计已由 `.github/workflows/security-auto-fix.yml` 每日巡检 + Dependabot 落地，不再作为候选）。

### 3.2 质量与测试

- **改绑确认页视觉基线**：`/channel-change/[id]` 新增页面只做了浏览器功能验证，尚无桌面 / 移动 / 暗色自基线；待评估与认证页矩阵（390 / 768 / 1024）一并补采。
- **Spug 短信通知能力**：Spug 渠道只支持模板变量，无法发送任意变更通知文本；手机改绑的旧通道通知在 Spug 下会记录 `sms-provider-does-not-support-notification`。如需覆盖自建 Spug 部署，需在模板平台新增通知模板或改用支持自由文本的渠道。

- **测试覆盖率长期达标**：核心逻辑 Lines 覆盖率长期目标 ≥ 60%，2026-11-05 基线（75.95%）已达到；2026-11-06 阶段 2 复测 Statements 78.26% / Lines 78.49%，后续关注 `pages`（34.92%）与 `plugins`（25.00%）等未覆盖区域，不再以全局数字作为阶段门槛。
    - 阶段 2 按范围设下限并全部达标：`server/api` ≥95%（95.94%）、`composables` ≥80%（84.35%）、`components/base` ≥75%（90.11%），全局不跌破 75.74%。
    - 详见 [测试规范](../standards/testing.md)。
- **caomei-ui DataTable 分页 / 排序能力补齐**：1.2.0 的 `CaomeiDataTable` 未透出 `CaomeiPaginator` 的 `showEdges`（迁移后首 / 末页按钮消失），且 `lazy` 只映射 `manualPagination`、未关闭客户端排序（未透出 `manualSorting`，当前页数据会被二次排序）。影响 `/admin/users`（M2）、`/admin/oauth/applications`（M4）与 `/admin/sso/providers`（M6）；`CaomeiDataTable` 的受控排序也不支持清除（空排序事件被忽略）。处理方向：向上游提能力需求，或明确接受并写入口径；不在页面内做临时绕过。
- **国际化 10 语内容扩展**（重要 2 / 紧急 1 · 延后）：阶段 8 只启用 5 语（zh-CN / en-US / zh-TW / ja-JP / ko-KR），es-ES / fr-FR / de-DE / ru-RU / pt-BR 仅登记在 Registry 且 `enabled=false`；阶段 20 ② 已补齐 5 语的占位骨架（18 模块 / 键与默认语言同构 / 值带 `TODO:` 前缀），剩余为翻译、母语审校与逐语言启用，后续按 5 语批次复用同一翻译 / 校验流程。
- **新语言母语审校与 seo-ready 升级**：zh-TW / ja-JP / ko-KR 本阶段为机器翻译 draft + `ui-ready`（不索引）；母语审校、术语确认与核心页视觉抽检后逐语言升级 `seo-ready` 并进入 sitemap / hreflang。
- **根路径浏览器语言重定向不识别 `zh-Hant` / `zh-HK`**：`Accept-Language: zh-Hant` / `zh-HK` 首次访问根路径时由 `@nuxtjs/i18n` 自身匹配，落到 zh-CN，与 `matchDetectedLocale` 的别名口径不一致（邮件与服务端协商已落到 zh-TW）。处理方向：接受并写入口径，或补 `zh-HK` / `zh-MO` 别名并评估自定义探测回调。
- **Admin OAuth 对话框单元测试**（2026-11-30 阶段 22 M3 登记）：`components/admin/oauth/create-application-dialog.vue` 语句覆盖 1/91（1.1%）、`api-docs-dialog.vue` 12/57、`application-secret-dialog.vue` 8/31，三者仅被 `pages/admin/oauth/applications.vue` 静态 import 而以低覆盖进入分母，把全局摊薄 1.29 个点。处理方向：按对话框补组件测试（打开 / 校验 / 提交 / 关闭），并评估能否把 `coverage-baseline.json` 的百分比回升；不通过 `vi.mock` 切断 import 的方式回避。
- **Nuxt 4.7 剩余 3 个 spec 的 stub 断言迁移**（2026-12-01 阶段 23 M3.2 登记）：`#build/fetch` 对齐后单测失败文件由 13 降到 3，剩余 `components/app-footer.spec.ts`、`pages/login.spec.ts`、`components/admin/logs/login-events-panel.spec.ts` 均为 4.7 下「全局 `NuxtLink` stub 不再命中全部调用点」，`findAllComponents` 只匹配到部分实例、`.link-stub` 未渲染（DOM 文案与 href 本身正确）。处理方向：改用 DOM 断言（`findAll('a')` + 文案 / href），语义不减弱；不通过放宽断言或删除用例过门禁。PR #754 已转 draft 跟踪，证据见 [M3 记录](../design/governance/2026-12-01-phase23-m3-nuxt47-rootcause.md)。**取消 draft 的条件**：3 个 spec 改用 DOM 断言后，PR 分支上 `pnpm test` / `typecheck` / `build` 全绿且 `Test` + `Visual Regression` 双绿。
- **Mergify 必备 check 名与 workflow job 名的机检**（2026-12-01 阶段 23 M2 登记）：`.github/mergify.yml` 的 `check-success=Visual Regression` 依赖 `test.yml` 的 job 名；job 改名或禁用会让自动合并**静默停摆**（fail-closed 但无告警）。处理方向：新增质量脚本断言「mergify 引用的 check 名必须在 workflow 里作为 job 名存在」，接入 `Test` 任务；同批可覆盖「工具链排除条件仍能匹配真实 Dependabot 提交格式」的回归断言。
- **覆盖率统计排除 JSON 模块**（2026-12-01 阶段 23 M4.1 登记）：Vite 8.4 换用 Rolldown/oxc 的 JSON 处理路径后，i18n 语言包不再产生语句计数，全局 statements / lines 同时少 155 条（原本 100% 覆盖），导致百分比在工具链升级时自然回落 0.34 / 0.35 点——非真实缺口，但每次工具链升级都会与基线冲突。处理方向：`vitest.config.ts` 的覆盖率配置排除 `**/*.json`，随后按排除后的数值重算 `coverage-baseline.json`（覆盖绝对数不得减少，不得跌破 `GLOBAL_HARD_FLOOR`）；归因证据见 [M4.1 记录](../design/governance/2026-12-01-phase23-m4-vite-attribution.md)。
- **Playwright / Chromium 升级与视觉基线重采**（重要 2 / 紧急 1 · 延后）（2026-12-01 阶段 23 M1 登记）：`@playwright/test` 1.65.1 绑定 chromium 1255（159.0.8154.6），当前基线在 1.65.0 / chromium 1254（158.0.8127.18）下采集；升级需要同步 409 条基线并逐项归因，否则会把真实回归写成基线。处理方向：单独开窗口在容器内升级镜像 + 全量重采，配合阶段 22 的预算分级与允许清单确认漂移面，再决定是否升级。
- **stylelint 18 规则补位**：`stylelint-config-cmyr@1.1.0` 为兼容 SCSS 变量关闭了 `value-no-invalid`（实测现有样式 21 条误报），取值拼写错误暂时不再被拦截；待上游支持 SCSS 变量值后恢复。同配置的 `stylelint-config-recommended-scss@17.0.1` peer 仍为 `stylelint ^17`，需上游升 `^18` 才与 stylelint 18 正式对齐。
- **Admin 对话框视觉矩阵未覆盖内部滚动区**：视觉层只截整页首屏，SSO 创建对话框（900px 宽、内部滚动）的 OIDC / SAML / 属性映射配置段落在首屏之外，M7 迁移后自基线无像素变化，只能靠定向 Playwright 验收。处理方向：在矩阵中为长表单补充「滚动到指定分段后再截图」的交互态，或明确接受并写入口径。
- **caomei-ui FormItem 的必填语义与 label 可点击聚焦**：`CaomeiFormItem` 的 `required` 只渲染 `aria-hidden` 的 `*`，不向控件注入 `required` / `aria-required`；label 是 `<span aria-labelledby>`，点击标签不再聚焦输入框。M2 / M5 / M7 均沿用该约定，属于库级能力缺口。处理方向：向上游提能力需求（或由 FormItem 透传 `required` 语义），在上游补齐后统一评估。
- **2FA / captcha 视觉覆盖**：阶段 22 M4.2 已交付「复制提示 Toast」基线（`tests/visual/baseline/interaction-states-1024.visual.spec.ts`）与登录校验错误态；剩余 2FA 弹窗、验证码启用态、提交中 / 提交成功 Toast 仍需以下条件同时满足才能自动覆盖：① 视觉夹具预置一个已启用 2FA（TOTP）的账号；② captcha 使用可在测试环境跳过的 provider（或视觉环境关闭 captcha 并接受「启用态」与生产不一致）；③ 提交中态需要可控的网络延迟或请求拦截。条件不满足时保持人工抽查，不造假 fixture。
- **API 参考文档同步**：M2-3 已覆盖 Zod 相关 API 文档；本条目只保留 `/api/admin/sso/providers` 系列补录（i18n 相关文档已在阶段 5 M19 同步）。
- **`lib/auth.ts` 能力拆分**：注册准入校验已抽到 `server/utils/registration-guard.ts`（2026-11-21，CI 文件规模门禁修复），`lib/auth.ts` 由 609 降至 589 行并移出文件规模基线；基线条目原有的拆分计划（session / password / mfa 能力拆到 `lib/auth/` 子模块）随之失去记录位置，在此保留线索。处理方向：按 session / password / mfa 三段拆分，拆分后 `lib/auth.ts` 只保留实例装配。
- **`AGENTS.md` §7.3 / §7.3.4 与 Git 规范对齐**（2026-11-30 阶段 21 M3.3 未授权保留）：`AGENTS.md` 的提交规范缺少 §3.2 破坏性提交确认 / 回填口径，§7.3.4 的提交粒度也没有指向 `docs/standards/git.md`。修改 `AGENTS.md` 需用户单独授权；授权后把两条改为「口径见 Git 规范 §3.1 / §3.2」的一行引用，并删除重复定义。现状差异已由 `git.md` §3.1 / §3.2 单点承担，不影响机检。
- **迁入来源**：原 `todo.md`「低优先级 · 文档同步」与既有 backlog 质量类条目。

### 3.3 基础设施

- **注册规则多实例缓存**：规则缓存为进程内 30 秒 TTL，多实例部署时最坏 30 秒内仍按旧规则；如需强一致，引入 Redis 共享缓存并在管理端变更时发布失效。

- **Dependency Cruiser 依赖图**：配置 `depcruise` 验证 `utils/shared` / `server/utils` / `utils/web` 分层约束。
- **SonarQube / Codecov 集成**：接入外部质量平台，持续追踪覆盖率与代码异味趋势。
- **Nx / Turborepo 调研**：评估分模块构建的可行性，提升超大项目构建速度。

### 3.4 UI 与主题

- **Admin 数据表移动端卡片化**（重要 2 / 紧急 1 · 延后）（2026-11-26 阶段 15 D49 延后）：当前移动端只保证侧栏收起、输入字号 ≥16px 与表格横向滚动；卡片化需要新的行 / 列映射、选择态与视觉矩阵，待评估后另立条目。
- **Demo 模式语言切换偏移验证**：`data-preset` / GitHub 角标与右上角语言切换共存时的偏移仅在 `NUXT_PUBLIC_DEMO_MODE=true` 下可见，需在 Demo 构建中补一次视觉确认。

### 3.5 移动端与认证可用性

> 2026-11-25 移动端审计（390×844 / 360×640，5 语言 × 19 页）登记；完整证据、复测现状与排期建议见 [移动端认证审计](../design/governance/2026-11-25-mobile-auth-audit.md)。769–1024 平板断点、1024 横向基线、SSO 暗色与 Admin 移动端导航可访问性已于 2026-11-28 由阶段 16 交付（见 [阶段 16 收口记录](../design/governance/2026-11-27-phase16-closure.md)）；下列条目为剩余候选。
- **OAuth web 客户端 http 回环回调的部署开关**（重要 2 / 紧急 1 · 延后）：better-auth 1.7.20 不允许 web 类型客户端使用 http 回环回调，本地联调直接 `invalid_request`；native + PKCE 与生产 https 不受影响，本地联调替代路径见 [本地 HTTPS 联调](../deployment/local-https.md)。处理方向：是否在开发环境启用 `allowInsecureRedirectUri` 属部署安全取舍（D77），需维护者评估后再决定。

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

**2026-11-30 收口（阶段 22）**：better-auth 1.7.29 三包升级、视觉漂移可感知、Admin 页面深度覆盖、视觉矩阵补位四条候选已随阶段 22 交付并移出候选池（见 [阶段 22 收口记录](../design/governance/2026-11-30-phase22-closure.md)）。当前剩余候选：`braces`（等上游 3.0.4）、i18n 10 语（需翻译 / 审校产能）、Admin 数据表卡片化（设计取舍）、OAuth web 回环（维护者安全取舍）、DataTable / FormItem 上游能力缺口、`lib/auth.ts` 拆分、多实例缓存、Admin OAuth 对话框单元测试、2FA / captcha 视觉覆盖条件。

**2026-12-01 立项（阶段 23）**：master 视觉门禁因 Dependabot 自动合并 `@playwright/test` 1.65.1 而整体失效（镜像停在 chromium 1254），把「依赖与 CI 供应链治理」的紧急度拉到 4。用户选择方案 A 并说明「A+B+C 全做，分期推进」，据此登记**阶段 23**（依赖与 CI 供应链治理），上收两条候选：GitHub Actions 供应链钉定（§3.3）、锁文件 specifier / peer 元数据对齐（§3.2），并新增 §3.2「Playwright / Chromium 升级与基线重采」与 §3.1「阶段外安全整改留痕」两条延后候选。

后续阶段顺序（未授权，只记录顺序与边界）：

1. 阶段 23：依赖与 CI 供应链治理（进行中）。
2. 阶段 24：测试与视觉覆盖补位——Admin OAuth 三对话框组件测试、长表单内部滚动区视觉、改绑确认页基线、2FA / captcha 视觉条件、覆盖率摊薄回收。
3. 阶段 25：安全凭据与会话收敛——会话令牌按会话 ID 撤销、微博 `emailVerified` 语义核验、OAuth web http 回环部署开关、注册规则多实例缓存。

阶段 24 / 25 进入前需重新评估双轴分数与当时证据（Backlog 优先、不自动升级，见 [规划规范](../standards/planning.md) §3）。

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
