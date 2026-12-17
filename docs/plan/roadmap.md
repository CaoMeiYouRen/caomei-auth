# 项目路线图 (Roadmap)

本文档概述草梅 Auth 的中长期发展方向与大颗粒度阶段规划。候选条目、优先级与验收要点见 [backlog.md](./backlog.md)；当前阶段的小条目见 [todo.md](./todo.md)；已收口阶段的索引见 [todo-archive.md](./todo-archive.md)（阶段 1–9 的权威记录见 [规划规范](../standards/planning.md) §4，摘要见 [已完成工作归档](../archive/completed-work.md)）；准入与归档规则见 [规划规范](../standards/planning.md)。

> **归档模型（2026-11-20 起）**：阶段 1–9 详情保留在本文件；自阶段 10 起，已收口阶段详情按 [规划规范](../standards/planning.md) §8 迁入 `docs/plan/archive/roadmap-phases-*.md`，本文件只保留里程碑概览与当前阶段。


> **当前状态**：**当前阶段 40「UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）」已于 2026-12-17 登记（未开始，5 大条目 / 15 小条目；登记后由定时任务触发开工）**（[范围登记](../design/governance/2026-12-17-phase40-registration.md)）。阶段 39「英文文档优化（文档国际化第 2 期）」已于 2026-12-17 收口（[里程碑](./archive/roadmap-phases-39.md)、[阶段正文](./archive/todo-archive-phases-39.md)、[收口记录](../design/governance/2026-12-17-phase39-closure.md)），范围见 [阶段 39 范围登记](../design/governance/2026-12-16-phase39-registration.md)。阶段 38「UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径」已于 2026-12-15 收口（[里程碑](./archive/roadmap-phases-38.md)、[阶段正文](./archive/todo-archive-phases-38.md)、[收口记录](../design/governance/2026-12-15-phase38-closure.md)），范围见 [阶段 38 范围登记](../design/governance/2026-12-15-phase38-registration.md)。阶段 37「文档前门与任务分层」已于 2026-12-14 收口（[里程碑](./archive/roadmap-phases-37.md)、[阶段正文](./archive/todo-archive-phases-37.md)、[收口记录](../design/governance/2026-12-14-phase37-closure.md)），范围见 [阶段 37 范围登记](../design/governance/2026-12-14-phase37-registration.md)。阶段 36「10 语收尾（ru-RU / pt-BR）」已于 2026-12-13 收口（[里程碑](./archive/roadmap-phases-36.md)、[阶段正文](./archive/todo-archive-phases-36.md)、[收口记录](../design/governance/2026-12-13-phase36-closure.md)），范围见 [阶段 36 范围登记](../design/governance/2026-12-13-phase36-registration.md)。阶段 35「文档站 i18n 路径统一与 fr-FR / de-DE 翻译」已于 2026-12-12 收口（[里程碑](./archive/roadmap-phases-35.md)、[阶段正文](./archive/todo-archive-phases-35.md)、[收口记录](../design/governance/2026-12-12-phase35-closure.md)）。阶段 34「文档站质量收口与 i18n 语言面收尾」已于 2026-12-12 收口（[里程碑](./archive/roadmap-phases-34.md)、[阶段正文](./archive/todo-archive-phases-34.md)、[收口记录](../design/governance/2026-12-12-phase34-closure.md)）。阶段 33 已于 2026-12-09 收口（[里程碑](./archive/roadmap-phases-33.md)、[阶段正文](./archive/todo-archive-phases-33.md)、[收口记录](../design/governance/2026-12-09-phase33-closure.md)）。阶段 32 已于 2026-12-08 收口（[里程碑](./archive/roadmap-phases-32.md)、[阶段正文](./archive/todo-archive-phases-32.md)、[收口记录](../design/governance/2026-12-08-phase32-closure.md)）。后续候选见 [backlog.md](./backlog.md)。

---

## 阶段 1: 稳定性、规范化与核心增强（主体完成，已暂停）

_目标：通过重构和技术规范升级，打造稳健、安全的统一认证基石。_

- [x] **架构解耦 (G1)**: 邮件、短信、验证码模块完成解耦与 DI 引入。
- [x] **文件瘦身 (G2)**: 超长文件清理，逻辑下沉至 Composables。
- [x] **Zod 基础设施**: 引入 Zod 实现 Schema 驱动校验，前后端共用 Schema。

> 阶段 1 的已完成部分见 [已完成工作归档](../archive/completed-work.md)。剩余候选（i18n 全量落地、测试覆盖率达标）已迁入 backlog / 阶段 2，不在本阶段保留未完成条目。

---

## 阶段 2: 安全收口与迁移预备（已完成，2026-11-06 归档）

_目标：在进入两条大迁移前，清掉安全与质量硬债，并完成组件库与 i18n 的低风险预备。_
_2026-11-06：11 条原子条目全部完成并归档，交付摘要见 [已完成工作归档 §8](../archive/completed-work.md)。_

- **M1 安全与合规收口**：CodeQL #20 已按误报 dismiss（2026-11-05）；SSO 历史配置排查完成（2026-11-06，部署实例 0 个 provider），记录见 [SSO 排查记录](../design/governance/2026-11-06-sso-audit.md)。
- **M2 Zod 后端迁移收尾**：14 个参数校验 handlers 已全部使用 Zod（2026-11-05 收口）；测试与 API 文档同步。
- **M3 测试覆盖率第一阶段**：基线已复测（Statements 75.74%），阶段目标按范围设下限（`server/api` ≥95% / `composables` ≥80% / `components/base` ≥75%，全局不退化）；补测后 78.26%（`composables` 84.35%、`components/base` 90.11%）。
- **M4 caomei-ui 迁移预备**：用量快照 + 白名单初值 + 版本锁定 + 回退方案 + 接入基座（P0/P1），双库并存，**不替换页面**；`keyCss` +4.76%、入口 JS 0%。
- **M5 i18n 迁移预备**：`@nuxtjs/i18n@10` 技术验证 + Zod per-parse error map 验证完成，M2 准入有条件通过，**不全量翻译**。

> 交付摘要见 [已完成工作归档 §8](../archive/completed-work.md)；范围、验收、依赖与风险见 [阶段 2 登记记录](../design/governance/2026-11-05-phase2-registration.md)。

---

## 阶段 3: caomei-ui P2–P3 迁移与 i18n 非组件面（已收口 2026-11-09；含 M0 插队）

_目标：启动组件库正式替换（P2 试点 → P3 认证 / 个人 / 安全 / OAuth / SSO），并并行推进不改页面文案的 i18n 前置与服务端能力。_

- **M0 发布链路（插队，2026-11-08 授权）**：提取 `docker-build.yml` 复用工作流；`docker.yml`、`release.yml`、`docker-publish.yml` 改为调用，去 QEMU；验收见 [原生多架构评估](../design/governance/2026-11-08-native-multiarch-docker-review.md)。
- **M1 迁移准备与决策**：用量快照复测、P2 视觉基线、DatePicker range 与 Toast 语气样式裁定。
- **M2 P2 登录页试点**：`/login` 整页切换 + 专用 V2 薄封装；白名单只登记已迁移路由。
- **M3 P3 认证入口**：注册、忘记 / 重置 / 修改密码、快速登录与认证页 Toast / Confirm。
- **M4 P3 个人、安全、OAuth、SSO**：`profile`、`security`、`oauth/consent`、`sso-login`；`oauth/clients` 与 Admin 数据页仍在 P4。
- **M5 i18n 非组件面**：移除 schema 级中文 message、补齐 `validation.*` 键、治理脚本与门禁、服务端错误消息试点。
- **M6 阶段收口**：白名单、包体复测、迁移记录、文档同步、回退验证。

> **收口**：P2–P3 九条认证路由完成，白名单 9 条，视觉 50/50，入口 CSS `+2.87%`；M0-3 定时验证已移至 backlog。交付与回退证据见 [阶段 3 收口记录](../design/governance/2026-11-09-phase3-closure.md)。
> **不做**：P4 Admin 数据页、P5 卸载 PrimeVue、页面文案翻译、邮件与 `User.locale`、SEO 放量、体验与性能项。范围与验收见 [阶段 3 登记记录](../design/governance/2026-11-06-phase3-registration.md)。


---

## 阶段 4: caomei-ui P4 Admin 与 P5 单库收尾（已完成 2026-11-14）

_目标：完成剩余 Admin 数据页与共享封装迁移，建立 Admin 视觉基线，并卸载 PrimeVue。_

- **M1 P4-0 基座与视觉**：DataTable / Dialog / Select 适配决策；Admin 浅色 / 暗色 token；Admin 视觉参考态与自基线；Admin 夹具。
- **M2–M11 P4 页面迁移**：`admin/users`、`admin/oauth/applications`、`admin/sso/providers`、`admin/logs`、`oauth/clients`、`index`、`error`、`components/base/*` V1；每页按“参考态 → 迁移 → 归因 → 自基线 → 文档 → 单提交”推进。
- **M12 P4 收口**：白名单、包体、视觉、回退、文档。
- **M13–M15 P5 单库收尾**：移除 PrimeVue 依赖 / Provider / 导入 / 构建配置 / 样式 token / 测试 mock / 白名单；最终包体与视觉回归，阶段归档。

> **不做**：i18n 页面文案、邮件、`User.locale`、SEO（阶段 5）；新产品功能；UI 改版；PrimeVue 5.x 升级。范围与验收见 [阶段 4 登记记录](../design/governance/2026-11-10-phase4-registration.md)。

---

## 阶段 5: i18n 全量落地与体验收口（2026-11-16 收口）

_目标：完成 i18n 页面文案、邮件与 `User.locale`、API 错误面与 SEO 放量，建立双语质量门，并收口组件库内建文案与个人中心导航。_

- **M1 基座对齐**：caomei-ui 1.3.0 升级 + `CaomeiConfigProvider` locale 桥接 + 受影响视觉基线重采。
- **M2–M3 基础设施与门禁**：消息模块化与按需加载；扫描盲区修复；`lint:i18n` / `test:i18n`；Admin 校验键直显与 `usePageMeta` / `app.head`。
- **M4–M10 页面文案**：认证入口、SSO 与错误页、个人中心、安全设置、OAuth、首页与静态页、§2.10 导航互联。
- **M11–M14 Admin 文案**：用户、OAuth、SSO、日志四个业务域。
- **M15–M16 服务端**：邮件模板与 `User.locale`；API 错误面与内容协商。
- **M17–M19 治理 / SEO / 收口**：未用键清理与双语视觉回归；sitemap / hreflang 与 `en-US` 升 `seo-ready`；阶段收口与归档。

> **不做**：新增第三语言 / RTL、日志与内部错误翻译、UI 改版、认证流程与权限模型变更、sitemap 之外的新 SEO 平台。范围与验收见 [阶段 5 范围登记](../design/governance/2026-11-14-phase5-registration.md)。
> **检查点**：已随 2026-11-16 收口关闭，未拆分阶段。

---

## 阶段 6: 质量门禁补齐、Admin 错误面与体验性能（已收口 2026-11-17）

_目标：先关闭质量门禁盲区与 Admin 错误面口径，再落时区、注册控制、日志筛选、性能基准与 Demo 数据。_

- **A 批 M1–M8**：`lint:md` 多层目录与历史漂移、i18n 源码 → 语言包反向键校验；Admin 错误读取 helper 与 10 处去重、OAuth 应用接口错误面、Zod error map；Admin 日期本地化、`auth.quick` 命名空间收敛、用户对话框定向单测。
- **M9 检查点**：A 批收口后进入 B 批。
- **B 批 M10–M17**：`User.timezone` 与前端展示、服务端 / 邮件时区；注册控制规则与入口、管理端配置与审计；性能基准与索引、缓存策略与回归阈值；Admin 日志 IP 精确筛选与统计联动；Demo 数据分布增强。
- **M18 收口**：全量门禁、包体 / 视觉 / 覆盖率复核、文档同步与归档。

> **不做**：第三语言 / RTL、UI 改版、认证流程结构变更、Redis 必需化、Admin 日志事件类型维度与热力图（无数据源）、jscpd / stylelint 18 / 视觉矩阵扩展 / DataTable 上游能力等 backlog 项。范围与验收见 [阶段 6 范围登记](../design/governance/2026-11-16-phase6-registration.md)。
> **检查点**：A 批（M9）与阶段收口（M18）均已完成。

---

## 阶段 7: 质量与测试基建（2026-11-17 收口）

_目标：收口工具链与测试基建——stylelint 18、文件规模门禁、平板视觉基线、固定时钟口径、Admin 失败反馈与覆盖率短板。_

- [x] **M1–M2 工具链门禁**：stylelint 18 升级与共享配置解 pin；文件规模检查（600 行阈值 + 基线清单）接入 CI。
- [x] **M3–M4 视觉测试基建**：核心页 768×1024 基线；对话框内 Select 交互 helper 与固定时钟约束口径。
- [x] **M5 错误面**：Admin 对话框 better-auth 调用失败显式反馈与本地化兜底。
- [x] **M6–M7 指标与收口**：jscpd 达标口径、`pages` / `plugins` 覆盖率补测；阶段收口与归档。

> **不做**：历史大文件拆分、业务新功能、视觉阈值调整、DataTable 依赖行为修改。范围与验收见 [阶段 7 范围登记](../design/governance/2026-11-17-phase7-registration.md)。

---

## 阶段 9: 账号找回与 2FA 边界治理（阶段 0–1 + 管理员协助恢复，2026-11-20 收口）

_目标：先修「看起来有、实际没有」的恢复通道与审计，再给管理员一条只能发起、必须用户确认、确认后强制重置密码的协助路径；不触碰 2FA 与备份码。_

- **M1–M3 基座**：结构化审计、恢复路径失败用例、`security.md` 2FA 边界与恢复等级（L0 / L1 / L2）。
- **M4–M7 假通道**：短信重置、备份码再生成、2FA 邮件 OTP 回落与提示、改绑 / 撤销会话错误检查。
- **M8–M12 管理员协助恢复**：改绑请求实体与验证码、管理员发起、用户确认、强制重置、2FA / 备份码不变断言。
- **M13 收口**：全量门禁、视觉回归、迁移说明、归档。

> **不做**：恢复码 / 冷静期（阶段 2）、2FA 覆盖收紧（阶段 3）、管理员重置 2FA / 备份码（D4）、管理员代设密码（D8）、短信供应商引入、审批工单。范围与验收见 [阶段 9 范围登记](../design/governance/2026-11-19-phase9-registration.md)，交付结果见 [收口记录](../design/governance/2026-11-20-phase9-closure.md)（测试 1225、覆盖率 78.53% / 78.80%、视觉 136）。

---

## 阶段 8: 国际化 5 语推广（10 语架构，2026-11-19 收口）

_目标：语言架构扩到 10 码并启用 zh-CN / en-US / zh-TW / ja-JP / ko-KR；新语言 ui-ready（可切换、不索引），保留母语审校与后续 5 语扩展。_

- **M1A–M2 基建**：Registry 10 码 + 启用开关；治理脚本适配启用集；caomei-ui `registerLocale` 桥接、切换器与协商。
- **M3–M5 zh-TW**：微信 / 核心 / Admin 三批语言包，转换 + 台湾术语校订。
- **M6–M8 ja-JP**：核心 / 业务 / Admin 三批语言包，机器翻译 draft。
- **M9–M11 ko-KR**：核心 / 业务 / Admin 三批语言包，机器翻译 draft。
- **M12 收口**：新语言视觉基线、SEO noindex 断言、文档、台账与归档。

> **不做**：es-ES / fr-FR / de-DE / ru-RU / pt-BR 内容启用、母语者终审与 `seo-ready` 升级、RTL、用户生成内容与 Demo 种子数据翻译。范围与验收见 [阶段 8 范围登记](../design/governance/2026-11-17-phase8-registration.md)，交付结果见 [收口记录](../design/governance/2026-11-19-phase8-closure.md)（5 语 × 1510 键、测试 1154、视觉 136）。

---

## 阶段 10: 用户侧替代证明（恢复码 / 已验证手机 / 冷静期）（2026-11-21 收口）

_目标：旧邮箱失效但持有恢复因子的用户可自助换邮箱；换绑经冷静期可撤销，生效后旧邮箱立即失效；OAuth-only 用户可受控自助设置密码进入自助恢复（L0 扩展）。_

> 已完成（M1–M5 全部交付）。里程碑详情、提交清单与未覆盖边界见 [roadmap-phases-10](./archive/roadmap-phases-10.md)，阶段正文见 [todo-archive-phases-10](./archive/todo-archive-phases-10.md)，范围与决策见 [阶段 10 范围登记](../design/governance/2026-11-21-phase10-registration.md)。后续候选见 [backlog §2.12](./backlog.md)。

## 阶段 11: 2FA 覆盖收紧与登录通道闭环（2026-11-21 收口）

> 5 大条目 / 15 小条目；邮箱 / 手机 OTP、邮箱验证码 / 链接、魔法链接、社交与 SSO 登录已接入第二因子挑战，登录页完成挑战接线，新增 6 张视觉基线。里程碑详情、提交清单与未覆盖边界见 [roadmap-phases-11](./archive/roadmap-phases-11.md)，阶段正文见 [todo-archive-phases-11](./archive/todo-archive-phases-11.md)，范围与决策见 [阶段 11 范围登记](../design/governance/2026-11-21-phase11-registration.md)，收口记录见 [2026-11-21-phase11-closure](../design/governance/2026-11-21-phase11-closure.md)。OAuth 授权链 state 回跳与会话撤销脚本已迁入 backlog。

## 阶段 12: 安全可观测性与会话治理（2026-11-23 收口）

_目标：建立可查询的登录事件数据源与时间 × 事件类型热力图，补齐管理端事件视图；提供可信设备列表 / 吊销与按用户批量撤销会话，并补多方言撤销脚本。_

- **M1 登录事件基座**：`LoginEvent` 实体与索引、生命周期写入、保留期与清理、事件契约。
- **M2 Admin 事件查询**：查询 / 统计 API、`/admin/logs` 事件视图与 5 语文案。
- **M3 热力图**：时间桶 × 事件类型聚合、组件与 6 张视觉基线。
- **M4 可信设备与会话治理**：`TrustedDevice` 采集、用户安全页、管理端吊销与多方言撤销脚本。
- **M5 隐私、门禁与收口**：权限 / 保留期口径、全量门禁、归档。

> 5 大条目 / 15 小条目；范围、决策 D18–D25 见 [阶段 12 范围登记](../design/governance/2026-11-21-phase12-registration.md)，交付与未覆盖边界见 [roadmap-phases-12](./archive/roadmap-phases-12.md)、[阶段正文](./archive/todo-archive-phases-12.md) 与 [收口记录](../design/governance/2026-11-23-phase12-closure.md)。

## 阶段 13: 可观测性规模化与运维闭环（2026-11-23 收口）

_目标：把阶段 12 的登录事件推进到可持续运行——索引、数据库侧聚合、多方言清理、发布门禁收敛与回归基座补齐。_

- **M1 登录事件 IP 索引**：`varchar(45)` 列类型、`(ip, created_at)` 索引与筛选口径（已闭环）。
- **M2 统计与热力图方言聚合**：`dailyTrend` 与热力图改为方言 SQL 聚合，响应与时区不变（已闭环）。
- **M3 运维脚本与发布门禁**：多方言清理脚本、`docker-publish` 重建门禁、3 条 medium 依赖收敛（已闭环）。
- **M4 回归基线补充**：1440 热力图基线与可信设备非空态基线（已闭环）。
- **M5 文档与阶段收口**：口径同步、全量门禁、归档（已闭环）。

> 5 大条目 / 13 小条目全部交付；里程碑与未覆盖边界见 [roadmap-phases-13](./archive/roadmap-phases-13.md)，阶段正文见 [todo-archive-phases-13](./archive/todo-archive-phases-13.md)，收口记录见 [2026-11-23-phase13-closure](../design/governance/2026-11-23-phase13-closure.md)。

## 阶段 14: 国际化门禁与前端健壮性（2026-11-26 收口）

_目标：把 i18n 从「5 语可用」推进到「未启用语言也有门禁」，并收敛前端错误处理、类型逃逸、样式门禁与两处布局缺陷。_

- **M1 i18n 门禁与产物**：未启用语言同构门禁、语言包产物过滤。
- **M2 台账与多语言链接**：译文台账消费方、内部链接 `localePath`。
- **M3 i18n 视觉回归**：ja / ko 窄屏基线与长语言窄容器用例。
- **M4 前端健壮性与样式门禁**：非 Admin 失败处理、Admin 类型收紧、stylelint 覆盖 `styles/`。
- **M5 Admin 日志页 1440 布局**：容器内滚动 / 宽度收敛与无溢出断言。
- **M6 移动端安全页会话表**：卡片式会话项与移动端基线。
- **M7 文档与阶段收口**：口径同步、全量门禁、归档。
- **M8 验证码可选配置修复（插队，2026-11-25 授权并闭环）**：4 条流程按启用状态放宽 captcha 解析。

> 8 大条目 / 16 小条目全部交付；里程碑与未覆盖边界见 [roadmap-phases-14](./archive/roadmap-phases-14.md)，阶段正文见 [todo-archive-phases-14](./archive/todo-archive-phases-14.md)，范围与决策 D33–D44 见 [阶段 14 范围登记](../design/governance/2026-11-24-phase14-registration.md)，收口记录见 [2026-11-26-phase14-closure](../design/governance/2026-11-26-phase14-closure.md)。

## 阶段 15: 认证移动端可用性（2026-11-27 收口）

> 5 大条目 / 12 小条目全部交付；里程碑与未覆盖边界见 [roadmap-phases-15](./archive/roadmap-phases-15.md)，阶段正文见 [todo-archive-phases-15](./archive/todo-archive-phases-15.md)，范围与决策 D45–D51 见 [阶段 15 范围登记](../design/governance/2026-11-26-phase15-registration.md)，收口记录见 [2026-11-27-phase15-closure](../design/governance/2026-11-27-phase15-closure.md)。

## 阶段 16: 平板收尾与 Admin 移动端可访问性（2026-11-28 收口）

_目标：把 ≤768 的平板修复扩到 ≤1024，补 1024 横向基线，接入 SSO 暗色，并收敛 Admin 移动端导航的可访问性与首帧体验。_

- **M1 平板断点收尾**：登录 Tab 3 列与右侧廊道扩到 ≤1024，769 / 800 / 1024 断言。
- **M2 1024 横向视觉矩阵**：login / register / security / admin-users 4 张浅色基线。
- **M3 SSO 暗色主题**：接入既有暗色 token，390 / 768 暗色基线与断言。
- **M4 Admin 导航可访问性与首帧**：aria-label、CSS-first 首帧、参考态漂移登记与就绪判定。
- **M5 文档与阶段收口**：口径同步与归档。

> 5 大条目 / 10 小条目；范围、决策 D52–D58 与不做边界见 [阶段 16 范围登记](../design/governance/2026-11-27-phase16-registration.md)，条目明细见 [todo-archive-phases-16](./archive/todo-archive-phases-16.md)。

## 阶段 21: 组件库升级与工程门禁收口（已完成，2026-11-30 归档）

_目标：升级 caomei-ui 1.5.0 并回收 1.4.0 期间的 Button 根节点规避；把项目封装器纳入站内路径门禁、把破坏性提交纪律落成机检；补齐 i18n 台账与仓库治理缺口。_

- **M1 caomei-ui 1.5.0 升级与规避回收**：精确锁定 1.5.0，删除 11 个文件的根节点规避，长语言改 `wrap`，视觉基线全量重采 140 张。
- **M2 站内跳转封装器门禁覆盖**：新增 `wrapper-literal` 第 9 类写法，2FA 挑战回跳补 `localePath`。
- **M3 提交纪律机检与技能同步**：`commit-msg` 破坏性提交 warning 机检，技能副本删除 `--no-verify`；`AGENTS.md` 对齐待用户授权。
- **M4 i18n 台账与仓库治理补强**：台账三字段必填，`message-catalog` 改读磁盘，TODO-to-Issue 忽略文档性来源并关闭 #750，阶段 20 复审残留清零。
- **M5 阶段收口**：归档、索引、roadmap 与 backlog 清理。

> 5 大条目 / 14 小条目（13 闭环，M3.3 待授权）；范围、决策 D79–D88 见 [阶段 21 范围登记](../design/governance/2026-11-29-phase21-registration.md)，交付摘要见 [阶段 21 里程碑](./archive/roadmap-phases-21.md)。

## 阶段 22: 依赖升级与可视化质量治理（已完成，2026-11-30 归档）

_目标：把 better-auth 三包升到 1.7.29 并回归认证链路；把阈值内的视觉漂移做成可感知断言；补 Admin 页面深度覆盖与核心页视觉矩阵。_

- **M1 better-auth 1.7.29 三包升级与认证链路回归**：三包同批升级、override 收敛、sso 契约测试扩展、4 条行为回归与升级记录。
- **M2 视觉漂移可感知体系**：token 计算样式断言（逐通道精确比较）、全量重采记录脚本、reader / admin 预算与允许清单。
- **M3 Admin 页面深度覆盖与覆盖率分母**：两页挂载测试与选择合并纯函数、关键页面分母守卫、覆盖数非回归、报告与基线更新。
- **M4 核心页视觉矩阵补位**：security / change-password 768 与 1024 双主题、登录错误态与复制 Toast。
- **M5 阶段收口**：归档、索引、roadmap 与 backlog 清理。

> 5 大条目 / 12 小条目全部闭环；范围、决策 D89–D96 见 [阶段 22 范围登记](../design/governance/2026-11-30-phase22-registration.md)，交付摘要见 [阶段 22 里程碑](./archive/roadmap-phases-22.md)，收口记录见 [阶段 22 收口记录](../design/governance/2026-11-30-phase22-closure.md)。

## 阶段 23: 依赖与 CI 供应链治理（已完成，2026-12-01 归档）

> 2026-12-01 收口：6 大条目 / 15 小条目，5 条闭环、M3 阻塞（PR #754 draft）。范围、决策 D97–D105 见 [阶段 23 范围登记](../design/governance/2026-12-01-phase23-registration.md)，交付摘要见 [阶段 23 里程碑](./archive/roadmap-phases-23.md) 与 [阶段正文](./archive/todo-archive-phases-23.md)，收口记录见 [阶段 23 收口记录](../design/governance/2026-12-01-phase23-closure.md)。

_目标：把「Dependabot 自动合并 → master 门禁失效」的根因与同类风险一次收口——渲染环境与包版本联动、自动合并分级与失败即停、两个在途依赖 PR 的迁移结论、Actions 供应链钉定、锁文件元数据对齐。_

- **M1 Playwright 版本联动与事故收口**：已闭环——回退 1.65.0、镜像 / 包 / `playwright-core` 三件同版本守卫、升级与回滚流程口径。
- **M2 Dependabot 自动合并与分组治理**：已闭环——视觉门禁进入合并判定、工具链与 Actions 改人工、失败即停与回滚口径。
- **M3 Nuxt 4.7.0 升级跟进**：已阻塞——根因定位并迁移 9 个 spec，余 3 个 stub 断言转 PR #754 draft。
- **M4 Vite 8.4.0 与锁文件解析对齐**：已闭环——覆盖率差额归因为 JSON 计数口径，锁文件补丁冲突收口。
- **M5 GitHub Actions 供应链钉定**：已闭环——8 个写权限 workflow 钉 SHA + 机检接入 Test。
- **M6 阶段收口**：已闭环——归档、索引、roadmap 与 backlog 清理。

## 阶段 24: 依赖收敛、Nuxt 4.7 迁移与覆盖补位（已闭环，2026-12-02）

_目标：把三条在途依赖 PR（nuxt 4.7 / vite 8.4 / playwright 工具链）一次收敛，覆盖率口径改到可复算，补齐 Admin OAuth 对话框、长表单滚动区与改绑确认页三条覆盖缺口，并清掉 Mergify 机检与 `AGENTS.md` 两笔治理债。_

- **M1 覆盖率口径与基线对齐**：排除 JSON 模块、重算基线、口径入规范（阻塞后续合并的先决条件）。
- **M2 Nuxt 4.7.0 迁移收尾**：rebase 解冲突、3 个 spec 改 DOM 断言、PR #754 合并与冒烟。
- **M3 Vite 8.4.0 合并与回归**：新口径复测、PR #771 结论（Nuxt 4.7 已带 Vite 8.4 时直接关闭）。
- **M4 Playwright 1.65.1 与视觉基线重采**：包 / core / 镜像三件同批，415 条基线重采与逐项归因（409 + M5 新增 6）。
- **M5 测试与视觉覆盖补位**：Admin OAuth 三对话框测试、SSO 长表单滚动区、改绑确认页基线。
- **M6 治理收尾与阶段收口**：Mergify check 名机检、`AGENTS.md` §7.3 / §7.3.4 对齐、归档收口。

> 6 大条目 / 15 小条目；范围、决策 D106–D112 与证据见 [阶段 24 范围登记](../design/governance/2026-12-01-phase24-registration.md)；里程碑见 [roadmap-phases-24](./archive/roadmap-phases-24.md)，收口记录见 [2026-12-02-phase24-closure](../design/governance/2026-12-02-phase24-closure.md)。

## 阶段 25: 安全凭据与 OAuth 边界收口（已闭环，2026-12-02）

_目标：管理端不再下发会话 bearer 凭据；OAuth 重定向地址从「拒绝新增」推进到「存量可盘点、可迁移」；补齐回环开发开关与微博 `emailVerified` 两条边界判定；收敛三条可修复依赖告警；为阶段外安全整改补可追溯记录。_

- **M1 管理端会话凭据收敛**：按会话 ID 撤销、移除 token 下发、撤销失效一致性验证。
- **M2 OAuth fragment 存量数据卫生**：只读盘点脚本、管理端警示、迁移手册与通知模板。
- **M3 OAuth 校验与登录语义**：逗号 / 空串缺陷、回环开发开关（默认关闭）、微博 `emailVerified` 核验。
- **M4 依赖安全告警收敛**：terser / fast-xml-parser / node-forge 升级，`tar` 豁免到期复核。
- **M5 整改留痕与阶段收口**：阶段外安全整改记录、结论同步、归档收口。

> 5 大条目 / 14 小条目；范围、决策 D113–D119 与证据见 [阶段 25 范围登记](../design/governance/2026-12-02-phase25-registration.md)；里程碑见 [roadmap-phases-25](./archive/roadmap-phases-25.md)，收口记录见 [2026-12-02-phase25-closure](../design/governance/2026-12-02-phase25-closure.md)。

## 阶段 26: caomei-ui 高级组件替换与依赖收敛（已闭环，2026-12-03）

_目标：把 Admin 趋势图与 2FA 绑定二维码迁到 `CaomeiChart` / `CaomeiQRCode`，先建可复算视觉基线，再移除 `chart.js` / `qrcode` 直接依赖并收敛包体。_

- **M1 迁移前视觉基线**：趋势图固定数据基线、2FA 二维码基线（含降级路径）。
- **M2 图表迁移**：ECharts option 适配、组件替换、按需接入与包体、单测与视觉回归。
- **M3 二维码迁移与依赖清理**：`CaomeiQRCode` 替换、依赖与工具函数清理、扫码可用性。
- **M4 阶段收口**：依赖守卫、文档同步、归档与收口记录。

> 4 大条目 / 10 小条目；范围、决策 D120–D124 与证据见 [阶段 26 范围登记](../design/governance/2026-12-02-phase26-registration.md)；里程碑见 [roadmap-phases-26](./archive/roadmap-phases-26.md)，收口记录见 [2026-12-03-phase26-closure](../design/governance/2026-12-03-phase26-closure.md)。

## 阶段 27: 认证内核拆分与管理端体验收口（已闭环，2026-12-04）

> 4 大条目 / 13 小条目全部交付；范围、决策 D125–D131 与证据见 [阶段 27 范围登记](../design/governance/2026-12-03-phase27-registration.md)，里程碑与未覆盖边界见 [roadmap-phases-27](./archive/roadmap-phases-27.md)，阶段正文见 [todo-archive-phases-27](./archive/todo-archive-phases-27.md)，收口记录见 [2026-12-04-phase27-closure](../design/governance/2026-12-04-phase27-closure.md)。

## 阶段 28: 认证安全与质量收尾（已闭环，2026-12-04）

> 5 大条目 / 11 小条目全部交付；范围、决策 D132–D137 与证据见 [阶段 28 范围登记](../design/governance/2026-12-04-phase28-registration.md)，里程碑与未覆盖边界见 [roadmap-phases-28](./archive/roadmap-phases-28.md)，阶段正文见 [todo-archive-phases-28](./archive/todo-archive-phases-28.md)，收口记录见 [2026-12-04-phase28-closure](../design/governance/2026-12-04-phase28-closure.md)。

## 阶段 29: UI 设计审计修复（已闭环，2026-12-05）

_目标：关闭 2026-12-04 UI 设计审计的全部 9 条 blocker 与 18 条 warning；把主题选择、对比度、正文节奏、表单语义、长文案与可达性收敛到可复用 token / 组件契约。_

- **M1 主题与排版 token**：主题选择优先级、`color-scheme`、对比度 token、正文节奏、主题细节。
- **M2 表单语义与交互**：必填语义、autocomplete / type、提交后聚焦首个错误、触控与标签。
- **M3 长文案与响应式**：安全页动作按钮、SSO 长文案、`100dvh`、页脚触控。
- **M4 标题、字号与动效**：标题层级、字号档位、过渡与 reduced motion。
- **M5 阶段收口**：全量门禁、两次视觉基线重采、文档与归档。

> 4 大条目 / 15 小条目；范围与决策 D138–D152 见 [阶段 29 范围登记](../design/governance/2026-12-05-phase29-registration.md)，交付摘要见 [roadmap-phases-29](./archive/roadmap-phases-29.md)，阶段正文见 [todo-archive-phases-29](./archive/todo-archive-phases-29.md)，收口记录见 [2026-12-05-phase29-closure](../design/governance/2026-12-05-phase29-closure.md)。7 条 suggest 登记 [backlog §3.4](./backlog.md#34-ui-与主题)。

## 阶段 30: 组件库 1.6.0 升级与 UI 精致度收口（已闭环，2026-12-06）

_目标：caomei-ui 精确升级到 1.6.0，完成 Chart 内核注入与消费方适配；收口阶段 29 的 7 条 UI suggest；以视觉基线重采与逐项归因完成收口。_

- **M1 依赖升级与消费方适配**：1.6.0 精确锁定、消费方变化核对、workaround 回收、兼容性与包体。
- **M2 Chart 内核契约**：`kernel={ VChart }` + `vue-echarts/style.css`、运行期注册、契约与视觉用例。
- **M3 UI suggest 收口**：S01 标点、S02 嵌套边框、S04 视觉矩阵、S05 等宽数字、S06 滚动链、S07 字体栈；S03 随 1.6.0。
- **M4 视觉基线重采与收口**：基线重采与归因、全量门禁、文档与归档。

> 4 大条目 / 14 小条目；范围与决策 D153–D160 见 [阶段 30 范围登记](../design/governance/2026-12-06-phase30-registration.md)，交付摘要见 [roadmap-phases-30](./archive/roadmap-phases-30.md)，阶段正文见 [todo-archive-phases-30](./archive/todo-archive-phases-30.md)，收口记录见 [2026-12-06-phase30-closure](../design/governance/2026-12-06-phase30-closure.md)。阶段外义务：认证面全量安全审计仍为 `open`，需在 2026-12-09 前后单独安排。

## 阶段 31: 认证面安全审计与凭据写回收口（已收口 2026-12-07）

_目标：完成认证面全量 deep 安全审计并关闭 `lastSecurityAuditStatus=open`；修复 SSO 凭据打码值回写；复核并续期 tar 豁免。_

- **M1 认证面 deep 安全审计**：威胁模型与检查表、执行取证、findings 处置。
- **M2 SSO 凭据写回修复**：后端打码/空值不覆盖、显式清除、前端与测试。
- **M3 安全告警豁免复核**：tar high 续期、medium 告警处置、发布门禁证据。
- **M4 阶段收口**：全量门禁、归档与状态更新（`AGENTS.md` 需用户授权）。

> 4 大条目 / 11 小条目；范围与决策 D161–D164 见 [阶段 31 范围登记](../design/governance/2026-12-07-phase31-registration.md)，交付摘要见 [roadmap-phases-31](./archive/roadmap-phases-31.md)，阶段正文见 [todo-archive-phases-31](./archive/todo-archive-phases-31.md)，收口记录见 [2026-12-07-phase31-closure](../design/governance/2026-12-07-phase31-closure.md)。`lastSecurityAuditStatus` 已转为 `verified`。

## 阶段 40: UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）（已登记，未开始，2026-12-17）

_目标：将 UI 语言面从 13 语启用扩到 17 语全部启用——把阶段 38 以停用占位骨架登记的 it-IT / nl-NL / pl-PL / th-TH 4 语按「语言 × 6 模块」三批翻译（每语 18 模块 / 1810 键），以 `ui-ready`（不索引）启用并登记 provenance；完成 17 语就绪度与 4 新语 390 / 1440 溢出 / noindex 验收。不改默认语言、SEO 索引口径、认证端点、路由前缀、部署配置与 `AGENTS.md`；不做母语审校 / `seo-ready`、不新增像素基线、不做阿拉伯语 / 印地语 / RTL、不做文档站英文长期边界与旧质量与安全候选 5 项。_

- **M1 it-IT 翻译与启用**：core / business / admin 三批 18 模块，启用并登记 provenance。
- **M2 nl-NL 翻译与启用**：同上。
- **M3 pl-PL 翻译与启用**：同上。
- **M4 th-TH 翻译与启用**：同上；完成后 17 语全部启用。
- **M5 就绪度与收口**：17 语就绪度与 4 新语 390 / 1440 溢出 / noindex 断言；全量门禁与 CI；归档与状态同步。

> 5 大条目 / 15 小条目；范围、决策 D224–D232 与证据见 [阶段 40 范围登记](../design/governance/2026-12-17-phase40-registration.md)，阶段正文见 [todo.md](./todo.md)。后续未授权方向：母语审校 / `seo-ready` → 英文文档长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap）→ 旧质量与安全候选 5 项；旧质量与安全候选组合见 [backlog §4.1](./backlog.md#41-候选组合状态未授权)。

## 后续方向（未授权）

以下方向不属于当前阶段，作为中长期方向保留；候选详情与触发条件见 [backlog.md](./backlog.md)。未授权方向不构成启动授权。

### 开发者生态与集成优化

- 轻量化 Web / Node.js SDK。
- 文档中心自动化、API Playground。
- 插件 / 钩子系统。
- 飞书、企业微信、钉钉等国内办公场景社交登录。

> 候选详情见 [backlog §2.7](./backlog.md#27-开发者生态长期方向)。

### 安全增强与智能化管理

- 风险管控体系（地理位置 / 设备指纹）。
- 安全告警系统（异地登录、高频失败、异常 IP）。
- 高级审计日志（CSV / JSON 导出，SOC2 / ISO27001）。

> 候选详情见 [backlog §2.8](./backlog.md#28-安全增强长期方向)。

### 企业级特性与 SaaS

- 多租户 SaaS。
- 组织 / 部门管理、权限委派。
- LDAP / AD 集成。

> 候选详情见 [backlog §2.9](./backlog.md#29-企业级特性长期方向)。

### 移动端与认证可用性

- 认证移动端首屏、悬浮控件遮挡、OAuth 入口语言与个人中心操作行已上收阶段 15；OAuth web http 回环已上收阶段 25 M3.2；剩余候选（Admin 数据表卡片化、`/sso-login` 暗色主题）见 backlog。

> 候选详情见 [backlog §3.5](./backlog.md#35-移动端与认证可用性)，阶段 15 范围见 [阶段 15 范围登记](../design/governance/2026-11-26-phase15-registration.md)。

### 国际化与文档

- **UI 语言面后续**：阶段 40 完成后 17 码全部以 `ui-ready`（不索引）启用；后续的母语审校 / `seo-ready` 升级、sitemap / hreflang 接入与新增语种 / RTL（阿拉伯语 / 印地语需 caomei-ui 先补语言与 RTL）待另行评估立项。
- **英文文档长期边界**：文档站维持 zh-CN + en-US 双语；英文文档优化已于 2026-12-17 随阶段 39 收口（37 页英文文档与 en-US 导航 / 台账）；`deployment/integrations/` 5 篇与 hreflang / sitemap 为可选后续；design / plan / standards / archive / development 保持中文单语。

> 候选详情见 [阶段 40 范围登记](../design/governance/2026-12-17-phase40-registration.md) 与 [backlog §3.2](./backlog.md#32-质量与测试)；阶段 39 交付见 [roadmap-phases-39](./archive/roadmap-phases-39.md)。

---

## 跨阶段候选方向（未授权）

- **Admin 登录事件与热力图**：事件类型数据源（登录事件日志）与热力图保留候选，见 [backlog §2.4](./backlog.md#24-admin-日志登录事件与热力图)。

---

## 里程碑时间线

```text
阶段 1（主体完成，暂停）
        │
        ▼
阶段 2（已完成 2026-11-06）：安全收口 + 迁移预备
        │  M1 安全 → M2 Zod → M3 覆盖率 → M4 caomei-ui 预备 → M5 i18n 预备
        ▼
阶段 3（已收口 2026-11-09）：caomei-ui P2–P3 + i18n 非组件面（+ M0 发布链路插队）
        │  M0 原生多架构 → M1 准备 → M2 登录页 → M3 认证入口 → M4 个人/安全/OAuth/SSO → M5 i18n 前置 → M6 收口
        ▼
阶段 4（已完成 2026-11-14）：caomei-ui P4 Admin 与 P5 单库收尾
        │  P4 基座 → Admin 页面 → P4 收口 → P5 卸载 PrimeVue
        ▼
阶段 5（已收口 2026-11-16）：i18n 全量落地与体验收口
        │  基座 1.3.0 → 模块化 / 门禁 → 页面文案 → Admin → 邮件 / API → SEO → 收口
        ▼
阶段 6（已收口 2026-11-17）：质量门禁 + Admin 错误面（A 批）→ 体验与性能（B 批）
        │  A：门禁 / 错误面 / 展示口径 → M9 检查点 → B：时区 / 注册控制 / 性能 / 筛选 / Demo → M18 收口
        ▼
阶段 7（2026-11-17 收口）：质量与测试基建
        │  stylelint 18 / 文件规模门禁 → 平板基线 / 固定时钟口径 → Admin 失败反馈 → 覆盖率 → 收口
        ▼
阶段 8（已收口 2026-11-19）：国际化 5 语推广（10 语架构）
        │  Registry 10 码 → caomei 桥接 → zh-TW / ja-JP / ko-KR 语言包 → 视觉与收口
        ▼
阶段 9（已收口 2026-11-20）：账号找回与 2FA 边界治理（阶段 0–1 + 管理员协助恢复）
        │  审计与失败用例 → 假通道修复 → 管理员协助恢复（改绑→确认→强制重置）→ 收口
        ▼
阶段 10（已收口 2026-11-21）：用户侧替代证明（恢复码 / 已验证手机 / 冷静期）
        │  恢复码基座 → 替代证明与改邮箱 → 冷静期与生效 → 自助设密码 → 界面与收口
        ▼
阶段 11（已收口 2026-11-21）：2FA 覆盖收紧与登录通道闭环
        │  通道矩阵与挑战基座 → OTP / 验证码 / 链接自动登录 / 魔法链接 → 社交 / SSO（含共享回调）→ 恢复与审计边界 → 界面与收口
        ▼
阶段 12（已收口 2026-11-23）：安全可观测性与会话治理
        │  登录事件基座 → Admin 事件查询 / 统计 → 热力图 → 可信设备与会话治理 → 隐私 / 门禁 / 收口
        ▼
阶段 13（已收口 2026-11-23）：可观测性规模化与运维闭环
        │  IP 索引 → 方言聚合 → 多方言清理 / 发布门禁 / 依赖收敛 → 回归基线 → 收口
        ▼
阶段 14（2026-11-26 收口）：国际化门禁与前端健壮性
        │  i18n 门禁 / 产物过滤 → 台账与链接 → 窄屏视觉 → 前端健壮性 → 两处布局 → 验证码可选 → 收口
        ▼
阶段 15（2026-11-27 收口）：认证移动端可用性
        ▼
阶段 16（2026-11-28 收口）：平板收尾与 Admin 移动端可访问性
        ▼
阶段 17（2026-11-28 收口）：认证配置与服务端校验正确性
        ▼
阶段 18（2026-11-28 收口）：测试稳定性与质量门禁夯实
        ▼
阶段 19（2026-11-28 收口）：OAuth 客户端 PKCE 可配置化
        ▼
阶段 20（2026-11-29 收口）：站内路径收敛、i18n 结构占位与 OAuth 回环文档
        ▼
阶段 21（2026-11-30 收口）：组件库升级与工程门禁收口
        ▼
阶段 22（2026-11-30 收口）：依赖升级与可视化质量治理
        ▼
阶段 23（2026-12-01 收口）：依赖与 CI 供应链治理
        ▼
阶段 24（2026-12-02 收口）：依赖收敛、Nuxt 4.7 迁移与覆盖补位
        │  覆盖率口径 → Nuxt 4.7 收尾 → Vite 8.4 → Playwright 升级与基线重采 → 覆盖补位 → 治理收口
        ▼
阶段 25（2026-12-02 收口）：安全凭据与 OAuth 边界收口
        │  会话凭据 → fragment 数据卫生 → OAuth 校验与登录语义 → 依赖告警 → 整改留痕与收口
        ▼
阶段 26（2026-12-03 收口）：caomei-ui 高级组件替换与依赖收敛
        │  视觉基线 → 图表迁移 → 二维码迁移与依赖清理 → 依赖守卫与收口
        ▼
阶段 27（2026-12-04 收口）：认证内核拆分与管理端体验收口
        │  认证内核拆分 → 会话列表收尾 → 体验与文档 → DataTable 排序口径
        ▼
阶段 28（2026-12-04 收口）：认证安全与质量收尾
        │  SSO 脱敏 → 会话安全边界 → DataTable 守卫 → 社交 scope → 收口
        ▼
阶段 29（2026-12-05 收口）：UI 设计审计修复
        │  主题与排版 token → 表单语义 → 长文案与响应式 → 标题 / 字号 / 动效 → 收口
        ▼
阶段 30（2026-12-06 收口）：组件库 1.6.0 升级与 UI 精致度收口
        │  依赖升级与消费方适配 → Chart 内核契约 → S01–S07 → 视觉重采与收口
        ▼
阶段 31（2026-12-07 收口）：认证面安全审计与凭据写回收口
        │  认证面 deep 审计 → SSO 凭据写回 → 告警豁免复核 → 收口
        ▼
阶段 32（2026-12-08 收口）：文档国际化首期
        │  双语结构与门禁 → 英文 README → 英文部署 7 篇 → 英文使用 8 篇 → 收口
        ▼
阶段 33（2026-12-09 收口）：i18n 回调修复与语言面治理
        │  回调语言修复 → 门禁与回归 → 收口
        ▼
阶段 34（2026-12-12 收口）：文档站质量收口与 i18n 语言面收尾
        │  文档死链与门禁 → 渲染 / 命令口径 → i18n 代码 → 翻译流水线 → es-ES → 收口
        ▼
阶段 35（2026-12-12 收口）：文档站 i18n 路径统一与 fr-FR / de-DE 翻译
        │  目录 / 前缀迁移 → fr-FR → de-DE → 8 语就绪度 → 收口
        ▼
阶段 36（2026-12-13 收口）：10 语收尾（ru-RU / pt-BR）
        │  ru-RU → pt-BR → 10 语就绪度 → 收口
        ▼
阶段 37（2026-12-14 收口）：文档前门与任务分层
        │  前门 → 导航 → 长页最短路径 → 合同与门禁 → 收口
        ▼
阶段 38（2026-12-15 收口）：UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径
        │  基座与译前口径 → id-ID → vi-VN → tr-TR → 就绪度与收口
        ▼
阶段 39（2026-12-17 收口）：英文文档优化（文档国际化第 2 期）
        │  英文待同步 → login-config 基础 / 社交 → api → 英文站接入 → 收口
        ▼
阶段 40（已登记，未开始，2026-12-17）：UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）
        │  it-IT → nl-NL → pl-PL → th-TH → 就绪度与收口
        ▼
后续方向（未授权）：母语审校 / 英文长期边界 / 安全增强 / 开发者生态 / 企业级
        │
        └─ 候选详情：backlog.md
```

---

> 路线图会根据项目进展和社区反馈定期更新（建议每季度回顾一次）。阶段登记与归档规则以 [规划规范](../standards/planning.md) 为准。
