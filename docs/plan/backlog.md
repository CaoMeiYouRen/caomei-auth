# 产品 backlog（待办池）

> **状态**：无进行中阶段。阶段 29「UI 设计审计修复」已于 2026-12-05 收口（[归档](../plan/archive/todo-archive-phases-29.md)、[收口记录](../design/governance/2026-12-05-phase29-closure.md)）。阶段 28「认证安全与质量收尾」已于 2026-12-04 收口并推送（[归档](../plan/archive/todo-archive-phases-28.md)、[收口记录](../design/governance/2026-12-04-phase28-closure.md)）。
> 准入、流转与归档规则见 [规划规范](../standards/planning.md)；阶段方向见 [roadmap.md](./roadmap.md)。

---

## 0. 优先级评分视图（当前期）

> 口径见 [规划规范 §9](../standards/planning.md#9-backlog-优先级双轴)（issue #747）。只列已评分候选；未列入者为「未评估」，不得作为高优先依据，触碰时补分。分数为 2026-11-30 判断（阶段 22 立项前复评；2026-12-01 阶段 23 / 12-02 阶段 25 立项时复核；2026-12-05 新登记候选按登记日评分），季度或状态变化时复评。

| 候选 | 重要 | 紧急 | 建议 | 可复算依据 |
| :--- | :-: | :-: | :--- | :--- |
| [上游未修复依赖 `braces`](#31-安全与合规) | 3 | 2 | 延后 | 仅构建链、上游无补丁；最新仍为 3.0.3（2026-12-02 复核） |
| [commitizen glob 7 阻断 medium 告警](#31-安全与合规) | 2 | 1 | 延后 | 仅 dev 工具链；修复需 commitizen 5 major（Node 版本与 `pnpm commit` 适配需重验） |
| [caomei-ui 1.6.0 升级与基线重采](#32-质量与测试) | 2 | 1 | 延后 | 无功能缺口；唯一硬改造为 Chart kernel 注入，主要成本是视觉基线重采（2026-12-05 评估） |
| [i18n 10 语内容扩展](#32-质量与测试) | 2 | 1 | 延后 | 5 语已启用，其余 5 语各 18 模块 / 1777 个 `TODO:` 键；需翻译产能 |
| [Admin 数据表移动端卡片化](#34-ui-与主题) | 2 | 2 | 延后 | 阶段 15 只做基础可用（D49）；需行 / 列映射设计 |
| [caomei-ui FormItem 必填 / label 语义](#32-质量与测试) | 2 | 1 | 文档已收口，上游候选待裁定 | 必填仅视觉标记、label 走 `aria-labelledby` 属上游有意取舍；消费方按字段绑定 `required` / `aria-required` |
| [SSO 凭据打码值回写会覆盖真实密钥](#31-安全与合规) | 3 | 3 | 修复优先 | 管理员编辑并保存即触发，SSO 登录随即失败；修复面小（PUT 跳过打码值） |
| [日志页 userId 过滤的可见性与统计口径](#34-ui-与主题) | 2 | 1 | 延后 | 仅误导解读、不阻断使用；需过滤 chip 与统计口径说明 |
| [文档国际化（英文优先）](#27-开发者生态长期方向) | 3 | 2 | 延后 | README 与 VitePress 均为单语（`lang: 'zh-CN'`）；首期只覆盖 README、部署与使用文档，翻译与长期同步需要持续投入 |
| [阶段 29 审计 7 条 suggest](#34-ui-与主题) | 2 | 1 | 延后 | 标点、嵌套边框、按钮行高、视觉矩阵扩展、tabular-nums、overscroll、字体栈；均为精致度 / 一致性项，不阻断使用 |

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
- **文档国际化（英文优先）**（重要 3 / 紧急 2 · 延后，2026-12-04 用户提出）：当前 `README.md` 与 VitePress 文档站均为中文（`lang: 'zh-CN'`，无 `locales`），海外用户无法自助部署与接入。
    - **首期范围建议**：1）`README.en-US.md` + 中文 README 顶部语言切换（参考 `caomei-ui` 的 `README.en-US.md`、`momei` 的 `README.<locale>.md` 多语命名）；2）文档站英文路由的部署文档（Docker / Vercel / Cloudflare / Node.js / 数据库）与使用文档（快速开始 / 应用接入 / FAQ / 排障）；API、设计、规范、Plan 类文档暂不纳入。
    - **待决策**：文件与目录策略（`docs/en/**` 还是同目录 `.en.md`）；语言切换入口与默认语言；与 `docs:anchors` / `lint-md` / `planning:check` 的联动（英文目录是否参与死链与锚点校验）；是否同步做 hreflang / sitemap。
    - **同步成本**：中文文档改动需成对更新英文版，建议参考 `momei` 的 `docs/guide/translation-governance.md` 先定翻译治理口径（谁翻、何时翻、允许多大滞后），再决定纳入哪些文档。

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
- **commitizen 4.x 依赖 glob 7.2.3 阻断 medium 告警**（重要 2 / 紧急 1 · 延后，2026-12-05 发现）：`glob` alert #412（≤14.0.5）的修复版本为 14.0.6，主依赖树已全部是 14.0.6，仅 `commitizen@4.3.2` 固定 `glob@7.2.3`（glob 8+ 改为 `globSync`，commitizen 4 的 `glob.sync` 调用不兼容）。可消除路径是升级 `commitizen@5.0.2`（依赖 glob 15，但要求 Node `^22.23.5 || ^24.22.3 || >=26.13.1`，属 major 迁移，且需重验 `pnpm commit` 与 `cz-conventional-changelog-cmyr` 适配）。按「依赖大版本先跟踪不立即迁移」处理；Dependabot 的 glob 安全更新任务会持续报 `security_update_not_possible`，属预期噪声。
- **SSO 凭据打码值回写会覆盖真实密钥**（重要 3 / 紧急 3 · 修复优先，2026-12-04 阶段 28 复审发现）：详情 GET 已打码 `clientSecret` / `signingKey`，编辑对话框把 `***` 当真实值回填，保存时经 `PUT /api/admin/sso/providers/{id}` 覆盖实体，之后 SSO 登录会失败。修复方向：PUT 侧把打码值视为「未修改」并跳过赋值，或前端不回填密钥只显示「已配置」。属既有缺陷，未在本阶段扩大范围。

### 3.2 质量与测试

- **caomei-ui 1.6.0 升级与视觉基线重采**（重要 2 / 紧急 1 · 延后，2026-12-05 评估）：1.6.0 新增 11 个组件、17 语与可选 peer 内核注入。唯一硬改造是 `CaomeiChart`：内核对 `vue-echarts` 的加载改为运行期说明符（`@vite-ignore`），浏览器打包场景必须传入 `kernel={ VChart }` 并引入 `vue-echarts/style.css`，否则趋势图显示「内核不可用」占位（CI `admin-trend-chart` 视觉用例可捕获）。其余消费方可见变化：Button 单行行高 1.25（可删除 `components/profile/social-accounts.vue` 的 `line-height: 1.25` workaround）、8 处必需面边框对比度提升、DatePicker / 时间字段外观与 DataTable 命中区调整；项目未使用 clearable 密码框、Combobox、Stepper，无影响。兼容性：vue 3.5.46 / echarts 6.1.0 / vue-echarts 8.3.2 / @nuxt/kit 4.7.1 均满足 peer，exports 仅新增 7 个 locale 子路径，运行时新增 `@formkit/drag-and-drop`（无安装脚本）并升级 reka-ui 2.11.0→2.12.0。约束：1.6.0 于 2026-12-05 18:27（Asia/Shanghai）发布 GitHub Release、18:30 进入 npm registry，pnpm 默认 `minimumReleaseAge=1440` 需满 24 小时（早于 2026-12-06 18:30 会报 `ERR_PNPM_NO_MATCHING_VERSION`），或按 1.5.0 先例加入 `minimumReleaseAgeExclude`。建议拆两份提交：实现 + Chart 内核契约测试 → 视觉基线逐项归因后重采；落地时同步关闭阶段 29 S03「`CaomeiButton` 内容行高」。

- **Spug 短信通知能力**：Spug 渠道只支持模板变量，无法发送任意变更通知文本；手机改绑的旧通道通知在 Spug 下会记录 `sms-provider-does-not-support-notification`。如需覆盖自建 Spug 部署，需在模板平台新增通知模板或改用支持自由文本的渠道。

- **测试覆盖率长期达标**：核心逻辑 Lines 覆盖率长期目标 ≥ 60%，2026-11-05 基线（75.95%）已达到；2026-11-06 阶段 2 复测 Statements 78.26% / Lines 78.49%，后续关注 `pages`（34.92%）与 `plugins`（25.00%）等未覆盖区域，不再以全局数字作为阶段门槛。
    - 阶段 2 按范围设下限并全部达标：`server/api` ≥95%（95.94%）、`composables` ≥80%（84.35%）、`components/base` ≥75%（90.11%），全局不跌破 75.74%。
    - 详见 [测试规范](../standards/testing.md)。
- **caomei-ui `manualSorting` 透传**（重要 2 / 紧急 1 · 延后）：消费方已用 `controlledSortAccessor` 消除当前页二次排序。**阶段 28 M3.2 裁定（2026-12-04）**：维持现状——不 fork caomei-ui、不做页面内客户端绕过，排序结果以服务端为准，展示由 `cell` / `#cell-*` 承担；`sortable` 列必须有 `cell` 或同名插槽（守卫见 `tests/unit/pages/admin/admin-sort-contract.spec.ts`）。上游若补 `manualSorting` 透传，再评估移除中性 accessor；是否向上游提 issue 仍待用户确认。
- **国际化 10 语内容扩展**（重要 2 / 紧急 1 · 延后）：阶段 8 只启用 5 语（zh-CN / en-US / zh-TW / ja-JP / ko-KR），es-ES / fr-FR / de-DE / ru-RU / pt-BR 仅登记在 Registry 且 `enabled=false`；阶段 20 ② 已补齐 5 语的占位骨架（18 模块 / 键与默认语言同构 / 值带 `TODO:` 前缀），剩余为翻译、母语审校与逐语言启用，后续按 5 语批次复用同一翻译 / 校验流程。
- **新语言母语审校与 seo-ready 升级**：zh-TW / ja-JP / ko-KR 本阶段为机器翻译 draft + `ui-ready`（不索引）；母语审校、术语确认与核心页视觉抽检后逐语言升级 `seo-ready` 并进入 sitemap / hreflang。
- **stylelint 18 规则补位**：`stylelint-config-cmyr@1.1.0` 为兼容 SCSS 变量关闭了 `value-no-invalid`（实测现有样式 21 条误报），取值拼写错误暂时不再被拦截；待上游支持 SCSS 变量值后恢复。同配置的 `stylelint-config-recommended-scss@17.0.1` peer 仍为 `stylelint ^17`，需上游升 `^18` 才与 stylelint 18 正式对齐。
- **caomei-ui FormItem 必填 / label 语义**（2026-12-03 上游确认，文档已收口）：必填语义与 label 点击聚焦为上游有意取舍——`CaomeiFormItem` 的 `required` 只渲染视觉必填标记（`aria-hidden` 的 `*`），不向控件注入 `required` / `aria-required`；label 走 `aria-labelledby`，点击标签不聚焦输入框。
    - **消费口径**：必填由字段族显式绑定 `required` / `aria-required`；需要点击 label 聚焦时用 `FloatLabel` 或自绘 `<label :for>`；表单校验仍归 `useForm` + Zod，`FormItem` 只负责布局与 aria 关联。
    - **上游候选（未裁定，需用户确认后另行登记）**：FormItem 统一注入必填语义、label 点击聚焦增强。
- **captcha 启用态与提交中 / 成功 Toast 视觉**（重要 2 / 紧急 1 · 延后）：2FA 绑定 / 备份码 / 验证码错误已由阶段 27 `two-factor-dialogs.visual.spec.ts` 覆盖；剩余 captcha 启用态、提交中 / 成功 Toast 仍需可控 provider 或网络延迟，条件不满足时保持人工抽查，不造假 fixture。
- **迁入来源**：原 `todo.md`「低优先级 · 文档同步」与既有 backlog 质量类条目。

### 3.3 基础设施

- **Jenkins 部署触发链路加固**（2026-12-04 巡检发现 · 未评估）：`docker.yml` 的 demo 触发已收紧为「只在 Jenkins 确定未受理时重试（CF 挑战 / 502–504）+ 受理语义校验（201/302/303 + Location，登录跳转不算成功）」，见 run 47176580577。遗留两项：① Cloudflare 对 GitHub Actions 出口偶发人机校验（本次 403 挑战页），重试只覆盖瞬时抖动，根因需 CF 侧对 Jenkins 构建接口做 WAF skip / Service Token，或改走不经 CF 的入口；② 主站 `Deploy to Jenkins` 仍是无 `--fail` 的裸 `curl`（无超时、无状态码校验、无 Verify 兜底），失败静默，需按 demo 同款判定收紧。
- **Dependency Cruiser 依赖图**：配置 `depcruise` 验证 `utils/shared` / `server/utils` / `utils/web` 分层约束。
- **SonarQube / Codecov 集成**：接入外部质量平台，持续追踪覆盖率与代码异味趋势。
- **Nx / Turborepo 调研**：评估分模块构建的可行性，提升超大项目构建速度。

### 3.4 UI 与主题

> **2026-12-04 UI 设计审计 → 2026-12-05 阶段 29 已收口**：9 条 blocker / 18 条 warning 全部关闭，7 条 suggest 留在本节。证据与修复映射见 [UI 设计质量审计](../design/governance/2026-12-04-ui-design-audit.md)，阶段范围见 [阶段 29 范围登记](../design/governance/2026-12-05-phase29-registration.md)，收口记录见 [2026-12-05-phase29-closure](../design/governance/2026-12-05-phase29-closure.md)。

- **S01 标点与排版细节**（重要 2 / 紧急 1 · 延后）：统一 `…`、中文引号与数字/单位不换行空格。
- **S02 嵌套边框收敛**（重要 2 / 紧急 1 · 延后）：卡片与表格优先用间距/背景分组，减少三层以上嵌套边框。
- **S03 `CaomeiButton` 内容行高**（重要 2 / 紧急 3 · 延后）：`line-height: 1` 在 12–16px 仍有裁字风险；上游改为 1.25 或提供内容行高钩子，需重采全部按钮基线。
- **S04 视觉矩阵补显式主题交叉**（重要 2 / 紧急 2 · 延后）：把「显式 light + 系统 dark」「显式 dark + 系统 light」加入视觉矩阵，防止 B01 类回归。
- **S05 数字列 `tabular-nums`**（重要 2 / 紧急 1 · 延后）：管理台数字列补等宽数字并右对齐。
- **S06 弹窗 `overscroll-behavior: contain`**（重要 2 / 紧急 1 · 延后）：避免弹窗内容滚动链带动背景。
- **S07 全站字体栈**（重要 3 / 紧急 2 · 延后）：补覆盖 CJK + Latin 的系统字体栈，减少跨平台字形与行高漂移。

- **Admin 数据表移动端卡片化**（重要 2 / 紧急 1 · 延后）（2026-11-26 阶段 15 D49 延后）：当前移动端只保证侧栏收起、输入字号 ≥16px 与表格横向滚动；卡片化需要新的行 / 列映射、选择态与视觉矩阵，待评估后另立条目。
- **Demo 模式语言切换偏移验证**：`data-preset` / GitHub 角标与右上角语言切换共存时的偏移仅在 `NUXT_PUBLIC_DEMO_MODE=true` 下可见，需在 Demo 构建中补一次视觉确认。
- **caomei-ui 按钮文字上下裁切**（2026-12-04 用户反馈）：按钮内容 `line-height: 1` 且 `overflow: hidden`，16px 字号下字形盒约 19px，含 g / p 的文案被裁 1–2px；个人中心第三方账号按钮已局部放宽行高，全局修复会波及全部按钮视觉基线，是否整体重采待用户确认。
- **日志页 userId 过滤的可见性与统计口径**（重要 2 / 紧急 1 · 延后，2026-12-04）：会话弹窗截断跳转会带 `userId`，但日志页没有「正在按用户过滤」的提示或清除入口，统计卡片 / 趋势 / 登录事件仍是全局数据，容易被误读。修复方向：过滤 chip + 清除按钮（同步移除 query），或标注统计口径并给登录事件面板传同一过滤。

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
