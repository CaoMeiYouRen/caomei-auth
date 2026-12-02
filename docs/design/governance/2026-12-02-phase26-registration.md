# 2026-12-02 阶段 26 范围登记：caomei-ui 高级组件替换与依赖收敛

> **状态**：2026-12-02 在候选页选择方案 A「caomei-ui 高级组件替换（图表 / 二维码）」立项。用户同批备注：先建视觉基线再迁移；富文本编辑器项目内无使用落点，不替换。
> **阶段编号**：**26**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：4 大条目 / 10 小条目（[规划规范](../../standards/planning.md) §4）。

## 1. 目标

- 把 `/admin/logs` 的趋势图从直接依赖 `chart.js` 迁到 `CaomeiChart`（ECharts 内核），保留现有主题 token、语言切换、空态、Demo 示例数据、`aria` 语义与 reduced-motion 行为。
- 把 2FA 绑定二维码从 `qrcode.toDataURL` 迁到 `CaomeiQRCode`，保持扫码可用性与 Retina 清晰度。
- 移除直接依赖 `chart.js`、`qrcode`、`@types/qrcode` 与 `utils/shared/qrcode.ts`，收敛包体并更新迁移守卫。
- 迁移前建立可复算的视觉基线（图表、二维码），差异逐项归因，不把迁移差异直接写成基线。

## 2. 决策记录（2026-12-02）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D120 | 趋势图迁移内核 | 直接使用 caomei-ui 1.5.0 的 `CaomeiChart`（ECharts），不保留 chart.js 双实现 | 组件已内建主题 token 派生、语言、SSR 占位与按需加载；双实现会让包体与视觉口径长期分叉 |
| D121 | 二维码实现 | 使用 `CaomeiQRCode`（`size` / `level` / `margin` / `label`），移除项目内 `generateQRCode` | 组件内部惰性加载 `qrcode@^1.5.4`，直接依赖可降为传递依赖；静区默认 2，需按扫码可用性复核 |
| D122 | 视觉基线时序 | 先采基线再迁移；迁移后差异逐项归因，只有设计确认的差异才重采 | 沿用阶段 24 D109 / 阶段 25 口径，避免「迁移即重采」掩盖回归 |
| D123 | ECharts 接入方式 | `echarts` + `vue-echarts` 走显式依赖并按需注册（LineChart / Grid / Tooltip / Legend / CanvasRenderer），组件保持动态加载 | 图表仅 Admin 日志页使用；不为单页把整包塞进入口 chunk |
| D124 | 本阶段不做 | 富文本编辑器、Admin 数据表卡片化、i18n 10 语、`lib/auth.ts` 拆分、2FA / captcha 视觉全覆盖 | 保持 4 大条目 / 10 小条目容量；相关候选留在 backlog |

## 3. 现状取证（2026-12-02）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| caomei-ui | `1.5.0`，导出 `CaomeiChart` / `CaomeiQRCode`；`echarts ^6` / `vue-echarts ^8` 为可选 peer | `node_modules/caomei-ui/dist/index.d.ts`、`package.json` peerDependencies |
| 图表现状 | `components/admin/logs/trend-chart.vue` 直接用 `chart.js/auto` 画折线，读取 `--admin-*` token，含 Demo 示例曲线、`prefers-reduced-motion`、`role="img"` + `aria-labelledby` | 组件源码 |
| 二维码现状 | `utils/shared/qrcode.ts` 的 `QRCode.toDataURL` 仅被 `composables/use-security-settings.ts:104` 调用；2FA 面板以 `<img>` 展示 | `grep generateQRCode` |
| 依赖 | `chart.js ^4.6.2`、`qrcode ^1.5.4` 为直接依赖，`@types/qrcode ^1.5.6` 为 devDependency；`echarts` / `vue-echarts` 未安装 | `package.json` / `pnpm-lock.yaml` 4471 行附近 |
| 视觉覆盖 | Admin 矩阵含 `/admin/logs` 页面截图（浅 / 暗、桌面 / 平板），但趋势数据受 DB 夹具影响，图表区域不是稳定可复算的图形基线；2FA 绑定二维码无视觉基线 | `tests/visual/helpers/admin-matrix.ts`、backlog §3.2 |
| 包体基线 | `migration:check-budget` 的 2026-11-08 基线为入口 CSS 399733 B（预算 +10%），阶段 25 收口时入口 CSS 已为 419840 B（+5.03%）、入口 JS 634742 B；ECharts 预期落在 Admin 懒加载 chunk | `migration:check-budget` 2026-12-02 实测 |
| 质量基线 | `master e81d2e1`：Test / Visual Regression / Docker / VitePress / TODO to Issue 全绿 | `gh run list` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 迁移前视觉基线 | 2 | 图表与 2FA 二维码的可复算基线与夹具 |
| M2 | 图表迁移 | 4 | ECharts option 适配、组件替换、依赖接入、测试与回归 |
| M3 | 二维码迁移与依赖清理 | 3 | CaomeiQRCode 替换、依赖与工具函数清理、扫码可用性验证 |
| M4 | 阶段收口 | 1 | 迁移守卫、包体与文档同步、归档收口 |

## 5. 容量基线

- **commits 10–14 / files 25–35 / 行 500–900**；`pnpm-lock.yaml` 与视觉基线 PNG 不计入行数，但与依赖 / 基线提交同批。
- 单小条目 ≤10 文件 / 800 行。

## 6. 执行顺序

M1 → M2 → M3 → M4。

- M1.1 与 M1.2 可并行采集；M1.2 若受 2FA 夹具限制，按 §8 的降级路径处理并在登记记录中留痕。
- M2.3 的依赖提交必须先于 M2.4 的视觉回归；M3 依赖 M2 的包体测量口径。
- M4.1 依赖 M1–M3 全部结论。

## 7. 不做什么

- 不保留 chart.js / 旧 `generateQRCode` 兼容层，不做双实现开关。
- 不为图表新增业务功能（导出、缩放、图例交互增强）；只做等价迁移。
- 不引入 `CaomeiRichTextEditor`；不替换未使用的高级组件。
- 不改 Admin 日志接口、趋势数据结构与统计口径。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 图表数据受 DB 夹具影响，基线不可复算 | M1.1 用固定趋势数据（测试夹具或 Demo seed）截取图表容器，而不是依赖随机 DB 行 |
| 2FA 绑定二维码难以在视觉环境启用 | 优先用组件级视觉夹具；若必须走真实 2FA 流程而视觉环境不支持，降级为「组件快照 + 扫码可用性单测」，须在 M1.2 记录并取得用户确认 |
| ECharts 配置语义与 chart.js 不同（轴 / tooltip / 暗色） | M2.1 先写 option 适配单测（轴、序列、主题 token、空态），再做视觉归因 |
| ECharts 进入入口 chunk | `vue-echarts` 走动态导入；M2.3 用 `migration:check-budget` 与构建产物核对 |
| 二维码尺寸 / 静区与原 `toDataURL` 不一致 | M3.3 固定 `size` / `level` / `margin`，用解码库或人工扫码验证最小可扫尺寸 |

## 9. 里程碑与验收

- M1：图表与二维码各有可复算基线或明确的降级记录；基线提交与实现分开。
- M2：趋势图在浅 / 暗、两种视口、切换语言与空数据下渲染一致；`aria` 与 reduced-motion 行为保留；`chart.js` 不再被引用。
- M3：2FA 绑定流程二维码可扫、尺寸与静区符合预期；`qrcode` / `@types/qrcode` / `utils/shared/qrcode.ts` 删除且 mock 同步。
- M4：包体预算通过、迁移守卫无新增直连依赖、文档与阶段归档完成，Review Gate 放行。
