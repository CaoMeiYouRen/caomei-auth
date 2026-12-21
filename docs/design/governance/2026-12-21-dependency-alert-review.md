# 2026-12-21 依赖安全告警复核与处置结论

> **状态**：已完成复核；本轮**不修改依赖 / 构建配置**（尝试性局部 override 已回退），维持既有可审计延后与安全门禁通过。
> **范围**：GitHub Dependabot / Code Scanning open + dismissed 告警；来源 `scripts/security/check-alerts.mjs`、GitHub Dependabot API、`pnpm audit`、`pnpm why` 与仓库既有豁免 / 研判记录。
> **关联**：[tar 豁免复核](./2026-12-07-tar-exemption-review.md)、[2026-12-20 css-what 告警研判](./2026-12-20-css-what-advisory-triage.md)、[2026-12-20 安全审计](./2026-12-20-security-audit.md)、[backlog §3.1](../../plan/backlog.md#31-安全与合规)。

## 1. 告警清单与结论

| 来源 / 编号 | 级别 | 包 / 分组 | 修复版本 | 本轮结论 |
| :--- | :--- | :--- | :--- | :--- |
| Dependabot #388、#393–#400、#402–#405、#407–#411、#418–#420（21 条） | high | `tar`（构建期 `@vercel/nft → @mapbox/node-pre-gyp`） | 8.0.0 / 8.0.2（最新 8.1.12） | **延后（既有 no-fix 豁免至 2027-03-31，仍有效）**：上游 `@mapbox/node-pre-gyp@2.0.3` 最新版仍固定 `tar ^7.4.0`，tar 8 与 `dataStream.pipe(tar.extract(...))` 不兼容；仅构建期解包官方 registry 产物，无用户可控归档；不强制 override |
| Dependabot #406 | medium | `tar` | 8.0.0+ | **延后（与 high 同因，不登记豁免、不阻塞发布）**；随 tar 8 可用后一并修复 |
| Dependabot #412 | medium | `glob`（仅 `commitizen@4.3.2` 固定 `glob@7.2.3`） | 14.0.6 | **延后（CJS/API 兼容阻塞，不阻塞发布）**：`glob@14.0.6` 的 CJS 导出 `__esModule=true` / `default=undefined`，commitizen 4 按 `_interopRequireDefault(require('glob')).default.sync` 调用会失败；`pnpm-workspace.yaml` 已有 `commitizen>glob: ^7.2.3` 钉版；升级 commitizen 为 major 且 engines 高于项目声明；见 §3 |
| Dependabot #421–#423 | medium | `css-what` | 8.1.0（ESM-only） | **已按 `tolerable_risk` dismiss（2026-12-20）**：修复版本 ESM-only 会重演 Vercel `ERR_REQUIRE_ESM` 生产事故；本项目仅静态模板选择器，无不可信输入；复核条件见 [告警研判](./2026-12-20-css-what-advisory-triage.md) |
| Code Scanning #20 | high（已豁免） | `server/utils/oauth-client-view.ts` | false-positive | **维持既有 false-positive 豁免至 2027-05-31**（2026-11-05 复核记录） |
| Code Scanning open | — | — | — | **0 open** |

安全告警门禁（`scripts/security/check-alerts.mjs`）结果：critical 0 / high 22（全部已豁免：21 tar high + Code Scanning #20 误报）/ medium 5（不阻塞：css-what 3 dismissed + glob #412 + tar #406）/ low 0；门禁通过。

## 2. tar 复核（2026-12-21）

- `npm view @mapbox/node-pre-gyp@latest version dependencies.tar --registry=https://registry.npmjs.org`：`version = 2.0.3`，`dependencies.tar = ^7.4.0`（仍无支持 tar 8 的上游版本）。
- `npm view tar@latest version`：`8.1.12`（修复版本已发布，但 node-pre-gyp 的调用方式不兼容 tar 8 的 async `extract(options, files)` / `options.input`）。
- `pnpm why tar`：`tar@7.5.24 ← @mapbox/node-pre-gyp@2.0.3 ← @vercel/nft@1.11.18 ← nitropack@2.14.0 ← nuxt@4.7.1`，仅 `nuxt build` 文件追踪使用，运行时不解析外部归档，不接受用户可控输入。
- 既有 [tar 豁免复核](./2026-12-07-tar-exemption-review.md) 的 21 条 high `no-fix` 豁免继续有效至 **2027-03-31**；`.github/security-alert-exemptions.json` 无需变更。若上游发布声明支持 tar 8 的 node-pre-gyp，或新增 tar critical/high，按原复核动作重估；禁止强制 override（会破坏构建链）。

## 3. glob 复核（2026-12-21）

- 告警：#412 / GHSA-c6wh-w8c3-cv3g / CVE-2026-144291（`glob` 绝对 `ignore` 规则在 `root` / `cwd` 含 `{` `}` 时被 brace 展开绕过；影响 `<=14.0.5`，修复版本 14.0.6）。
- 依赖树：主依赖树已全部是 `glob@14.0.6`；仅 `commitizen@4.3.2` 的精确依赖 `glob: 7.2.3` 仍命中，`pnpm why glob` 确认单点来自 commitizen（devDependency）。
- **尝试与放弃的修复路径**：
  1. 在 `pnpm-workspace.yaml` 临时新增 `commitizen@4.3.2>glob: 14.0.6` / `glob@7.2.3: 14.0.6` override 并安装：无法覆盖既有 `commitizen>glob: ^7.2.3` 兼容钉版，且 `glob@14.0.6` CJS 导出 `default` 为 `undefined`；commitizen 4 的 `findup.js` 使用 `require('glob').default.sync`，强制 14.x 会让 `pnpm commit` 找不到配置（破坏提交入口）。该尝试性改动已回退，工作区恢复干净。
  2. 升级 `commitizen`：最新 `commitizen@6.1.0` 为 major 迁移（`engines: ^22.23.5 || ^24.22.3 || >=26.13.1`，高于项目 `engines: ^22.22.3 || ^24.15.0 || >=26.0.0`），且需重验 `pnpm commit`、`cz-conventional-changelog-cmyr` 适配与既有 commitizen 配置；按项目「不跨 major 破坏性迁移、先跟踪」原则不在本轮实施。
- **风险判断**：该告警需要调用方传入带 `{}` 的 `root`/`cwd` 且使用绝对 `ignore` 规则；commitizen 4 仅以 `glob.sync(pattern, { cwd, maxDepth: 1 })` 查找 `.czrc` / 项目配置，不使用 `ignore`，且仅影响本地/CI 的 `pnpm commit` 工具链，不影响运行时认证 / 生产服务。保持 open medium（不阻塞发布），未 dismiss 以保留可见性。
- **复核条件**：升级 `commitizen` major（同时评估 engines 与 `pnpm commit` / adapter 兼容）时重新评估；若上游提供兼容 commitizen 4 的 glob 7 修复 / 补丁，或项目 engines 提升到支持 commitizen 6 后再修复；在此之前保持 `commitizen>glob: ^7.2.3` 钉版。

## 4. 验证记录（2026-12-21）

| 检查 | 结果 |
| :--- | :--- |
| `pnpm install --frozen-lockfile --offline` | 通过（回退尝试性 override 后 lockfile / workspace 与 HEAD 一致） |
| `GH_TOKEN=$(gh auth token) node scripts/security/check-alerts.mjs` | 通过（critical 0 / high 22 豁免 / medium 5 非阻塞；Code Scanning 0 open） |
| `pnpm audit --registry=https://registry.npmjs.org` | 26 条：21 high（tar） + 5 moderate（css-what 3 dismissed、tar #406、glob #412）；无新增依赖漂移，不在本轮强制修复 |
| `pnpm typecheck` / `pnpm lint` / `pnpm lint:css` | 通过（lint 0 error / 23 既有 warning） |
| `pnpm test` | 282 文件 / 2150 用例通过 |
| `pnpm build` | 通过（1m54s；Nitro 72.10 MB） |
| `pnpm why tar` / `npm view @mapbox/node-pre-gyp@latest ...` | 见 §2，node-pre-gyp 仍固定 tar ^7.4.0 |
| `pnpm why glob` / `glob@14.0.6` CJS 导出检查 | 见 §3，`glob@14.0.6` `__esModule=true` / `default=undefined`，commitizen 4 不兼容 |
| 文档与规划门禁 | `pnpm planning:check` / `pnpm lint:md:check` / `pnpm docs:anchors` 通过（358 文件） |

## 5. 未覆盖 / 后续

- 未升级 `commitizen` 6 major；未变更项目 `engines`、commitizen 配置或 `cz-conventional-changelog-cmyr` 适配；`glob` #412 保持 open medium，待后续 commitizen major 迁移评估。
- 未修改 `.github/security-alert-exemptions.json`（21 条 tar high 与 Code Scanning #20 豁免不变）。
- 未强制 override `tar` / `glob`；不引入任何 ESM-only override，避免重演 2026-12-20 `css-what` 生产事故。
- 未 push / 未发布 / 未触发 release；本轮不修改运行代码或依赖。
