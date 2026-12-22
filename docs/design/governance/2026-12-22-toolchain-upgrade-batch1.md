# 2026-12-22 工具链升级（跨项目 Batch1）

> **状态**：已完成本仓工具链升级与回归验证；仅升级开发工具链，不改变运行时代码或产物行为。
> **基线**：`HEAD 5a5f5869`（`master`，工作区干净，本地与 `origin/master` 一致）。
> **范围**：ESLint 9→10 与共享配置 3.0.0、Vitest 4→5 与 coverage-v8 同版本配对；TypeScript 7 按用户要求继续暂缓。

## 1. 现状核对与实际升级

- `package.json` 原版本：`eslint ^9.39.2`、`eslint-config-cmyr ^2.3.1`、`eslint-plugin-vue ^10.12.1`、`vitest ^4.1.12`、`@vitest/coverage-v8 ^4.1.12`、`@nuxt/test-utils 4.1.0`、`typescript ^6.0.3`。
- 远端无 open PR；`gh pr list --state open` 为空；Dependabot open 告警中无 eslint / vitest / typescript 相关条目；本轮不重复已完成升级。
- 实际升级（仅 devDependencies 与配套锁文件/测试适配）：

| 包 | 变更 | 原因 / 兼容性 |
| :--- | :--- | :--- |
| `eslint` | `^9.39.2` → `^10.17.0` | 新版主版本；Node engines `^20.19 \|\| ^22.13 \|\| >=24` 已满足项目 `^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0` |
| `eslint-config-cmyr` | `^2.3.1` → `^3.0.0` | 共享配置 3.0.0 要求 ESLint `^10.0.0`、`eslint-plugin-vue >=10.13.0`；Node `^22.13 \|\| >=24` 已满足 |
| `eslint-plugin-vue` | `^10.12.1` → `^10.14.0` | 对齐共享配置 peer；peer 支持 ESLint 10 |
| `vitest` | `^4.1.12` → `^5.1.2` | 新版主版本；peer `vite ^6.4 \|\| ^7 \|\| ^8`、项目 Vite 8.4.0 满足；Node engines `^22.12 \|\| ^24 \|\| >=26` 已满足 |
| `@vitest/coverage-v8` | `^4.1.12` → `^5.1.2` | 与 `vitest` 同版本配对（`5.1.2` peer 精确要求 `vitest 5.1.2`） |
| `@nuxt/test-utils` | `4.1.0` → `4.5.0` | 4.1.0 peer 仅 `vitest ^4.0.2`，无法兼容 Vitest 5；4.5.0 peer 为 `^4.0.2 \|\| ^5.0.0`，并同步迁移 Nuxt 4.7.1 适配 |
| `vue-eslint-parser`（transitive） | `10.4.1` → `10.5.1` | `eslint-plugin-vue@10.14.0` peer 要求 `^10.5.1`（`@nuxt/eslint-config` 解析到的 `10.13.0` 也要求 `^10.4.2`）；`pnpm update vue-eslint-parser --depth Infinity` 对齐最新满足 peer 的 10.5.1，消除新 peer 警告 |
| `typescript` | 维持 `^6.0.3` | 按用户明确要求 **TS7 暂缓**，不纳入本轮 |

- 上述直接升级带出的传递依赖变化（逐项归因，无无关大版本漂移）：
  - `typescript-eslint` 与 `@typescript-eslint/*` 由 `8.62.1` 升至 `8.76.0`（`eslint-config-cmyr@3.0.0` 依赖 `typescript-eslint ^8.76.0`），支持 ESLint 10 与 TS 6.0.3；
  - `@stylistic/eslint-plugin` 新增 `6.1.0`（`eslint-config-cmyr@3.0.0` 直接依赖），与 `@nuxt/eslint-config@1.17.0` 使用的 `5.10.0` 并存（见 §5）；
  - `eslint-plugin-import-x` 新增 `4.20.4`（`eslint-config-cmyr@3.0.0` 依赖 `^4.20.3`），与 `@nuxt/eslint-config@1.17.0` 使用的 `4.17.1` 并存；共享配置 3.0.0 已用 `import-x` 替代旧 `eslint-plugin-import@2.32.0`（旧包及 `eslint-module-utils` / `array-includes` 等传递包移除）；
  - `@nuxt/test-utils@4.5.0` 依赖 `@nuxt/kit ^4.7.1`、`@nuxt/devtools-kit ^3.4.4`、`oxc-walker`、`package-manager-detector` 等，旧 `@nuxt/kit@3.21.11`、`@nuxt/devtools-kit@2.7.0`、`magicast@0.5.4`、`exsolve@1.1.1`、`nypm@0.6.9`、`unplugin@3.3.0` 等旧传递版本随之移除；
  - Vitest 5 / ESLint 10 自身拆包更新：`@vitest/*` 统一 `5.1.2`（内联 expect、`@vitest/runner` 不再是独立包）、`chai@6.3.0`、`eslint-scope@9.1.3`、`@eslint/*@10.x`、`file-entry-cache@11`、`@unrs/resolver-binding-*` 等均为新主版本必需依赖。

- `@nuxt/test-utils` 的既有 `useRouter()` / `nuxtApp._route` 取值守卫补丁在 4.5.0 中仍未上游修复，已同步迁移为 `patches/@nuxt-test-utils@4.5.0.patch`、更新 `pnpm-workspace.yaml` 的 `patchedDependencies` key 与 `.nuxtrc` 的 `setups.@nuxt/test-utils="4.5.0"`；补丁退役条件仍为上游修复该取值守卫。
- `pnpm update @nuxt/test-utils --depth Infinity` 将 `vitest-environment-nuxt@2.0.0` 的依赖从旧 `@nuxt/test-utils@4.1.0` 收敛到 4.5.0，修复 Vitest 5 下 `vitest/environments` 入口已被移除导致的 Nuxt 环境启动失败。
- 无运行时代码/依赖升级；`package.json` 的 `private: true` 保持不变；Node engines 无需调整。

## 2. Vitest 5 测试兼容适配

- `tests/unit/composables/use-security-settings.spec.ts`、`use-security-settings-sessions.spec.ts`：Vitest 5 + Happy DOM 下 `navigator` / `Blob` 位于 `GlobalWindow` 只读/受限属性，原 `global.navigator = ...` 赋值报 `TypeError`；改用 `vi.stubGlobal('navigator', ...)` / `vi.stubGlobal('Blob', ...)`，测试断言不变。
- `tests/unit/server/audit-log.spec.ts`、`audit-hooks.spec.ts`：在 Vitest 5 的 Nuxt 环境中，setup 注入的 `loggerMock` 与测试文件导入的 mock 实例不再共享同一模块实例；两文件均为纯 Node 服务端工具单测，增加 `// @vitest-environment node` 显式使用 Node 环境（与既有 `login-events-plugin.spec.ts` 等服务端单测一致）。
- 未发现 `toHaveTextContent`、`sequential` 等 Vitest 5 破坏性 API 使用。

## 3. Commit type 与发布判断

- 本仓为 `private: true` 的应用仓库，本轮只改动 devDependencies、测试适配与补丁/锁文件，不影响应用运行时产物，不需要发布新的 npm 包。
- `semantic-release-cmyr-config` 使用 `@semantic-release/commit-analyzer` 默认规则（仅 `feat` / `fix` / `perf` / `revert` / breaking 等触发版本）；`chore` / `build` 不匹配任何 release 规则，因此采用 `chore(deps): ...` 类型提交不会触发 semantic-release 新版本或 npm 发布。
- `.github/workflows/release.yml` 的 `push` 触发已注释，仅 `workflow_dispatch` / `schedule` 触发；按既有授权推送 `master` 只触发 Test / Publish Docker Image / VitePress / CodeQL / TODO 等 CI，不触发 Release/npm。未手动触发 release/npm。

## 4. 验证记录

| 检查 | 结果 |
| :--- | :--- |
| `pnpm install --frozen-lockfile --offline` | 通过 |
| `pnpm test:coverage` | 284 文件 / 2157 用例通过；Statements 80.35% / Branches 69.01% / Functions 74.25% / Lines 80.51%；`pnpm coverage:check` 通过 |
| `pnpm test:i18n` | 5 文件 / 40 用例通过 |
| `pnpm lint` | 0 error / 23 既有 warning（共享配置 3.0 仍提示 `@stylistic` 两个 deprecated rule 名称，仅提示不阻断） |
| `pnpm lint:css` / `pnpm typecheck` | 通过 |
| `pnpm build` | 通过（4m05s；Nitro 74.86 MB） |
| `pnpm peers check` | 仅余既有 `stylelint` / `cssnano` peer 警告；本轮新增的 `vue-eslint-parser` 与 `@nuxt/test-utils` peer 警告已清零 |
| `pnpm ai:check` / `pnpm audit:check` / `pnpm planning:check` / `pnpm lint:md:check` / `pnpm docs:anchors` | 通过 |

## 5. 残留事项与风险

- `eslint-config-cmyr@3.0.0` 仍使用 `@stylistic` 已废弃规则名（`array-bracket-spacing` / `object-curly-spacing`），运行 lint 时输出 deprecation 提示；需上游更新规则映射，非本仓阻塞。
- `eslint-plugin-vue` 在锁文件中同时存在 `10.14.0`（直接与共享配置）和 `10.13.0`（`@nuxt/eslint-config@1.17.0` 的依赖解析由 `10.12.1` 升到 `10.13.0`），功能正常，待 `@nuxt/eslint` / 锁文件后续统一收敛；`@stylistic/eslint-plugin` 同样存在 `5.10.0`（`@nuxt/eslint-config`）与 `6.1.0`（`eslint-config-cmyr@3.0.0`）两版本并存。
- Vitest 5 的 Nuxt 环境中 setup logger mock 与测试导入实例分离问题仅在两个纯服务端单测上规避；后续若新增 Nuxt 环境测试断言 `tests/mocks/logger`，需使用 `// @vitest-environment node` 或改为共享同一 mock 实例。
- `patches/@nuxt-test-utils@4.5.0.patch` 仍为本地补丁，待上游修复 `useRouter()` / `nuxtApp._route` 取值守卫后删除。
- TypeScript 7 按约定继续暂缓；本轮未升级 `stylelint` / `cssnano` 等既有 peer 告警相关依赖，避免无关大版本扩散。
- `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 由 pnpm 自动追加 `eslint-plugin-vue@10.14.0`（安装时新版本年龄策略），待其自然过期后可清理。
