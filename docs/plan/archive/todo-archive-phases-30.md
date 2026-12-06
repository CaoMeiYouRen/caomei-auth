# 阶段 30 归档：组件库 1.6.0 升级与 UI 精致度收口

> 归档日期：2026-12-06；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-30](./roadmap-phases-30.md)，收口记录见 [2026-12-06-phase30-closure](../../design/governance/2026-12-06-phase30-closure.md)。

- **阶段**：阶段 30「组件库 1.6.0 升级与 UI 精致度收口」/ 2026-12-06 经用户明确选择立项（D153–D160）→ 2026-12-06 收口
- **大条目**：M1 依赖升级与消费方适配（已闭环）/ M2 Chart 内核契约（已闭环）/ M3 UI suggest 收口（已闭环）/ M4 视觉基线重采与收口（已闭环）
- **提交清单**：M1 `484380b`、`37a8a83`；M2 `86a4219`；M3 `e599188`、`c5bf7bc`、`31a081d`；M4 `a97f2c6`、`c4da9be`、`f5bbf65`；工程 / 规划 `3cdaaee`、`4ee9014`、`620d827`、`6521e9b`、`348fd88`、`9307a51`；收口提交单列
- **质量门**：`test`（271 文件 / 2003 用例）、`test:coverage`（statements 79.69% / branches 68.11% / functions 72.9% / lines 79.85%）、`test:visual` 首轮 437/438（ko-KR 页面加载超时），ko-KR 单条复跑通过；`lint` / `lint:css` / `typecheck` / `build` / `migration:check-budget`（入口 CSS +6.37%，上限 +10%）/ `i18n:check` / `ai:check` / `docs:anchors` / `planning:check` / `lint:duplicate` 全部通过
- **Review Gate**：M1.1 R1 Pass；M1.2 R1 Pass；M1.3 R1 Pass；M2.1 R1 条件 Pass（M4.1 R1 画布断言复核）；M2.2 R1 条件 Pass（M4.1 R1 复核）；M2.3 R1 条件 Pass（M4.1 R1 复核）；M3.1 R1 Reject（引号断言回归）→ R2 Pass；M3.2 R1 Pass；M3.3 R1 Reject（缺基线）→ R2 Pass；M3.4 R1 Pass；M3.5 R1 Pass；M3.6 R1 Reject（S07 覆盖失效）→ R2 Pass；M4.1 R1 Pass；M4.2 R1 Reject → R2 Reject（链接 / 清单 / 数字）→ R3 Reject（M3 编号错位）→ R4 Pass
- **未覆盖边界**：S01 的数字 / 单位不换行空格显式 `deferred`；S02 以抽样核对关闭、无逐页截图；视觉唯一失败为环境超时（已复跑）；认证面全量 `deep` 安全审计仍 `open`（阶段外义务，2026-12-09 前后）

---

## 阶段 30：组件库 1.6.0 升级与 UI 精致度收口

_目标：将 caomei-ui 精确升级到 1.6.0，完成 Chart 内核注入与消费方适配；收口阶段 29 的 7 条 UI suggest；以两次视觉基线重采与逐项归因完成收口。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 依赖升级与消费方适配 | 3/3 | 已闭环 | `484380b`、`37a8a83` | M1.1 R1 Pass；M1.2 R1 Pass；M1.3 R1 Pass | 3 → 3 |
| M2 Chart 内核契约 | 3/3 | 已闭环 | `86a4219` | M2.1 R1 条件 Pass（M4.1 R1 复核）；M2.2 R1 条件 Pass（M4.1 R1 复核）；M2.3 R1 条件 Pass（M4.1 R1 复核） | 3 → 3 |
| M3 UI suggest 收口 | 6/6 | 已闭环（S01 部分） | `e599188`、`c5bf7bc`、`31a081d` | M3.1（S01）R1 Reject → R2 Pass；M3.2（S02）R1 Pass；M3.3（S04）R1 Reject → R2 Pass；M3.4（S05）R1 Pass；M3.5（S06）R1 Pass；M3.6（S07）R1 Reject → R2 Pass | 6 → 6 |
| M4 视觉基线重采与收口 | 2/2 | 已闭环 | `a97f2c6`、`c4da9be`、`f5bbf65` | M4.1 R1 Pass（437/438 + 单条复跑）；M4.2 R1 Reject → R2 Reject → R3 Reject（M3 编号错位）→ R4 Pass | 2 → 2 |

- **执行顺序**：M1 → M2 → M3 → M4；M2 在 M1 后、M3 前，Chart 视觉用例先通过；M3.3 视觉矩阵先于 M3.1 / M3.2 / M3.6 的最终截图复核。
- **不做范围**：1.6.0 新增 11 个组件、SSO 凭据回写、Jenkins / Cloudflare、Admin 数据表卡片化、日志 userId 过滤、文档国际化、10 语翻译、依赖 major 迁移（见 [阶段 30 登记](../../design/governance/2026-12-06-phase30-registration.md) §7）。
- **阶段外义务**：`lastSecurityAuditStatus=open` 仍保留；认证面全量 `deep` 安全审计需在 2026-12-09 前后单独安排，不由本阶段关闭。

### M1 依赖升级与消费方适配

#### M1.1 版本、锁文件与最小发布年龄

- 目标：`caomei-ui` 精确升级到 1.6.0，更新 `minimumReleaseAgeExclude`，记录 registry 时间与 lockfile 归因。
- 验收标准：`package.json` 精确为 `1.6.0`；`pnpm install --frozen-lockfile` 可解析；锁文件只含预期变更；peer / engine 满足。
- 交付物：`package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`。
- 依赖：无。

#### M1.2 消费方可见变化与 workaround 回收

- 目标：逐条核对 Button 行高 1.25、8 处必需面边框、DatePicker / 时间字段、DataTable 命中区与未使用组件；删除 `social-accounts.vue` 的局部行高 workaround。
- 验收标准：每条变化有“受影响 / 不受影响”结论；S03 关闭；不迁移新增组件。
- 交付物：`components/profile/social-accounts.vue`、相关样式 / 组件、`docs/design/governance/2026-12-XX-caomei-ui-1.6.0-upgrade.md`。
- 依赖：M1.1。

#### M1.3 兼容性、构建与包体

- 目标：验证 vue / echarts / vue-echarts / @nuxt/kit peer 兼容，新增 `@formkit/drag-and-drop` 与 reka-ui 2.12 的实际影响，完成 build 与包体预算。
- 验收标准：`pnpm typecheck` / `build` / `migration:check-budget` 通过；图表依赖守卫不变；无可解释的包体增长。
- 交付物：必要的契约测试、升级记录与包体归因。
- 依赖：M1.1、M1.2。

### M2 Chart 内核契约

#### M2.1 Chart kernel 注入

- 目标：`CaomeiChart` 传入 `kernel={VChart}`，引入 `vue-echarts/style.css`，保留按需注册。
- 验收标准：趋势图正常渲染，不出现「内核不可用」占位；SSR / 首帧不挂载未就绪图表。
- 交付物：`components/admin/logs/trend-chart.vue`、相关运行时文件。
- 依赖：M1.1。

#### M2.2 运行期注册与按需加载

- 目标：确认 `ensureTrendChartRuntime()` 与 kernel 注入不重复加载 echarts；失败路径可重试且不缓存失败。
- 验收标准：源码不整包 import `echarts`；运行时只注册折线图所需模块；失败时显示占位并记录错误。
- 交付物：`components/admin/logs/trend-chart-runtime.ts`、相关单测。
- 依赖：M2.1。

#### M2.3 Chart 契约测试与视觉

- 目标：用契约测试锁定 kernel / CSS / 依赖形态，用 `admin-trend-chart` 视觉用例覆盖主题与视口。
- 验收标准：移除 kernel 或样式时契约失败；视觉用例通过。
- 交付物：`tests/unit/scripts/chart-dependencies-contract.spec.ts`、`tests/visual/baseline/admin-trend-chart.visual.spec.ts`。
- 依赖：M2.1、M2.2。

### M3 UI suggest 收口

#### M3.1 S01 标点与排版

- 目标：统一 `…`、中文引号与数字 / 单位不换行空格，只处理审计列出的页面。
- 验收标准：目标页面文案与排版一致；无全站无边界替换；`lint:i18n` / `lint:md:check` 通过。
- 交付物：受影响页面、组件与语言包。
- 依赖：M1。

#### M3.2 S02 嵌套边框收敛

- 目标：卡片与表格优先用间距 / 背景分组，减少三层以上嵌套边框。
- 验收标准：受影响页面层级仍清晰；不引入低对比度或新的视觉回归。
- 交付物：`styles/*`、相关卡片 / 表格组件。
- 依赖：M1。

#### M3.3 S04 视觉矩阵显式主题交叉

- 目标：把「显式 light + 系统 dark」「显式 dark + 系统 light」加入视觉矩阵。
- 验收标准：矩阵可运行；显式主题优先于系统偏好；可捕获 B01 类回归。
- 交付物：视觉矩阵配置 / 用例。
- 依赖：M1。

#### M3.4 S05 数字列等宽数字

- 目标：Admin 数字列补 `font-variant-numeric: tabular-nums` 并右对齐。
- 验收标准：受影响表格数字列对齐一致；长数字不撑破列。
- 交付物：Admin 表格样式 / 组件。
- 依赖：M1。

#### M3.5 S06 弹窗滚动链

- 目标：弹窗内容容器补 `overscroll-behavior: contain`。
- 验收标准：弹窗滚动不带动背景；移动端 / 桌面端行为一致。
- 交付物：弹窗 / 抽屉样式。
- 依赖：M1。

#### M3.6 S07 全站字体栈

- 目标：补覆盖 CJK + Latin 的系统字体栈与回退，减少跨平台字形与行高漂移。
- 验收标准：zh-CN / en-US 长文案在 390 / 768 / 1440 无异常行高或裁切；不改变既有字号档位。
- 交付物：`styles/_global.scss`、`styles/_theme.scss`。
- 依赖：M3.3。

### M4 视觉基线重采与收口

#### M4.1 两次视觉基线重采与归因

- 目标：M1/M2 升级后重采一次，M3 suggest 后再次重采；按页面组归因所有差异。
- 验收标准：两次重采均有差异组归因；不存在未知整页回归；视觉门禁通过。
- 交付物：`tests/visual/__screenshots__/`、升级记录中的差异归因。
- 依赖：M1、M2、M3。

#### M4.2 全量门禁、文档与收口

- 目标：完成阶段 30 收口，关闭 S01–S07（或写明延期原因），同步文档、backlog 与归档。
- 验收标准：`lint` / `lint:css` / `typecheck` / `test` / `test:visual` / `build` / `migration:check-budget` / `i18n:check` / `docs:anchors` / `planning:check` / `ai:check` 全绿；`audit:check` 的 `lastSecurityAuditStatus=open` 作为阶段外义务保留；归档与 backlog 清理完成。
- 交付物：收口记录、归档分片、索引、roadmap、todo、backlog 与升级记录。
- 依赖：M4.1。
