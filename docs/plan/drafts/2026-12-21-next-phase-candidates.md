# 下一阶段候选规划草案（2026-12-21）

> **状态：草案，未立项。** 本文件只用于供用户审查、取舍与授权，不构成启动授权：未写入 `todo.md`、未分配阶段编号、未创建阶段登记、未改动运行代码、未安装依赖、未执行审计任务、未 push。用户选定后，再按 [规划规范](../../standards/planning.md) 登记。
>
> 背景：阶段 41「质量安全收口、浮层层级治理与 i18n 审校试点」已于 2026-12-20 收口归档（10/12，M4.3 延后迁入 backlog）；当前无进行中阶段。2026-12-20 至 2026-12-21 已完成生产事故回滚、#787 清理、Mergify dependfix 规则、dependency 升级、`caomei-ui` 1.9.0 升级与 UI-03 关闭，master 已处于最新可交付状态。

## 0. 结论摘要

- **推荐组合：先 ① 安全加固与运维韧性，再 ② 工程质量与 CI 可靠性（默认拆为两个连续阶段）**；两项自动程度高、范围清晰、无外部产能依赖，合计约 7 大 / 11–15 小条目（单阶段合并需说明为何不拆阶段）。
- **备选方案：③ Admin / 移动端体验收口**（用户可见收益较高，但含 Admin 数据表卡片化设计取舍与较多视觉基线；建议先确认卡片化方向与基线成本）。
- **有外部依赖的方案：④ 单语 `seo-ready` 试点（阶段 41 M4.3 延续）**；需用户先提供试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、SEO 放量授权与回退确认人，**不建议在输入缺失时自动立项**。
- **不建议纳入下一阶段**：开发者生态 / 企业级长期方向（SDK、多租户、LDAP）、15 语批量母语审校、`braces` / `commitizen` glob 7 / `tar` 强制 override（上游阻塞或需 major 迁移）、`css-what` 强制 8.x override（已发生生产事故）、为已完成事项（#787 / #786 / #783 / UI-03 / caomei-ui 1.9.0）重复立项。

## 1. 当前状态取证（2026-12-21）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 规划状态 | 当前无进行中阶段；阶段 41 已于 2026-12-20 收口归档（5 大 / 12 小，交付 10，M4.3 迁入 backlog） | [todo.md](../todo.md)、[roadmap.md](../roadmap.md)、[todo-archive-phases-41](../archive/todo-archive-phases-41.md) |
| 仓库 / CI | `origin/master = 05be2bcb`，本地 `master` 因落档本草案及后续校准提交领先若干未推送草案提交（当前 2 个），工作区干净；`05be2bcb` 对应最近推送 5 个工作流（Test / Visual Regression、Publish Docker、Deploy VitePress、Run TODO to Issue、CodeQL）全部 success | `git status` / `git log`；GitHub Actions runs `50702707387` / `50702707383` / `50702707370` / `50702707450` / `50702706804` |
| 最近变更 | `caomei-ui` 1.9.0（UI-03 关闭）；`semantic-release-cmyr-config` 1.1.2 + `conventional-changelog-cmyr-config` 3.1.3；Mergify dependfix 规则；生产 `css-what` ESM 事故回滚 `8b7b1a46` | [1.9.0 升级记录](../../design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md)、[生产事故记录](../../design/governance/2026-12-20-css-what-esm-production-incident.md)、[告警研判](../../design/governance/2026-12-20-css-what-advisory-triage.md) |
| Issue / PR | open PR 0；open issue 仅 #114（问题反馈 / 交流群讨论帖，非行动项）；#786 / #783 / #787 已关闭 | `gh issue list` / `gh pr list` |
| 审计状态 | `lastSecurityAudit` / `lastUiAudit` = 2026-12-20（`verified`）；`nextAudit = 2026-12-27`；本周无逾期；UI-03 已关闭 | [audit-status.md](../../design/governance/audit-status.md) |
| 依赖告警 | 安全告警门禁通过：critical 0 / high 22（21 tar high + Code Scanning #20 误报豁免）/ medium 5 非阻塞；`css-what` #421–423 已按研判 `tolerable_risk` dismiss；`glob` #412（commitizen 4.x 固定 7.2.3）；tar #406 medium；`braces` 上游 3.0.3 无补丁 | `GH_TOKEN=$(gh auth token) pnpm security:alerts`；[backlog §3.1](../backlog.md#31-安全与合规) |
| i18n | 17 语全部启用；仅 zh-CN / en-US `seo-ready` / `indexable=true`；15 语 `ui-ready` / `nativeReview=false` / `noindex`；M4.1/M4.2 试点规范与只读预检已交付，M4.3 待用户输入 | [2026-12-20 seo-ready 试点规范](../../design/governance/2026-12-20-seo-ready-pilot.md)、`pnpm i18n:check-seo-ready-pilot --locale <code>` |
| 质量门 | 最近一轮：`pnpm test` 282 文件 / 2150 用例通过；build 通过；lint 0 error / 23 既有 warning；docs / planning / migration / audit 等通过；视觉 550 条基线通过（2026-12-21 分批复跑，无基线更新） | [1.9.0 升级记录](../../design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md) |
| 视觉运行观察 | 2026-12-21 容器内首轮全量视觉在 433 条后测试服务器被宿主资源环境终止（后续 `ERR_CONNECTION_REFUSED`），`security-session-cards` zh-TW 高度抖动一次；复跑 / 定向通过；反映全量视觉单进程运行器的稳定性风险 | [1.9.0 升级记录](../../design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md) §4；`artifacts/ui-audit/2026-12-21-visual-190.json` |
| 文档前门 | `docs:front-door` 当前 0 warning 通过（仍为 warning-only）；切 `--strict` 需按文档规范补连续两轮 CI 证据 | `docs/standards/documentation.md:66`；`pnpm docs:front-door` |
| 主要遗留 | 安全面 SF-03 / SF-04 / SF-06 / SF-07 / SF-08 / SF-10 / SF-11 / SF-13 仍跟踪；UI/移动端候选（Admin 数据表卡片化、日志 userId 过滤、个人资料首帧闪现、Demo 语言切换偏移、NBSP 残项、captcha / Toast 视觉）；工程质量候选（visual runner 稳定性、docs 前门 strict、Dependency Cruiser） | [backlog §3.1–§3.5](../backlog.md)；[认证面安全审计](../../design/governance/2026-12-07-auth-surface-security-audit.md) |

## 2. 评分与候选总览

沿用 [backlog 优先级双轴](../backlog.md#0-优先级评分视图当前期)（重要 / 紧急 1–5 整数）；既有分数写于括号，本次新评估注明依据。

| 候选 | 重要 | 紧急 | 建议 | 可自动化程度 |
| :--- | :-: | :-: | :--- | :--- |
| ① 安全加固与运维韧性 | 3（本次评估） | 2（本次评估） | **推荐优先** | 中高（SF-03 / SF-06 需一次安全产品裁定；其余自动） |
| ② 工程质量与 CI 可靠性 | 2（本次评估） | 2（本次评估） | **推荐优先** | 高（runner / 门禁 / 依赖图；无外部依赖） |
| ③ Admin / 移动端体验收口 | 2（2，取 §0） | 1–2（本次评估） | 备选；需设计确认 | 中（Admin 卡片化需设计；其余可自动） |
| ④ i18n 单语 `seo-ready` 试点（M4.3） | 2（本次评估） | 1（本次评估） | 需外部输入后再启动 | 低（母语审校人工 + SEO 决策） |

> 评分说明：① 的 3/2 来自认证面审计仍有多条 `risk` 未修复（SF-03 管理员属性直授、SF-06 DB TLS 默认不校验等）以及外部请求无显式超时；② 来自 2026-12-21 视觉全量运行器实际中断 + 前门门禁仍 warning-only；③ 沿用 backlog 2/2 / 2/1 既有分，但 Admin 卡片化需要设计取舍；④ 为阶段 41 已明确因外部输入延后的候选，不重复计为可自动工作量。

## 3. 候选详情

### ① 安全加固与运维韧性（推荐）

**目标**：在不改变默认部署兼容性的前提下，关闭认证面审计中不依赖大改架构的安全遗留，补齐外部请求超时与配置守卫，并记录需业务裁定的凭据 / TLS 策略。

**范围条目（建议 4 大 / 6–8 小）**

1. **SF-03 SSO 属性直授管理员**：将 `department` / `jobTitle` 直接映射 `admin` 改为可配置白名单或默认人工确认；提供兼容开关、迁移说明、单测与审计记录。**需用户确认默认策略**（推荐默认关闭直授，开启需显式配置映射规则）。
2. **SF-04 `trustEmailVerified` 隐式前提守卫**：`trustEmailVerified: true` 与 `disableImplicitSignUp: false` 仅在「上游 SSO 自助注册端点已关闭」前提下成立（当前由 `providersLimit: 0` + `disabledPaths` 维持）；在配置解析 / 启动检查中校验该前提，补测试与部署文档；不满足时按现有运行时配置门禁策略告警或阻断（策略与 SF-05 一致）。
3. **SF-06 DB TLS 默认校验收紧**：`DATABASE_SSL` 启用且未提供 CA 时默认不放行不校验证书，提供显式 opt-out（如 `DATABASE_SSL_REJECT_UNAUTHORIZED=false`）与兼容迁移说明、部署文档、配置测试；需用户确认是否允许改变默认行为。
4. **SF-13 外部请求显式超时**：邮件 / 短信 / 存储 SDK 调用统一显式超时与取消 / 错误映射；补 provider mock 超时测试；不改变正常成功路径。
5. **SF-10 指纹信息收敛**：评估 `/api` 版本号暴露与匿名 `includeDisabled` 枚举的兼容影响；默认最小化（隐藏版本号 / 限制枚举）或加配置开关 + 文档；不破坏既有集成。
6. **SF-11 CSP 覆盖评估**：先输出非破坏性评估与增量方案（script/style nonce/hash 成本、Vercel/Nuxt 兼容性），本阶段默认只落评估与小范围低风险指令，不强行全站 nonce。
7. **SF-07 / SF-08 凭据治理留待后续**：SSO 凭据静态加密（KMS/密钥管理）与 OAuth client secret 轮换属较大功能 / 外部密钥依赖，本候选只登记评估结论，不纳入默认实施范围。

**大 / 小映射（草案）**：M1 身份与 SSO 加固（SF-03 / SF-04）；M2 部署与外部调用（SF-06 / SF-13）；M3 指纹与 CSP（SF-10 / SF-11）；M4 收口与文档 / 审计（1 小）→ 4 大 / 6–8 小。

**验收标准**：

- SF-03、SF-04、SF-06、SF-13、SF-10 每项有明确默认策略、配置校验、单测 / 集成测试与部署文档；SF-03 / SF-06 的默认值由用户书面裁定并记录。
- `pnpm security:alerts`、`pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build` 与受影响 E2E / 接口测试通过；不引入新 high 告警。
- 现有认证流程（密码、OAuth、SSO、2FA）回归用例与关键页面视觉基线通过；SF-11 只落经评估确认的低风险项。
- 每小条目独立 Review Gate Pass；阶段安全审计状态与 `docs/standards/security.md` 口径同步。

**依赖与外部输入**：SF-03 / SF-06 需维护者确认默认行为变更；SF-07 / SF-08 若纳入后续需 KMS 或密钥轮换策略，当前不阻塞；无外部服务采购。

**工作量估计**：4 大 / 6–8 小；约 10–14 commits、15–25 文件（以服务端配置 / 测试 / 文档为主）；不涉及大规模数据迁移（SF-06 仅配置 / 启动检查，不改库表）。

**风险与放弃条件**：

- 改变 SSO 管理员映射或 TLS 默认校验可能影响既有部署；必须提供显式兼容开关、部署迁移说明，默认策略由用户裁定；无法在兼容前提下落地的项先只加告警 / 文档并标 `deferred`。
- SF-11 CSP 若需全站 nonce / hash 可能影响 Nuxt / Vercel 构建与第三方脚本，评估成本过高时只记录方案不实施。
- SF-07 / SF-08 超出小阶段容量时明确排除，不在本候选内隐式扩张。

### ② 工程质量与 CI 可靠性（推荐）

**目标**：把 2026-12-21 实际暴露的视觉回归运行器不稳定、前门门禁 warning-only 与分层依赖守卫补齐，降低后续阶段的回归成本。

**范围条目（建议 3 大 / 5–7 小）**

1. **视觉回归运行器稳定性**：为 `scripts/testing/run-visual.mjs` / Playwright 配置增加按 spec 分片（或分批重启 webServer）与单次失败重试 / 失败归因记录；保留固定容器镜像与基线严格性，避免全量 550 条单进程 server 中断导致大面积 `ERR_CONNECTION_REFUSED`；为 `security-session-cards` 类似元素截图抖动加一次受控重试或稳定等待；接入 Test / Weekly Regression。
2. **文档前门门禁切 `--strict`**：当前 `pnpm docs:front-door` 0 warning；按 [文档规范](../../standards/documentation.md) 补充连续两轮 CI 绿与无新增白名单证据，将脚本 / `test.yml` 切为 `--strict`，更新相关测试与文档。
3. **Dependency Cruiser 分层守卫**：新增 `dependency-cruiser` devDependency（版本钉定、审查供应链 / 最小发布年龄与安全告警，必要时同步 `minimumReleaseAgeExclude`），配置 `depcruise` 校验 `utils/shared` / `server/utils` / `utils/web` 分层边界，先以基线白名单接入 Test；避免新增违规依赖方向。
4. **质量门禁证据与运行手册补齐**：记录全量视觉分片执行方式、失败重跑口径、CI 资源约束与本地 / 容器差异，便于后续升级阶段复用。

**大 / 小映射（草案）**：M1 视觉回归运行器稳定性（2 小：分片 / 重启、受控重试与失败记录）；M2 文档前门 `--strict`（1 小 + 连续两轮 CI 证据）；M3 依赖图分层守卫与运行手册（2–4 小：依赖引入 / 配置 / 基线 / 文档）→ 3 大 / 5–7 小。

**验收标准**：

- 视觉全量 550 条可在固定容器内稳定完成（分片 / 重试后不丢失失败基线；重试不得把真实视觉失败静默吞掉，需记录首次失败与最终结果）。
- `pnpm docs:front-door --strict` 通过并接入 CI；`docs:front-door` 无 warning；现有前门文档不变更口径。
- `depcruise` 分层检查通过并有正反例单测 / 基线清单；当前代码无新增违规。
- 全量门禁（lint / lint:css / typecheck / test / build / docs / planning / ai / audit）通过；每小条目独立 Review Gate Pass。

**依赖与外部输入**：无外部审批或凭据；新增 `dependency-cruiser` devDependency（需版本钉定与供应链 / 安全告警检查，可能需最小发布年龄豁免）；其余使用现有 GitHub Actions、固定 Playwright 镜像与本地测试资源。

**工作量估计**：3 大 / 5–7 小；约 8–12 commits、10–18 文件（脚本 / 测试 / CI / 文档）；无运行时业务改动。

**风险与放弃条件**：

- 分片重试可能掩盖真实回归：仅对截图采集 / 连接中断类瞬态做受控重试，断言失败不重试并保留 diff；重试次数与范围写入规范。
- `docs:front-door --strict` 切换前若发现新 warning（当前为 0），先修复文档或保持 warning-only 并记录；不得以放宽预算换绿。
- `depcruise` 若现有代码存在大量历史违规，先落基线清单 / 只阻断新增，不强行大重构。

### ③ Admin / 移动端体验收口（备选）

**目标**：集中处理已有 backlog 中用户可见的 Admin / 移动端体验问题；适合在安全 / 质量收口后按 UI 设计评审推进。

**范围条目（建议 4–5 大 / 10–13 小）**

1. **Admin 数据表移动端卡片化**（2/2）：为 `CaomeiDataTable` 在窄屏提供行 / 列卡片映射、选择态、行操作与空态；先出设计确认与视觉基线方案（需用户 / 设计确认，工作量与基线影响最大）。
2. **日志页 `userId` 过滤可见性与统计口径**（2/1）：增加过滤 chip / 清除按钮并同步移除 query；明确统计卡 / 趋势 / 登录事件是全局还是过滤后口径，必要时把同一用户过滤传给事件面板。
3. **个人资料导航组移动端首帧横向闪现**：`profile-header` 改为 CSS-only 断点 / 容器查询，消除首帧布局跳变并补移动端视觉断言。
4. **Demo 模式语言切换偏移验证**：在 `NUXT_PUBLIC_DEMO_MODE=true` 构建下补 `data-preset` / GitHub 角标与语言切换共存的视觉确认与必要修正。
5. **可选低优先级项**：数字 / 单位 NBSP 全量替换（需先更新断言与基线）、captcha 启用态与提交中 / 成功 Toast 视觉（需可控 provider / 网络延迟，不造假 fixture）。

**验收标准**：

- Admin 三表在 390 / 1440 无横向溢出，移动端卡片信息层级、选择态、行操作与键盘可达性通过设计评审与视觉基线；桌面表格基线零非预期回归。
- 日志页过滤提示 / 清除与统计口径说明符合设计；清除后参数与页面一致；补单测 / 视觉断言。
- profile 移动端首帧无横向跳变；Demo 模式偏移验证有截图 / 计算样式证据。
- 全量视觉按项目固定容器流程通过；必要的新基线逐张归因；每小条目独立 Review Gate Pass。

**依赖与外部输入**：Admin 数据表卡片化需要用户 / 设计确认行 / 列映射与是否保留横向滚动替代；captcha / Toast 视觉需要可控测试 provider 或网络延迟方案；无服务端外部依赖。

**工作量估计**：4–5 大 / 10–13 小；约 15–25 commits、20–35 文件（含样式 / 组件 / 视觉基线）；若只做 2–4（不含卡片化）可缩为 2–3 大 / 6–8 小。

**风险与放弃条件**：卡片化可能引发大量基线重采与移动端交互取舍，若设计未定则先做 2–4 项、卡片化单列后续；视觉基线变更需逐张归因，不直接批量重采。

### ④ i18n 单语 `seo-ready` 试点（M4.3，外部依赖）

**目标**：按 [2026-12-20 seo-ready 单语试点规范](../../design/governance/2026-12-20-seo-ready-pilot.md) 选择 1 个 `ui-ready` 语言完成母语审校、术语确认、核心页抽检与独立升级提交，验证 sitemap / hreflang / `og:locale` 放量及回退流程；不批量处理 15 语。

**范围条目（建议 4 大 / 7–9 小，外部输入前置）**

1. 试点输入与预检：记录试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、SEO 放量授权、回退确认人；运行 `pnpm i18n:check-seo-ready-pilot --locale <code>`；
2. 母语审校与术语确认：18 模块 / 1810 键按审校证据模板落档并修订语言包；
3. 核心页视觉抽检与回归：登录 / 注册 / SSO 登录 / 个人中心 / Admin 三表在 390 / 1440 无溢出、无截断；
4. 独立升级与放量回退：Registry `readiness=seo-ready` / `indexable=true`、provenance 移出、`utils/shared/seo.ts` 派生索引集合、sitemap / hreflang / `og:locale` 断言与回退手册；独立提交 + Review Gate。

**大 / 小映射（草案）**：M1 输入与预检（1 小）；M2 母语审校 / 术语（2 小）；M3 核心页视觉抽检（1 小）；M4 独立升级 / 放量 / 回退（2–3 小）→ 4 大 / 6–7 小（不含外部审校人力）。

**验收标准**：按试点规范 §3 全部门禁满足（结构完整、术语确认、母语终审、核心页抽检、服务端与组件库、注册与台账、SEO 放量、独立提交）；只有授权语言进入索引，其他 14 语保持 `ui-ready` / `noindex`；回退步骤可复现。

**依赖与外部输入**：**必须由用户先提供**试点语言、母语审校人 / 资质、审校预算 / 时间、术语确认人、sitemap / hreflang / `og:locale` 放量授权与回退确认人；无这些输入不启动。

**工作量估计**：外部母语审校 18 模块 / 1810 键 + 核心页抽检（人力与日历时间由用户 / 审校方决定）；工程侧约 5–7 小条目、6–10 commits、文档 + 少量 Registry / SEO / 测试改动。

**风险与放弃条件**：机翻质量或术语不一致导致审校返工；SEO 放量需确认 sitemap / hreflang 与 robots 一致；审校人 / 预算未到位时保持 `ui-ready` / `noindex`，不得用占位审校记录升级。

## 4. 推荐组合与不建议事项

### 4.1 推荐组合

**优先推荐：拆为两个连续阶段：先 ① 安全加固与运维韧性，再 ② 工程质量与 CI 可靠性；若用户明确希望合并，按 7 大 / 11–15 小单阶段处理（需在登记时说明为何不拆阶段）。**

理由：

1. 两项均可基于现有仓库证据与自动化门禁闭环，不需要外部审校 / 业务审批（除 SF-03 / SF-06 需一次默认策略确认）；符合当前「可自动推进」的节奏。
2. 直接承接最近事故与运维观察：安全面仍有 SF-03（管理员属性直授）/ SF-06（DB TLS 默认不校验）/ SF-13（外部请求无超时）等实际风险；工程面刚出现视觉全量运行器中断与门禁 warning-only 的可靠性缺口。
3. 两项合计约 7 大 / 11–15 小（小条目处于 10–15 建议区间；大条目 7 在 3–8 容量内）；若用户希望更小阶段，可拆为两个连续阶段：先做 ①（安全），再做 ②（工程质量）。

**备选顺序**：

- 若更看重用户可见体验：③（可先做不含 Admin 卡片化的 2–4 项）。
- ④ 仅在用户提供完整外部输入后立项；否则留在 backlog 候选，不占当前阶段。

### 4.2 不建议纳入下一阶段（或需单独裁定）

- **开发者生态 / 企业级长期方向**（Web/Node SDK、插件钩子、飞书/企微/钉钉、多租户、LDAP/AD）：缺业务场景与独立 RFC，不纳入本轮。
- **15 语批量母语审校 / `seo-ready` 放量**：M4.3 单语试点尚未完成，外部产能与预算不可控；先单语验证。
- **`braces` / `commitizen` glob 7 / `tar` 强制 override**：`braces` 上游 3.0.3 无补丁；`commitizen` 6 major 需 engines / `pnpm commit` 重验；`tar` 21 high 已按 no-fix 豁免至 2027-03-31，强制 override 会破坏构建链；继续跟踪，不纳入自动阶段。
- **`css-what` 8.x override**：已因 ESM-only 导致 Vercel 生产 `ERR_REQUIRE_ESM`（2026-12-20 事故）回滚，#421–423 已 dismiss；不再尝试强制 override，待上游 CJS 兼容 / ESM 双入口或新增构建产物运行时冒烟后再评估。
- **已完成事项重复立项**：#787、#786、#783、UI-03、caomei-ui 1.9.0、semantic-release-cmyr-config 1.1.2、Mergify dependfix 规则均已交付 / 关闭，不重复开条。
- **#114 讨论帖**：非行动项，保持 open，不纳入阶段目标。
- **Admin 数据表卡片化直接作为低风险自动阶段**：设计取舍与视觉基线成本高，需用户 / 设计确认后再排期；不作为 ①/② 的隐式附带项。

## 5. 待用户裁定点（≤5）

1. **下一阶段范围**：选择推荐组合 ①+②（或单做 ① / ②）、③（含 / 不含 Admin 数据表卡片化）或 ④（先提供外部输入）；是否拆成两个连续小阶段？
2. **SF-03 默认策略**：SSO `department` / `jobTitle` → `admin` 是否默认关闭直授、改用白名单 / 人工确认？兼容开关如何命名？
3. **SF-06 DB TLS 默认策略**：`DATABASE_SSL` 启用但未提供 CA 时是否默认 `rejectUnauthorized=true`（提供显式 opt-out），还是先只告警 + 文档？
4. **视觉全量稳定性方案**：是否接受「按 spec 分片重启 webServer + 仅瞬态失败受控重试」并保持 550 条全部执行？是否允许调整 CI 预算 / 分片并行？
5. **M4.3 试点输入**：若选择 ④，请提供试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、SEO 放量授权与回退确认人；否则明确保持 backlog 延后。

## 6. 证据索引

- 规划：[todo.md](../todo.md)、[roadmap.md](../roadmap.md)、[backlog.md](../backlog.md)、[todo-archive-phases-41](../archive/todo-archive-phases-41.md)、[2026-12-20-phase41-closure](../../design/governance/2026-12-20-phase41-closure.md)
- 最近变更：[2026-12-21-caomei-ui-1.9.0-upgrade](../../design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md)、[2026-12-20-css-what-esm-production-incident](../../design/governance/2026-12-20-css-what-esm-production-incident.md)、[2026-12-20-css-what-advisory-triage](../../design/governance/2026-12-20-css-what-advisory-triage.md)
- 审计与安全：[audit-status](../../design/governance/audit-status.md)、[2026-12-20-security-audit](../../design/governance/2026-12-20-security-audit.md)、[2026-12-20-ui-audit](../../design/governance/2026-12-20-ui-audit.md)、[2026-12-07-auth-surface-security-audit](../../design/governance/2026-12-07-auth-surface-security-audit.md)
- 候选依据：[backlog §3.1–§3.5](../backlog.md)、[backlog §4.1](../backlog.md#41-候选组合状态未授权)、[2026-12-20 seo-ready 试点规范](../../design/governance/2026-12-20-seo-ready-pilot.md)、[认证与运维相关评审产物](../../design/governance/2026-12-20-phase41-gates.md)
