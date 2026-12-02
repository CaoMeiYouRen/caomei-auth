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

| 项 | 阶段 26 前（阶段 25 收口实测） | 迁移后（移除 chart.js 前） | 迁移后（移除 chart.js 后） |
| :--- | :--- | :--- | :--- |
| 入口 CSS | 419840 B（相对 2026-11-08 基线 399733 B 为 +5.03%，非本阶段增量） | 419840 B | 419840 B |
| 入口 JS | 634742 B | 634809 B（+67 B） | 634809 B |
| 总 JS | 2661758 B | 3622625 B（含懒加载 ECharts chunk） | 3622625 B |

- `echarts@6.1.0` / `vue-echarts@8.3.2` 与 caomei-ui 1.5.0 的 peer（`^6` / `^8`）一致。
- 入口 JS 仅 +67 B；ECharts + zrender 位于懒加载 chunk（`hNCF8pPq.js` ≈ 250548 B），未进主入口。
- `chart.js` 直接依赖已移除；`grep -rn "chart.js"` 在源码与 `.output` 中均无引用。
- `pnpm build` 与 `pnpm migration:check-budget` 均通过。

## 3. M2.4 图表视觉回归归因

| 基线 | 迁移后首次比对差异 | 归因 |
| :--- | :--- | :--- |
| `admin-trend-chart-light-desktop` | 4917 px（约 2%） | chart.js → ECharts 的网格 / 轴标签 / 字体度量差异；数据点与折线形态一致 |
| `admin-trend-chart-light-tablet` | 4917 px（约 2%） | 同上 |
| `admin-trend-chart-dark-desktop` | 5729 px（约 1%） | 同上 |
| `admin-trend-chart-dark-tablet` | 4897 px（约 2%） | 同上 |

- 迁移由 D120 明确为内核替换，上述差异属设计确认范围，已按 D122 重采；逐张检查未发现布局破损。
- 用例新增画布非空兜底：`colored > 1000` 且蓝色像素 `blue > 200`，防止「空图通过像素比对」。
- 重采后 `pnpm test:visual --grep "趋势图基线"` 4/4 通过。

## 4. M3.1 二维码迁移

- 2FA 绑定改用 `CaomeiQRCode`：`size=200`、`margin=4`（静区从组件默认 2 提到 4）、`level=M`，直接传 otpauth URI，移除 `qrCodeUrl` 数据流。
- 绑定区块高度由 498px 增至 529px（二维码尺寸与容器边框调整），四组基线差异 4%–12%，其余步骤文案与布局未变。
- 迁移后 `pnpm test:visual --grep "2FA 绑定二维码基线"` 4/4 通过。

## 5. M3.2 依赖清理

- 移除 `qrcode`、`@types/qrcode` 直接依赖与 `utils/shared/qrcode.ts`；`pnpm why qrcode` 仅剩 caomei-ui 与 vitepress 的传递依赖。
- 源码中不再出现 `from 'qrcode'` / `generateQRCode`；`typecheck`、`build`、`migration:check-imports`、`migration:check-budget` 均通过。

## 6. M3.3 扫码可用性

- 用 `jsqr` + `pngjs` 直接解码视觉基线 `two-factor-qr-light-desktop.png` 与 `two-factor-qr-dark-tablet.png`，识别结果与固定 otpauth URI 完全一致。
- 二维码参数：`size=200`、`margin=4`、`level=M`；两个主题下均可解码，证明迁移没有退化为不可扫的图形。

## 7. R1 复审修复后的重采

- 图表：`grid.bottom` 提升后「日期」轴标题恢复可见，并补回纵向网格线；四张趋势图基线在修复后重采，R1 指出的「轴标题丢失被重采掩盖」已关闭。
- 二维码：padding / 边框移到外层卡片，200px 内容不再溢出；四张基线重采，R1 指出的「边框被盖住 / 右偏」已关闭。
- 可扫性升级为全部四张基线解码 + DPR=2 实时截图解码，固定 otpauth URI 一致。DPR=2 下元素截图物理像素 ≥400，但源位图仍是 `size=200` 的 200px PNG（浏览器按设备像素比放大），因此口径为「高分屏可扫」而非「原生 2x 位图」。
- 守卫升级为 10 个源码目录 + 根 `app.vue` 扫描（含副作用导入与动态 import）、devDependencies 与工具函数删除断言，防止回退。

## 8. Admin 日志交互态基线

- 图表迁移后，`/admin/logs` 的「会话状态筛选」「日期范围选择」两张全页截图出现约 2% 差异（18444 px），页面结构与日志表内容未变，归因为 ECharts 曲线与轴排版。
- 两张基线按 D120 / D122 重采；全量 `pnpm test:visual` 424/424 通过。
