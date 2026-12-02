# 2026-12-02 阶段 26 执行记录：caomei-ui 高级组件替换与依赖收敛

> 目标与决策见 [阶段 26 范围登记](./2026-12-02-phase26-registration.md)。本文件只记录可复算的执行证据，不重复条目定义。

## 1. M1 迁移前视觉基线

| 项 | 基线 | 数据来源 | 命令 |
| :--- | :--- | :--- | :--- |
| 趋势图 | `tests/visual/__screenshots__/admin-trend-chart.visual.spec.ts/`（浅 / 暗 × 1440 / 1024） | 拦截 `/api/admin/logs/stats` 替换为固定 7 天序列 | `pnpm test:visual:update --grep "趋势图基线"` |
| 2FA 二维码 | `tests/visual/__screenshots__/two-factor-qr.visual.spec.ts/`（浅 / 暗 × 1440 / 1024） | 拦截 `/api/security/two-factor/enable` 返回固定 otpauth URI 与备份码 | `pnpm test:visual:update --grep "2FA 绑定二维码基线"` |

- 两类基线均连续采集两次通过，`reduced-motion` 下关闭动画；2FA 按钮用键盘激活，规避冻结时钟下鼠标事件被 Vue invoker 跳过。
- 基线单独提交，迁移后的差异在 M2.4 逐项归因。

## 2. M2.3 依赖接入与包体

| 项 | 迁移前 | 迁移后（移除 chart.js 前） | 迁移后（移除 chart.js 后） |
| :--- | :--- | :--- | :--- |
| 入口 CSS | 399733 B | 419840 B（+5.03%，上限 +10%） | 419840 B |
| 入口 JS | 634742 B | 634809 B | 634809 B |
| 总 JS | 2661758 B | 3622625 B | 3622625 B |

- `echarts@6.1.0` / `vue-echarts@8.3.2` 与 caomei-ui 1.5.0 的 peer（`^6` / `^8`）一致。
- 入口 JS 仅 +67 B；ECharts + zrender 位于懒加载 chunk（`hNCF8pPq.js` ≈ 250548 B），未进主入口。
- `chart.js` 直接依赖已移除；`grep -rn "chart.js"` 在源码与 `.output` 中均无引用。
- `pnpm build` 与 `pnpm migration:check-budget` 均通过。
