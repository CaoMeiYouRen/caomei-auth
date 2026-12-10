# 2026-12-02 阶段 25 M4.2：`tar` 告警豁免到期前复核

> 对应阶段 25 M4.2 / D118；豁免清单见 [`.github/security-alert-exemptions.json`](https://github.com/CaoMeiYouRen/caomei-auth/blob/master/.github/security-alert-exemptions.json)。
> 结论：**上游仍不支持 tar 8，19 条 `no-fix` 豁免继续有效（含 §4 的 2026-12-03 增量 #410 / #411 与 §5 的 2026-12-05 增量 #418），到期日维持 2026-12-31**。

## 1. 复核事实（2026-12-02）

| 项 | 结果 | 证据 |
| :--- | :--- | :--- |
| `tar` 最新版 | `8.0.5` | `npm view tar version` |
| `@mapbox/node-pre-gyp` 最新版 | `2.0.3`，依赖 `tar ^7.4.0` | `npm view @mapbox/node-pre-gyp version dependencies` |
| `@vercel/nft` 最新版 | `1.11.18`，依赖 `@mapbox/node-pre-gyp ^2.0.0` | `npm view @vercel/nft version dependencies` |
| 项目实际安装 | `tar@7.5.24` | `pnpm-lock.yaml` |
| 升级路径 | 无：`tar` 的唯一入口是构建期的 `@vercel/nft → @mapbox/node-pre-gyp`，上游未声明 `^8` | 依赖链与 D118 一致 |

## 2. 结论与处置

- `tar` 8 的阻断点仍是调用约定变化：`extract` 改为 async 且必须经 `options.input` 传入数据源；`node-pre-gyp` 的 `dataStream.pipe(tar.extract(...))` 会抛 `TypeError`。强升会让构建期文件追踪失效。
- 运行时不受影响：项目只在构建期解包官方 registry 产物，不接受用户可控归档。
- 16 条 tar `no-fix` 豁免（#388 / #393–#400 / #402–#405 / #407–#409）状态与实际一致，`tracking` 统一指向本复核记录；2026-12-03 新增 #410 / #411 后共 18 条，2026-12-05 新增 #418 后共 19 条，增量见 §4 / §5。
- 到期（2026-12-31）或上游声明支持 tar 8 后，按同一表格重新取证并决定升级或续期；已修复的告警必须删除豁免。

## 3. 复核触发条件

- `@mapbox/node-pre-gyp` 发布声明 `tar ^8` 的版本；
- `@vercel/nft` 更换归档解包实现；
- 豁免到期日；
- 新增 tar 安全告警需要合并到同一批次。

## 4. 2026-12-03 增量复核（新增告警并入本批次）

| 告警 | GHSA | CVE | 级别 | 受影响范围 | 处置 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| #410 | GHSA-9hmx-4f52-v64x | CVE-2026-140231 | high | `< 8.0.0` | `no-fix` 豁免，并入本批次 |
| #411 | GHSA-xm6h-2993-3ch9 | CVE-2026-140230 | high | `< 8.0.0` | `no-fix` 豁免，并入本批次 |
| #406 | GHSA-p96f-8xj2-g85p | CVE-2026-140237 | medium | `>= 7.0.0, < 8.0.0` | 不阻塞发布，仅记录，随上游支持 tar 8 时修复 |

复核事实（2026-12-03）：`npm view @mapbox/node-pre-gyp version dependencies.tar` → `2.0.3` / `^7.4.0`；`2.0.4-pre.0` 同样声明 `^7.4.0`；`tar` dist-tags `latest=8.1.0`，7.x 最新仍为 `7.5.24`；Dependabot 对 tar 的 security update 仍报 `security_update_not_possible`（latest resolvable 7.5.24 / lowest non-vulnerable 8.0.2）。结论不变：三条告警均只能由 tar 8 修复，而 tar 8 的 `extract` 异步化与 `node-pre-gyp` 调用约定不兼容，豁免继续有效至 2026-12-31。

截至本次复核，tar 批次共 18 条 high `no-fix` 豁免（#388 / #393–#400 / #402–#405 / #407–#411），另有 1 条 medium（#406）按 §5.1.3 仅记录。

## 5. 2026-12-05 增量复核（新增告警并入本批次）

| 告警 | GHSA | CVE | 级别 | 受影响范围 | 处置 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| #418 | GHSA-9239-v992-p74f | CVE-2026-140229 | high | `< 8.0.0` | `no-fix` 豁免，并入本批次 |

复核事实（2026-12-05）：`tar` 仍为 7.x 最新 `7.5.24`，`@mapbox/node-pre-gyp` 仍声明 `tar ^7.4.0`；#418 的修复版本为 tar 8.x，与既有批次同源。结论不变：豁免继续有效至 2026-12-31。

截至本次复核，tar 批次共 19 条 high `no-fix` 豁免（#388 / #393–#400 / #402–#405 / #407–#411 / #418），另有 1 条 medium（#406）按 §5.1.3 仅记录。
