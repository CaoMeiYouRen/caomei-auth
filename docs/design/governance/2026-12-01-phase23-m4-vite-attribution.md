# 2026-12-01 阶段 23 M4：Vite 8.4.0 覆盖率归因（M4.1）与锁文件元数据对齐（M4.2）

> **状态**：M4.1（归因）与 M4.2（锁文件元数据，替代方案）记录。复测在 PR #771 的 rebase 分支上完成，对照组为同一机器上的 `master`（`14affb2`）。
> **结论**：差额全部来自「JSON 模块不再产生语句计数」，**不是真实覆盖缺口**；PR #771 可合入，但需同批处理覆盖率口径（见 §4）。

## 1. 复测方法

| 组 | 内容 |
| :--- | :--- |
| 对照组 | `master` @ `14affb2`（vite 8.3.8），`pnpm i --frozen-lockfile` 后跑 `pnpm test:coverage` |
| 实验组 | PR #771 分支 rebase 到 `14affb2`（vite 8.4.0），同一命令 |
| 判定 | 比较 `coverage/coverage-final.json` 的逐文件语句总数与已覆盖数，而不是只看百分比 |

## 2. 结果

| 指标 | master（8.3.8） | PR #771（8.4.0） | 差额 |
| :--- | :--- | :--- | :--- |
| statements | 78.23%（7519/9611） | 77.89%（7365/9456） | −0.34 点；总数 −155、覆盖 −154 |
| branches | 65.31%（4244/6498） | 65.31%（4244/6498） | 0 |
| functions | 68.95%（1357/1968） | 69.00%（1358/1968） | +1 条（随机夹具） |
| lines | 78.44%（7295/9299） | 78.09%（7141/9144） | −0.35 点；总数 −155、覆盖 −154 |

`pnpm coverage:check` 在实验组报两条失败：statements 77.89% < 78.01、lines 78.09% < 78.21。

## 3. 逐文件归因

把两份 `coverage-final.json` 归一化路径后逐文件比对（136 个文件有差异），按扩展名聚合：

| 类别 | 语句总数差 | 已覆盖差 | 文件数 |
| :--- | :--- | :--- | :--- |
| `*.json`（i18n 语言包与配置） | **−155** | **−155** | 135 |
| 非 JSON 源码 | 0 | +1 | 1（`server/utils/demo-data-generator.ts` 的随机夹具分支） |

- 语言包每个文件此前贡献 1–5 条语句（`app.json` 5 条，其余 1 条），全部为 100% 覆盖。
- Vite 8.4 换用 Rolldown/oxc 的 JSON 处理路径后，JSON 模块不再生成语句计数，因此分子与分母同时减少；由于减少的部分原本是 100% 覆盖，整体百分比被拉低。
- 非 JSON 源码的语句总数完全一致（差分 0），覆盖数只多 1 条（`demo-data-generator` 的随机夹具分支），说明**没有任何测试丢失**，也没有模块从分母里消失。

## 4. 结论与后续

1. **PR #771 结论：条件合入**——差额为测量口径变化，不是「为了过门禁下调基线」的场景；在 §4.2 的口径改动落地（或同批更新基线并说明）之前，该 PR 保持阻塞，不得单独合并。
2. 合并前必须同批二选一，并在提交说明中写明：
    - **首选**：`vitest.config.ts` 的覆盖率统计排除 `**/*.json`（JSON 不承载可执行逻辑，把它计入分母只会在工具链升级时制造噪声），随后按排除后的数值重算 `coverage-baseline.json`；
    - 备选：保留现状，按 [测试规范](../../standards/testing.md) 的「覆盖率门禁」条目（阶段 18 D66 / 22 D94）更新基线，并同时满足「覆盖绝对数只增不减（排除 JSON 后核对）」「不跌破 `GLOBAL_HARD_FLOOR`」。
3. **优先级**：Nuxt 4.7.0 自带 Vite 8.4，M3 一旦合入同样会触发本次差额，因此该口径应与 M3/M4 一并落地，而不是等下次工具链升级再处理。
4. 排除 JSON 的改动登记为候选（见 `docs/plan/backlog.md` §3.2），不扩入 M4 当前范围；但它必须在 Vite 8.4 / Nuxt 4.7 任何一条合入之前完成，否则 `Test` 会因覆盖率门禁持续红灯。

## 5. M4.2：锁文件 specifier / peer 元数据对齐（2026-12-01）

### 5.1 全量重建的结论：不可行

按 D103 先尝试删除 `pnpm-lock.yaml` 后重建：

| 尝试 | 结果 |
| :--- | :--- |
| 删除锁文件 + `pnpm install --lockfile-only` | 直接失败：`ERR_PNPM_UNUSED_PATCH` —— `pnpm-workspace.yaml` 的 `patchedDependencies` 钉了 `@nuxt/test-utils@4.1.0`，而 `package.json` 写的是 `^4.1.0`，重建时会解析到 4.4.0，补丁失配 |

这个冲突本身是**隐患**：在精确锁定之前，任何一次锁文件重建都会因 `ERR_PNPM_UNUSED_PATCH` 直接失败（pnpm 对未匹配的 patch key 是报错而非静默跳过）。顺带证明 D103 的「只接受 specifier / peer 元数据变化」在当前依赖树下无法达成——先删 `node_modules/.pnpm/lock.yaml` 再重建会重新解析数百个传递依赖：`acorn`、`algoliasearch`、`browserslist`、`better-call` 等 5,854 行差异，属于版本漂移而非元数据对齐，按 D103 回退。

### 5.2 实际处置

1. **`@nuxt/test-utils` 精确锁定到 `4.1.0`**（与 `patchedDependencies` 一致），消除「重建即失败 / 补丁静默失效」的冲突；锁文件 importer 同步。
2. 其余 5 处 importer specifier 字面漂移（`file-type`、`mjml`、`zod`、`postcss`、`vite`）**保留**，并把原验收标准「差异仅限 specifier / peer 元数据」调整为「不做全量重建，只消除会导致重建失败或静默失效的冲突」。理由：这 5 个漂移值恰好等于 `pnpm-workspace.yaml` 同名 `overrides` 的范围（`postcss ^8.5.31`、`vite ^8.3.4`、`zod ^4.6.6`、`file-type ^22.0.2`、`mjml ^5.0.0-alpha.9`），说明锁文件写入的是 override 范围而非 manifest 范围；受控实验证明 pnpm 在两种范围内都不会主动改写已满足的 specifier，`--frozen-lockfile` 亦据此判定（实测通过）。手改字面值只会与 pnpm 的写入结果分叉，因此不做。
### 5.3 `@nuxt/test-utils` 的升级前置：该包带 patch（`patches/@nuxt-test-utils@4.1.0.patch`）。升级时必须同批更新 `patchedDependencies` key 与补丁文件，否则 Dependabot 在生成锁文件阶段就会失败（表现为「不再出 PR」而非红灯）；补丁退役条件是上游修复其 `useRouter()` 取值守卫后删除。
4. 重建过程产生的解析收敛逐条说明：
   - `@napi-rs/wasm-runtime` 1.2.3 条目删除，统一使用 1.2.6（消费者 `@unrs/resolver-binding-wasm32-wasi@1.12.2` 声明 `^1.1.4`，1.2.6 在范围内）；
   - `source-map-js`：`magicast@0.5.4` 与 `vite-plugin-vue-tracer@1.7.0`（均声明 `^1.2.1`）由 1.2.2 收敛到 1.2.4；`@intlify/message-compiler@11.4.18`、`sass@1.108.2` 仍使用 1.2.2，两版本并存，属按范围去重而非统一升级。

### 5.4 验证

- `pnpm i --frozen-lockfile` 通过（"Already up to date"）；冷装验证见 §5.5。
- `pnpm run build` 通过（3 分 22 秒，`Σ 57.7 MB` 与此前一致）。
- `pnpm run test` 239 文件 / 1787 用例全通过。
- 锁文件最终差异：`+5 / −12` 行，只涉及 importer specifier 与上述三处解析收敛。

### 5.5 冷装验证

在干净 worktree（无 `node_modules`，复制当前 `package.json` / `pnpm-lock.yaml` / `pnpm-workspace.yaml`）上执行 `pnpm install --frozen-lockfile`：

| 检查项 | 结果 |
| :--- | :--- |
| 安装耗时 | 16 秒（pnpm store 命中；`node_modules/.pnpm` 1932 项） |
| 补丁重放 | `@nuxt/test-utils` 4.1.0 安装成功，锁文件保留 41 处 `patch_hash` |
| 传递依赖收敛 | `source-map-js` 1.2.2 与 1.2.4 并存（按消费者范围各自解析，非强制统一）；`@napi-rs/wasm-runtime` 未装到根，属平台可选依赖，正常 |

结论：`--frozen-lockfile` 在干净环境可复现，补丁与收敛均成立。
