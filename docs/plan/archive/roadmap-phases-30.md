# 阶段 30 里程碑：组件库 1.6.0 升级与 UI 精致度收口

> 归档日期：2026-12-06；阶段正文见 [todo-archive-phases-30](./todo-archive-phases-30.md)，收口记录见 [2026-12-06-phase30-closure](../../design/governance/2026-12-06-phase30-closure.md)，范围登记见 [2026-12-06-phase30-registration](../../design/governance/2026-12-06-phase30-registration.md)。

- **M1 依赖升级与消费方适配（完成）**：`caomei-ui` 1.5.0 → 1.6.0 精确锁定；registry 发布时间 `2026-12-05T10:30:02Z`，安装时已满 24h；锁文件仅 caomei-ui / reka-ui 2.12.0 / 新增 `@formkit/drag-and-drop` 三处变更；删除 `social-accounts` 的按钮行高 workaround；入口 CSS +6.37%（上限 +10%）。
- **M2 Chart 内核契约（完成）**：`CaomeiChart` 注入 `kernel={ VChart }` 并引入 `vue-echarts/style.css`；`ensureTrendChartRuntime()` 保持按需注册、失败不缓存；契约测试锁定 kernel / 样式 / 来源，新增并发去重与失败重试单测。
- **M3 UI suggest 收口（完成）**：S03 随 1.6.0 关闭；S04 显式主题 × 系统偏好交叉用例；S05 数据表 tabular-nums + 占比列右对齐；S06 弹窗 / 抽屉 `overscroll-behavior: contain`；S07 CJK + Latin 字体栈（`html:root` 特异性覆盖）；S01 省略号与中文引号统一（NBSP 部分 deferred）；S02 抽样确认无 3 层嵌套边框。
- **M4 视觉基线重采与收口（完成）**：230 张既有基线重采 + 新增 theme-cross 两条；页脚 768 en-US 换行修复；全量门禁通过，视觉 437/438（唯一 ko-KR 超时为环境抖动，复跑通过）。
- **阶段外义务**：认证面全量 `deep` 安全审计仍 `open`，`nextAudit=2026-12-09`；Jenkins / Cloudflare、SSO 凭据回写、Admin 数据表卡片化等继续留在 backlog。
