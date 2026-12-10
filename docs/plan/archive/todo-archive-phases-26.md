# 阶段 26 归档：caomei-ui 高级组件替换与依赖收敛

> 归档日期：2026-12-03；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-26](./roadmap-phases-26.md)，收口记录见 [2026-12-03-phase26-closure](../../design/governance/2026-12-03-phase26-closure.md)。

- **阶段**：阶段 26「caomei-ui 高级组件替换与依赖收敛」/ 2026-12-02 经用户选择方案 A 立项 → 2026-12-03 本地收口
- **大条目**：M1 迁移前视觉基线（已闭环） / M2 图表迁移（已闭环） / M3 二维码迁移与依赖清理（已闭环） / M4 阶段收口（已闭环）
- **提交清单**：M1 `3de4d6d`、`876a867`；M2 `896a24b`、`5b6786e`、`651ed18`、`eb9db52`；M3 `1062bc5`、`f355fc3`、`2a7d126`（+ R2 修复 `f16d058`）；M4 `ec7c1de`、`3b5346c`、收口提交
- **质量门（本地）**：`lint`（0 error / 27 warning 既有）/ `lint:css` / `typecheck` / `test`（256 文件 / 1916 用例）/ `test:coverage`（statements 79.61% / branches 67.61% / functions 72.84% / lines 79.77%）/ `build` / `test:visual`（424/424）/ `i18n:check` / `ai:check` / `migration:check-imports` / `migration:check-budget` / `lint:duplicate`（3.78%）/ `docs:anchors` / `planning:check`
- **Review Gate**：R1 Reject → R2 Pass
- **未覆盖边界**：Demo 模式图表 / 二维码未人工浏览器复核；DPR=2 为浏览器放大 200px 位图；推送与 CI 待执行

---

## 阶段 26：caomei-ui 高级组件替换与依赖收敛（2026-12-02 登记）

_目标：把 Admin 趋势图与 2FA 绑定二维码迁到 caomei-ui 的 `CaomeiChart` / `CaomeiQRCode`，先建可复算视觉基线，再移除 `chart.js` / `qrcode` 直接依赖并收敛包体。_

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 迁移前视觉基线 | 2/2 | 已闭环 | `3de4d6d`、`876a867` | R1 Reject → R2 Pass | 2 → 2 |
| M2 图表迁移 | 4/4 | 已闭环 | `896a24b`、`5b6786e`、`651ed18`、`eb9db52`、`a1cb09d` | R1 Reject → R2 Pass | 4 → 4 |
| M3 二维码迁移与依赖清理 | 3/3 | 已闭环 | `1062bc5`、`f355fc3`、`2a7d126`、`f16d058` | R1 Reject → R2 Pass | 3 → 3 |
| M4 阶段收口 | 1/1 | 已闭环 | `ec7c1de`、`3b5346c`、收口提交 | R1 Reject → R2 Pass | 1 → 1 |

- **执行顺序**：M1 → M2 → M3 → M4；M1.1 与 M1.2 可并行，M3 依赖 M2 的包体测量口径。
- **不做范围**：富文本编辑器、Admin 数据表卡片化、i18n 10 语、`lib/auth.ts` 拆分、2FA / captcha 视觉全覆盖（见 [阶段 26 登记](../../design/governance/2026-12-02-phase26-registration.md) §7）。

### M1 迁移前视觉基线

- **目标**: 为趋势图与 2FA 绑定二维码建立可复算的迁移前基线，避免迁移差异被直接写成基线。
- **优先级**: P1（阻塞 M2 / M3 的差异归因）。
- **范围**: `tests/visual/`（图表与 2FA 二维码夹具、基线）、必要的测试辅助函数。
- **验收标准**: 图表基线与 2FA 二维码基线可复算（固定数据、固定视口 / 主题）；无法自动覆盖时给出降级记录并取得用户确认。
- **不做什么**: 不依赖随机 DB 行、不新增业务页面；不为截图引入生产探针。
- **依赖**: 无。
- **交付物**: 视觉夹具、基线 PNG、降级说明（如有）。
- **风险与缓解**: 2FA 绑定难以在视觉环境启用 → 组件级视觉夹具或组件快照 + 扫码可用性单测。

#### M1.1 趋势图视觉基线

- **目标**: 用固定趋势数据截取图表容器，覆盖浅 / 暗与桌面 / 平板档位。
- **验收标准**: 同一数据重复采集像素一致；图表区域非空态；基线提交与实现提交分开。
- **交付物**: 图表视觉用例、基线、夹具说明。
- **依赖**: 无。

#### M1.2 2FA 绑定二维码基线

- **目标**: 为 2FA 绑定二维码建立视觉与可用性基线。
- **验收标准**: 二维码区域可复算；若视觉环境无法启用 2FA，记录降级为组件快照 + 解码验证并取得用户确认。
- **交付物**: 视觉 / 组件用例、基线或降级记录。
- **依赖**: 无。

### M2 图表迁移

- **目标**: 趋势图从 chart.js 等价迁移到 `CaomeiChart`，保留主题、语言、空态、Demo 数据与无障碍行为。
- **优先级**: P1。
- **范围**: `components/admin/logs/trend-chart.vue`、`package.json`、`pnpm-lock.yaml`、相关单测与视觉基线、包体记录。
- **验收标准**: 浅 / 暗、两种视口、语言切换与空数据下渲染一致；`aria` 与 reduced-motion 行为保留；`chart.js` 不再被引用；包体预算通过。
- **不做什么**: 不新增图表交互 / 导出；不改趋势数据接口与统计口径。
- **依赖**: M1.1。
- **交付物**: 迁移后的组件、option 适配层、依赖提交、单测与视觉回归。
- **风险与缓解**: ECharts 与 chart.js 语义差异 → 先写 option 单测（轴、序列、tooltip、主题 token）再比对像素。

#### M2.1 ECharts option 适配层

- **目标**: 把现有折线配置映射为 ECharts option，读取 `--admin-*` token 与语言。
- **验收标准**: 轴 / 图例 / tooltip / 空态 / Demo 数据有单测；主题切换能重建或更新 option。
- **交付物**: option 生成函数、单测。
- **依赖**: M1.1。

#### M2.2 用 CaomeiChart 替换趋势图组件

- **目标**: `trend-chart.vue` 改用 `CaomeiChart`，保留标题、`role` / `aria-labelledby`、reduced-motion 与加载占位。
- **验收标准**: 组件单测通过；SSR 无 DOM 访问报错；无障碍属性保留。
- **交付物**: 组件改动、单测。
- **依赖**: M2.1。

#### M2.3 echarts / vue-echarts 接入与包体预算

- **目标**: 显式安装并注册所需 ECharts 模块，确认只进入 Admin 懒加载 chunk。
- **验收标准**: `echarts` / `vue-echarts` 版本与 caomei-ui peer 匹配；`migration:check-budget` 通过；构建产物无整包进主入口。
- **交付物**: 依赖与锁文件、注册模块、包体记录。
- **依赖**: M2.2。

#### M2.4 图表单测与视觉回归

- **目标**: 用 M1.1 基线回归迁移结果并逐项归因差异。
- **验收标准**: 浅 / 暗 × 两种视口用例通过；差异有归因记录；未确认差异不重采。
- **交付物**: 回归记录、必要的基线更新。
- **依赖**: M2.3。

### M3 二维码迁移与依赖清理

- **目标**: 2FA 绑定二维码迁到 `CaomeiQRCode`，删除项目内二维码工具与直接依赖。
- **优先级**: P1。
- **范围**: `composables/use-security-settings.ts`、`components/security/two-factor-panel.vue`、`utils/shared/qrcode.ts`、`package.json`、`pnpm-lock.yaml`、相关单测与视觉用例。
- **验收标准**: 绑定流程二维码可扫；尺寸 / 纠错级别 / 静区符合预期；`qrcode` / `@types/qrcode` / `utils/shared/qrcode.ts` 删除且测试 mock 同步。
- **不做什么**: 不改 TOTP 密钥与 otpauth URI 生成逻辑。
- **依赖**: M1.2、M2.3（包体口径）。
- **交付物**: 组件改动、依赖清理、测试与扫码验证记录。
- **风险与缓解**: 静区默认 2 偏小 → 显式设置 `margin` 并做最小可扫尺寸验证。

#### M3.1 CaomeiQRCode 替换 2FA 绑定

- **目标**: 用 `CaomeiQRCode` 渲染 otpauth URI，移除 `qrCodeUrl` 数据流。
- **验收标准**: 绑定弹窗渲染正常；`aria` / 文案不退化；单测更新。
- **交付物**: 组件与 composable 改动、单测。
- **依赖**: M1.2。

#### M3.2 清理二维码依赖与工具函数

- **目标**: 删除 `qrcode` / `@types/qrcode` 直接依赖与 `utils/shared/qrcode.ts`。
- **验收标准**: 全仓无 `qrcode` 直接引用（caomei-ui 传递依赖除外）；mock 与测试同步；`migration:check-imports` 通过。
- **交付物**: 依赖与锁文件、删除记录、测试改动。
- **依赖**: M3.1。

#### M3.3 扫码可用性与尺寸回归

- **目标**: 证明迁移后二维码可扫且 Retina 清晰。
- **验收标准**: 至少一条自动解码或人工扫码记录；最小可扫尺寸与静区有结论。
- **交付物**: 验证记录、必要的尺寸调整。
- **依赖**: M3.2。

### M4 阶段收口

- **目标**: 完成依赖守卫、包体、文档与阶段归档。
- **优先级**: P1。
- **范围**: `docs/standards/`（迁移 / 组件口径）、`docs/plan/`、`.session/`、迁移守卫脚本（如涉及）。
- **验收标准**: 包体预算与迁移守卫通过；文档写明图表 / 二维码的组件口径；归档块 6 项齐全；`planning:check` 通过；Review Gate 放行。
- **不做什么**: 不改写历史提交；不为过门禁放宽断言。
- **依赖**: M1–M3。
- **交付物**: 依赖图 / 守卫更新、文档同步、归档与收口记录。
- **风险与缓解**: 依赖清理后仍有间接引用 → 用 `pnpm why` 与 `migration:check-imports` 双查。

#### M4.1 依赖守卫、文档同步与阶段收口

- **目标**: 把「不再直连 chart.js / qrcode」写成机检或规范，并完成阶段归档。
- **验收标准**: 守卫或规范可阻止回退；归档索引、收口记录与 `.session` 同步；全量门禁通过。
- **交付物**: 守卫 / 规范、归档分片、收口记录。
- **依赖**: M1–M3。
