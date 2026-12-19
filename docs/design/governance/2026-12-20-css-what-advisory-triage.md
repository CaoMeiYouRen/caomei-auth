# 2026-12-20 css-what 告警研判与处置（#421–423）

> **状态**：3 条 medium Dependabot 告警已研判，按 `tolerable_risk` dismiss（不阻塞发布）；当前依赖链无可用的 CJS 兼容修复版本。
> **相关事故**：[2026-12-20 生产事故：css-what 8.1.0 ESM override 导致 500](./2026-12-20-css-what-esm-production-incident.md)；[backlog §3.1](../../plan/backlog.md#31-安全与合规)；[安全开发规范 §5.1.3 / §5.1.4](../../standards/security.md)。

## 1. 告警信息

| 告警 | GHSA / CVE | 修复版本 | 当前锁定 | 状态 |
| :--- | :--- | :--- | :--- | :--- |
| #421 | GHSA-9j36-46c5-8qff / CVE-2026-141399 | 8.1.0 | 6.2.2 / 7.0.0 | open → dismissed（`tolerable_risk`） |
| #422 | GHSA-2xp8-p559-r942 / CVE-2026-141400 | 8.1.0 | 6.2.2 / 7.0.0 | open → dismissed（`tolerable_risk`） |
| #423 | GHSA-4x64-245j-54h4 / CVE-2026-141401 | 8.1.0 | 6.2.2 / 7.0.0 | open → dismissed（`tolerable_risk`） |

三条告警均属 `css-what` ≤ 8.0.0（除空包 6.2.0）的选择器解析 / 序列化健壮性问题，调用方传入不可信选择器时才可触发；修复版本统一为 **8.1.0**。

## 2. 依赖链与升级评估（2026-12-20）

- 引入链：`caomei-auth → mjml@5.4.1 → mjml-core → juice → cheerio@1.0.0/1.2.0 → cheerio-select@2.1.0 → css-select@5.2.2 → css-what@6.2.2`；构建期 `svgo → css-select@6 → css-what@7.0.0`。
- `css-what@8.1.0` 为**纯 ESM**（`type: module`，无 `require` 入口）。阶段 41 M1.1 用 override 强推到 8.1.0 后，Vercel `/var/task` 中 `cheerio-select@2.1.0`（CJS）`require()` 触发 `ERR_REQUIRE_ESM`，已由 `8b7b1a46` 回滚。
- 升级可行性核查：
  - `cheerio-select@2.1.0` 为最新版，仍是 CJS，依赖 `css-select ^5.1.0` / `css-what ^6.1.0`；无法通过升级 cheerio-select 获得 8.1.0。
  - `cheerio@1.2.0` 仍依赖 `cheerio-select ^2.1.0`；`juice@12.2.9` 仍使用 `cheerio 1.2.0`；`mjml` 最新仍为 5.4.1 —— 升级上层不会绕开 CJS 链。
  - `css-select@7.0.0` 虽依赖 `css-what ^8.0.0`，但自身也是 ESM-only；CJS 的 `cheerio-select` 无法直接替换。
  - 将 8.1.0 转译回 CJS 需要自维护补丁 / fork，刚发生生产事故，安全评估成本高于收益，不作为本次自动修复；待上游提供 CJS 兼容或 ESM 链后再评估。

## 3. 本仓库使用面与风险评估

- `css-what` 仅由 `mjml` 邮件模板编译 / `juice` 内联 CSS 间接使用；模板来自仓库内静态 `server/templates/*.mjml` 与 `templates-fallback.ts`，**不接收用户可控选择器**。
- 代码中无用户输入拼接 CSS 选择器并交给 `css-what` 的路径；告警触发条件（对不可信选择器调用 parse/stringify）在本项目中不成立。
- 按 [安全开发规范 §5.1.3](../../standards/security.md) 的级别口径：`medium` 不阻塞发布；无需登记 high 豁免台账。

## 4. 处置与复核条件

- **处置**：2026-12-20 通过 Dependabot API 将 #421–423 以 `dismissed_reason=tolerable_risk` dismiss，并写明「上游修复 8.1.0 为 ESM-only、CJS 链无法使用，项目仅使用静态内建选择器；复核条件见本记录」。
- **复核条件**（任一满足即重新评估并恢复修复）：
  1. `cheerio-select` / `css-select` / `mjml` / `juice` 任一上游版本提供 CJS 兼容的 `css-what@8.1.0+` 升级路径；
  2. 项目引入任何用户 / 外部可控制的选择器并传入 `cheerio` / `mjml` / `css-what` 相关调用；
  3. 下一次月度安全 `deep` 审计（2027-01 到期）或发布前 `pnpm security:alerts` 显示该告警状态变化。
- **防复发**：依赖 override 变更必须验证生产等价构建（Vercel Preview / 实际构建产物）的 CJS `require()`，见事故记录 §4。

## 5. 未覆盖边界

- 未对 `css-what@8.1.0` 做自维护 CJS 转译补丁；未修改 `cheerio-select` / `mjml` 上游依赖。
- 告警 dismiss 依据为静态使用面分析，未做运行时选择器输入注入测试（当前无用户输入面）。
