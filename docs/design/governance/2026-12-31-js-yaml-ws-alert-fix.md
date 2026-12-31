# 2026-12-31 依赖安全告警修复（js-yaml 4.x / ws 8.x）

> **状态**：已完成本地 override 提升、lockfile 更新与验证，**尚未 push**。
> **范围**：仅 `js-yaml` 4.x 与 `ws` 8.x 两条 P0 HIGH 告警线（Wave 1）；未升级 js-yaml 5.x、未改运行时代码、未改动既有 24 High 豁免台账。
> **来源**：P0 HIGH 依赖告警跨仓只读研判（`/root/projects/dependfix/artifacts/security-patrol/2026-12-31-p0-js-yaml-ws-triage.md`，本机只读参考）、GitHub Advisory / OSV / npm registry 核实。

## 1. 告警核实

| 公告 | GHSA / CVE | 影响范围 | 首修版本 | 仓库锁定 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| js-yaml：不受控资源消耗 | GHSA-2xrw-5p2q-h55j / CVE-2026-162278（HIGH） | `>=3.0.0 <3.15.3`、`>=4.0.0 <4.3.3` | `3.15.3` / `4.3.3` | `4.3.2 → 4.3.3` | 受影响，升级修复 |
| ws：保留背缓冲导致内存耗尽 DoS | GHSA-rx28-c24h-x234 / CVE-2026-162253（HIGH） | `>=8.0.0 <8.23.2`（及 5 / 6 / 7 旧线） | 8.x `8.23.2` | `8.23.1 → 8.23.4` | 受影响，升级修复 |
| ws：解析 WebSocket 帧未捕获 TypeError DoS | GHSA-w7p6-25gg-jppr / CVE-2026-162252（HIGH） | 同上 | 8.x `8.23.2` | `8.23.1 → 8.23.4` | 受影响，升级修复 |
| ws：事件循环阻塞 | GHSA-25qv-j4h4-x525 / CVE-2026-162251（HIGH） | 8.x `< 8.23.4` 等 | `8.23.4` | `8.23.1 → 8.23.4` | 受影响，升级修复 |
| ws：未中止解压 | GHSA-8862-65x6-997w / CVE-2026-162250（HIGH） | 8.x `< 8.23.4` 等 | `8.23.4` | `8.23.1 → 8.23.4` | 受影响，升级修复 |

- 2026-12-31 核实：`pnpm why js-yaml` 唯一版本 `4.3.2`（prod 28 路径：`@nuxtjs/i18n → @rollup/plugin-yaml`、`@sentry/nuxt → … → stylelint / htmlnano → cosmiconfig` 等；dev 25 路径：`eslint` / `commitlint` / `semantic-release` / `stylelint` / `cosmiconfig` 等）；`pnpm why ws` 唯一版本 `8.23.1`（prod：`nuxt → @nuxt/devtools`、`better-auth → vitest → happy-dom`；dev 同链）。
- 源码静态检索无直接 `js-yaml` / `ws` import；按研判结论为构建 / devtools / 测试工具链传递依赖，仍按 HIGH 告警升级修复。

## 2. 修复实现

- `pnpm-workspace.yaml`：`overrides.ws` 由 `^8.23.1` 提升至 `^8.23.4`；`overrides.js-yaml` 由 `^4.3.2` 提升至 `^4.3.3`（沿用既有全局下限写法，当前锁内无 js-yaml 5.x，未引入 4→5 跨大版本变更）。
- `pnpm-lock.yaml`：仅 `overrides` 声明、`js-yaml@4.3.3` / `ws@8.23.4` 包记录与相关 snapshot 引用更新，无新增 / 无关依赖升级；`pnpm install` 重生成后已通过 `pnpm install --frozen-lockfile` 验证。
- 上游范围：各依赖的 `js-yaml` 4.x / `ws` 8.x 语义化范围均兼容 patch 升级；不修改 `package.json` 依赖声明与源码。

## 3. 验证记录

| 检查 | 结果 |
| :--- | :--- |
| `pnpm install --frozen-lockfile` | 通过 |
| `pnpm why js-yaml` | 唯一版本 `js-yaml@4.3.3` |
| `pnpm why ws` | 唯一版本 `ws@8.23.4` |
| `pnpm audit --prod --registry=https://registry.npmjs.org --json` | js-yaml / ws 告警 0；全局 high 24 维持既有项（tar / parse5 / domutils 等），无新增 high |
| `pnpm lint` | 通过（0 error / 23 既有 warning） |
| `pnpm lint:md:check` | 通过 |
| `pnpm typecheck` | 通过 |
| `pnpm test` | 294 文件 / 2224 用例通过 |
| `pnpm build` | 通过 |
| `GH_TOKEN=$(gh auth token) pnpm security:alerts` | 通过：critical 0 / high 25 全部既有豁免 / 阻塞 0 / medium 16 / low 3 非阻塞；未新增或修改豁免台账 |
| 文档 / 规划门禁 | `pnpm docs:anchors`（379 文件）、`pnpm planning:check`、`pnpm ai:check`、`pnpm audit:check` 通过 |

## 4. 残余与复核

- **未 push**：本次仅本地提交，未触发 GitHub 重扫、未改动既有豁免台账（24 High 豁免不变）。
- **后续**：推送后复核 Dependabot / Code Scanning 与 `pnpm security:alerts`，确认 js-yaml / ws 相关告警关闭且既有 high 24 豁免不变；若 GitHub 生成新告警且首修版本已满足，应随本 lock 自动关闭。
- **复核触发**：下一次依赖更新或周审计（2027-01-02）复核 `pnpm why js-yaml` / `pnpm why ws` 与 lock 版本。
- 未 push、未发布、未触发 release / tag / workflow_dispatch。
