# 阶段 26 里程碑：caomei-ui 高级组件替换与依赖收敛

> 归档日期：2026-12-03；阶段正文见 [todo-archive-phases-26](./todo-archive-phases-26.md)，执行证据见 [2026-12-02-phase26-execution](../../design/governance/2026-12-02-phase26-execution.md)。

## 阶段 26: caomei-ui 高级组件替换与依赖收敛（已闭环，2026-12-03）

_目标：把 Admin 趋势图与 2FA 绑定二维码迁到 `CaomeiChart` / `CaomeiQRCode`，先建可复算视觉基线，再移除 `chart.js` / `qrcode` 直接依赖并收敛包体。_

- **M1 迁移前视觉基线**：趋势图固定数据基线、2FA 二维码基线（含降级路径）。
- **M2 图表迁移**：ECharts option 适配、组件替换、按需接入与包体、单测与视觉回归。
- **M3 二维码迁移与依赖清理**：`CaomeiQRCode` 替换、依赖与工具函数清理、扫码可用性。
- **M4 阶段收口**：依赖守卫、文档同步、归档与收口记录。

> 4 大条目 / 10 小条目；范围、决策 D120–D124 与证据见 [阶段 26 范围登记](../../design/governance/2026-12-02-phase26-registration.md)。
