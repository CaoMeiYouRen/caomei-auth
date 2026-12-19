# 2026-12-20 生产事故：css-what 8.1.0 ESM override 导致 auth.cmyr.dev 全部路由 500

> **状态**：已恢复（生产 `/login` 200、`/api/auth/ok` 200、`/` 与 `/api/health` 302 → `/login`，无 5xx）。
> **时间线（Asia/Shanghai）**：2026-12-20 03:01 Vercel 部署 `168084dd` 完成 → 03:09:08 收到 `[auth.cmyr.dev 检测] [🔴 Down] Request failed with status code 500` 告警 → 03:10 复现全部路由 500（`x-vercel-error: FUNCTION_INVOCATION_FAILED`）→ 03:12 定位根因并完成本地回归 → 03:14 推送修复 `8b7b1a46` → 03:16 Vercel 部署 `8692437180` 成功并恢复。
> **根因提交**：阶段 41 M1.1 `2944b8bb`（`pnpm-workspace.yaml` 强制 `css-what: 8.1.0`）。
> **修复提交**：`8b7b1a46`（`fix(deps): 回滚 css-what 8.1.0 override 修复生产 500`）。

## 1. 根因与证据

- **线上日志（部署平台 03:01–03:10，`/api/auth/ok`、`/login`、`/api/health`、`/`）**：所有请求同一错误：

  ```text
  Error [ERR_REQUIRE_ESM]: require() of ES Module /var/task/node_modules/css-what/dist/index.js
  from /var/task/node_modules/cheerio-select/lib/index.js not supported.
  ...
  Node.js process exited with exit status: 1
  ```

- **依赖链**（`pnpm why css-what`，修复前）：`caomei-auth → mjml@5.4.1 → mjml-core → juice@11.1.1 → cheerio@1.0.0 → cheerio-select@2.1.0 → css-what`（另有 `cheerio@1.2.0` / `svgo → css-select@6 → css-what`）。`cheerio-select@2.1.0` 为 CommonJS 包，使用 `require('css-what')`；`css-what@8.x` 为纯 ESM（`package.json` 无 CommonJS 入口），在 Vercel `/var/task` 运行时的 CJS `require()` 触发 `ERR_REQUIRE_ESM`。
- **为何本地未发现**：本地 `pnpm build`、邮件渲染单测在构建链中有内联 / 转译路径，未覆盖 Vercel serverless 将 `cheerio-select` / `css-what` 作为外部 CJS 模块加载的运行时路径；`pnpm why` / `pnpm audit` 只验证版本与告警，不执行打包产物在 Node 运行时的 `require()`。
- **引入时间**：`2944b8bb` 于 2026-12-19 推送并随 `168084dd` 部署到 Vercel Production（`deployment 8692237977`，19:01:20Z），随后告警。此前 `889973d7` 生产部署（`8686757804`）正常。
- **证据**：修复前 `curl https://auth.cmyr.dev/`、`/login`、`/api/health`、`/api/auth/ok` 均返回 HTTP 500 + `x-vercel-error: FUNCTION_INVOCATION_FAILED`；修复后见 §3。

## 2. 止血与修复

1. 回滚 `pnpm-workspace.yaml` 的 `css-what` override，并把 `pnpm-lock.yaml` 恢复为 `30712a52`（阶段 41 M1.1 前）状态：`css-what` 解析为 `cheerio-select` / `css-select@5` 的 `6.2.2` 与 `css-select@6` / `svgo` 的 `7.0.0`（均为 CommonJS 兼容版本）。
2. 验证：
   - `pnpm install --frozen-lockfile --offline` 通过；
   - `node` CJS `require('cheerio-select')` + 邮件渲染相关 5 个测试文件 38 用例通过；
   - `pnpm build` 通过（1m 32s，Nitro 72.09 MB）；
   - `pnpm typecheck`、`pnpm lint`（0 error / 23 既有 warning）、`pnpm lint:css`、`pnpm test:coverage`（282 文件 / 2149 用例）通过。
3. 提交 `8b7b1a46` 并推送 `master`（`168084dd..8b7b1a46`），触发 Vercel Production 部署 `8692437180`（19:16:21Z 开始，19:16:22Z 状态 success）。
4. 取舍：回滚后 `css-what` 3 条 medium Dependabot 告警（#421–423）重新存在，按发布前安全告警门禁 medium 不阻塞发布继续跟踪；详见 [backlog §3.1](../../plan/backlog.md#31-安全与合规)。

## 3. 恢复验证

| 检查 | 结果 |
| :--- | :--- |
| Vercel deployment `8692437180`（`8b7b1a46`） | status `success`，`https://caomei-auth-gxm6ibwaq-caomeiyourens-projects.vercel.app` |
| `GET https://auth.cmyr.dev/login` | **200**（`text/html`，zh-CN 登录页） |
| `GET https://auth.cmyr.dev/api/auth/ok` | **200**（`{"ok":true}`） |
| `GET https://auth.cmyr.dev/` | 302 → `/login`（非 5xx） |
| `GET https://auth.cmyr.dev/api/health` | 302 → `/login`（非 5xx；该路径受既有语言/登录跳转逻辑影响，非 500） |
| 线上日志 | 部署平台 Logs 的 `ERR_REQUIRE_ESM` / `FUNCTION_INVOCATION_FAILED` 不再出现（修复后请求全部正常响应） |

## 4. 防复发

1. **打包产物运行时冒烟**：涉及新增 / 修改依赖 override 或 serverless 外部依赖时，必须对实际构建产物（或 Vercel Preview）执行 CJS `require()` / 核心路由冒烟，不只看本地 `pnpm build` 与单测。
2. **ESM/CJS 兼容性检查**：使用 `pnpm why` 与 `publint` / `attw` 或检查目标包 `type` / `exports`；`css-what` 8.x 这类 ESM-only 包不得通过全局 override 强推到 CJS 依赖链。
3. **分阶段发布**：依赖 override 先走 Preview / 观察，确认无 `ERR_REQUIRE_ESM` 后再合并生产；保留一键回滚 commit 的能力。
4. **`css-what` 候选重新评估条件**：仅当 `cheerio-select` / `css-select` 上游升级支持 ESM（或提供双格式入口）时再启用；或改用 CJS 兼容的已修复版本（当前无）；3 条 medium 告警已按 [告警研判](./2026-12-20-css-what-advisory-triage.md) 以 `tolerable_risk` dismiss（非阻塞），满足复核条件时重开。
5. **事故 / 告警演练**：依赖类告警修复后验证生产路由五路径（`/`、`/login`、`/api/health`、`/api/auth/ok`、管理端登录后页面）。

## 5. 未覆盖边界

- 未回滚 Vercel 上一可用部署作为兜底（修复部署已直接成功）；未保存部署平台完整原始日志文件（仅按用户提供的日志与 curl 复现取证）。
- `/api/health` 仍返回 302 → `/login`（既有路由行为，不是 5xx 异常）；如需公开健康检查 200，另行评估。
- 未修改 `cheerio-select` / `css-select` 上游依赖；`css-what` medium 告警已按 [研判记录](./2026-12-20-css-what-advisory-triage.md) dismiss 为 `tolerable_risk` 并保留复核条件。
