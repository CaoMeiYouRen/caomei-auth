# 2026-12-06 阶段 30 收口记录：组件库 1.6.0 升级与 UI 精致度收口

> **状态**：已收口。阶段 30 于 2026-12-06 立项，同日完成 M1–M4 与全量门禁、视觉基线重采。
> **范围登记**：[2026-12-06-phase30-registration](./2026-12-06-phase30-registration.md)（D153–D160）。
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-30.md)、[里程碑](../../plan/archive/roadmap-phases-30.md)、[索引](../../plan/todo-archive.md)。
> **升级记录**：[2026-12-06-caomei-ui-1.6.0-upgrade](./2026-12-06-caomei-ui-1.6.0-upgrade.md)。

## 1. 交付结论

- `caomei-ui` 精确升级到 1.6.0；锁文件只含 `caomei-ui 1.6.0`、`reka-ui 2.12.0`、新增 `@formkit/drag-and-drop 0.9.0` 三处预期变更。
- Chart 内核改为消费方注入 `kernel={ VChart }` 并引入 `vue-echarts/style.css`，趋势图在浏览器打包下不再出现「内核不可用」占位。
- 阶段 29 的 S01–S07 收口（S01 部分）：S03 随 1.6.0 关闭，S04–S07 落地代码与视觉用例，S01 完成省略号 / 中文引号（数字单位 NBSP 部分显式 deferred 并回填 backlog），S02 抽样确认无 3 层嵌套边框。
- 页脚在 768px en-US 的横向溢出被修复；230 张既有基线重采、新增 2 条主题交叉基线，视觉 437/438，唯一 ko-KR 超时复跑通过。

## 2. 大条目交付

| 大条目 | 结果 |
| :--- | :--- |
| M1 依赖升级与消费方适配 | 1.6.0 精确锁定与 registry 核验；消费方逐条结论；删除按钮行高 workaround；build / 包体预算通过（入口 CSS +6.37%）。 |
| M2 Chart 内核契约 | `kernel` 注入 + `vue-echarts/style.css`；按需注册与失败重试保留；契约测试锁定 kernel / 样式 / 来源。 |
| M3 UI suggest 收口 | S01 标点与引号；S02 抽样结论；S03 关闭；S04 主题交叉；S05 tabular-nums；S06 滚动链；S07 字体栈。 |
| M4 视觉基线重采与收口 | 页脚换行修复；230 张既有基线重采 + 2 条 theme-cross 新增；全量门禁与归档。 |

## 3. 质量门

- `test`：271 文件 / 2003 用例通过。
- `test:coverage`：statements 79.69% / branches 68.11% / functions 72.9% / lines 79.85%。
- `test:visual`：437/438 通过；唯一失败为 ko-KR 页面加载超时（`ERR_ABORTED`），单独复跑通过，判定为环境抖动。
- `lint` / `lint:css` / `typecheck` / `build` / `migration:check-budget` / `i18n:check` / `ai:check` / `docs:anchors` / `planning:check` / `lint:duplicate` / `lint:md:check` / `audit:check` 全部通过（`audit:check` 仅保留 `lastSecurityAuditStatus=open` 预期警告）。
- 安全告警门禁未在本阶段执行（无发布动作）；`lastSecurityAuditStatus=open` 作为阶段外义务保留。

## 4. Review Gate 轮次

| 条目 | 轮次 | 结论 / 处理 |
| :--- | :--- | :--- |
| M1.1 | R1 | Pass（依赖专项）；要求 M1.1 单独提交、视觉留待 M4.1。 |
| M1.2 | R1 | Pass；修正 5 语前提、包体归因、缺失的上游变化与 Password 影响描述。 |
| M1.3 | R1 | Pass；build / 包体预算与 peer 兼容证据补齐。 |
| M2.1 | R1 条件 Pass | Chart kernel 注入与样式契约成立；条件由 M4.1 R1 画布断言复核。 |
| M2.2 | R1 条件 Pass | 运行期注册与失败重试单测有效；条件由 M4.1 R1 复核。 |
| M2.3 | R1 条件 Pass | 契约测试覆盖 kernel / 样式 / 来源；条件由 M4.1 R1 复核。 |
| M3.1（S01） | R1 Reject → R2 Pass | 引号改动致单测回归，`31a081d` 同步断言后通过；NBSP 部分 deferred 并回填 backlog。 |
| M3.2（S02） | R1 Pass | 抽样确认无 3 层嵌套边框，不引入无基线支撑改动。 |
| M3.3（S04） | R1 Reject → R2 Pass | 缺基线导致视觉门禁必红，`c4da9be` 生成 theme-cross 基线后通过。 |
| M3.4（S05） | R1 Pass | tabular-nums 与占比列右对齐。 |
| M3.5（S06） | R1 Pass | 弹窗 / 抽屉滚动链。 |
| M3.6（S07） | R1 Reject → R2 Pass | `--caomei-font-sans` 覆盖失效，`31a081d` 提高 `html:root` / `html body` 特异性。 |
| M4.1 | R1 Pass | 视觉 437/438 + 单测复跑；页脚溢出修复后 `mobile-auth-layout.visual.spec.ts` 的「个人中心操作行窄屏不溢出」组 15/15 通过。 |
| M4.2 | R1 Reject → R2 Reject → R3 Reject → R4 Pass | 链接、Review Gate 粒度、提交清单、基线数量、M3 编号与 UI 审计口径修正后复审（本记录随修复提交）。 |

## 5. 提交清单

- M1：`484380b`、`37a8a83`
- M2：`86a4219`
- M3：`e599188`、`c5bf7bc`、`31a081d`
- M4：`a97f2c6`、`c4da9be`、`f5bbf65`
- 工程 / 规划：`3cdaaee`（范围登记）、`4ee9014`（ESLint 忽略 artifacts）、`620d827`（锁定注释）、`6521e9b`、`348fd88`、`9307a51`（记录）
- 收口：本提交

## 6. 未覆盖边界与后续

- S01 的数字 / 单位不换行空格显式 `deferred`（相关文案被单测 / 视觉夹具引用，且当前无可见断行问题）。
- S02 以抽样核对关闭，未做逐页截图证据。
- 认证面全量 `deep` 安全审计仍 `open`，`nextAudit=2026-12-09`，需单独安排。
- Jenkins / Cloudflare 加固、SSO 凭据回写、Admin 数据表卡片化、日志 userId 过滤继续留在 backlog，本阶段不扩大范围。
- 阶段 30 的字体栈 / 表格 / 弹窗 / 页脚改动纳入下一次 UI 审计的定向范围；`lastUiAudit=2026-12-04` + 周节奏 → 最迟 2026-12-11，可与 2026-12-09 安全审计合并执行。
- 本地已提交、未推送；推送前需按 Git 规范确认 CI 与发布影响。
