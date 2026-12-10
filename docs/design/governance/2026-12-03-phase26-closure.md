# 2026-12-03 阶段 26 收口记录：caomei-ui 高级组件替换与依赖收敛

> **状态**：本地收口（推送与 CI 待执行）。
> **归档**：[todo-archive-phases-26](../../plan/archive/todo-archive-phases-26.md)、[roadmap-phases-26](../../plan/archive/roadmap-phases-26.md)；范围与决策见 [阶段 26 范围登记](./2026-12-02-phase26-registration.md)，执行证据见 [执行记录](./2026-12-02-phase26-execution.md)。

## 1. 交付结论

| 大条目 | 结论 | 提交 |
| :--- | :--- | :--- |
| M1 迁移前视觉基线 | 已闭环 | `3de4d6d`、`876a867` |
| M2 图表迁移 | 已闭环 | `896a24b`、`5b6786e`、`651ed18`、`eb9db52`、`a1cb09d` |
| M3 二维码迁移与依赖清理 | 已闭环 | `1062bc5`、`f355fc3`、`2a7d126`、`f16d058` |
| M4 阶段收口 | 已闭环 | `ec7c1de`、`3b5346c`、收口提交 |

## 2. 质量门（本地）

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm lint` / `lint:css` | 通过（ESLint 0 error，27 warning 均为既存） |
| `pnpm typecheck` | 通过 |
| `pnpm test` | 256 文件 / **1916** 用例通过 |
| `pnpm test:coverage` | statements 79.61%（7561/9497）/ branches 67.61% / functions 72.84% / lines 79.77% |
| `pnpm build` | 通过 |
| `test:visual`（受影响用例） | 趋势图 4/4、2FA 二维码 4/4 通过 |
| `test:visual`（全量） | **424/424** 通过（容器内，Playwright 1.65.1） |
| `migration:check-imports` / `migration:check-budget` | 通过（入口 CSS +5.03%，入口 JS 634809 B） |
| `i18n:check` / `ai:check` / `lint:md:check` | 通过 |
| `docs:anchors` / `planning:check` | 通过 |
| `lint:duplicate` | 3.78%（阈值 5%） |

## 3. Review Gate 轮次

| 轮次 | 结论 | 主要内容 |
| :--- | :--- | :--- |
| R1 | Reject | x 轴标题被裁切并随基线重采掩盖；二维码 padding 溢出卡片；图表 role/aria-labelledby 未保留；守卫强度不足且未提交；包体证据引用过期基线；注册失败永久缓存 |
| R2 | Pass | B1/B2 与 W1/W2/W5/W6 关闭；W3/W7/W8 文档口径修正；新增 DPR=2 解码用例；无剩余 blocker |

审查记录：`artifacts/review-gate/2026-12-03-phase26-r1.md`（含 R2 段，`artifacts/` 不入库）。

## 4. 关键事实

- 趋势图迁移后入口 JS 仅 +67 B，ECharts + zrender 位于约 250 KB 的懒加载 chunk；`chart.js` 已从依赖与源码移除。
- 图表视觉差异 1–2%，归因为 chart.js → ECharts 的网格 / 轴标签 / 字体度量变化；新增画布非空断言防止空图通过。
- 2FA 绑定区块高度 498px → 529px（二维码尺寸与容器边框调整），差异 4%–12%；`CaomeiQRCode` 使用 `size=200` / `margin=4` / `level=M`。
- 视觉基线用 jsqr 解码为固定 otpauth URI，证明迁移后二维码可扫。
- `qrcode` 仅剩 caomei-ui 与 vitepress 的传递依赖；`utils/shared/qrcode.ts` 删除。

## 5. 未覆盖边界

- 推送后的 CI（Test / Visual Regression / Docker）待执行。`size=200` 源位图在 DPR=2 下由浏览器放大，可扫但不属原生 2x 位图。
- Demo 模式下的图表与二维码未做人工浏览器复核。

## 6. 后续候选

- 无新增候选；`CaomeiRichTextEditor` 无使用落点，不引入（D124）。后续方向见 [backlog](../../plan/backlog.md) 与 [roadmap](../../plan/roadmap.md)。
