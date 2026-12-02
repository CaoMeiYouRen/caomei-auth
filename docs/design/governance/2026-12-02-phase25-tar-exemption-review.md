# 2026-12-02 阶段 25 M4.2：`tar` 告警豁免到期前复核

> 对应阶段 25 M4.2 / D118；豁免清单见 [`.github/security-alert-exemptions.json`](../../../.github/security-alert-exemptions.json)。
> 结论：**上游仍不支持 tar 8，16 条 `no-fix` 豁免继续有效，到期日维持 2026-12-31**。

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
- 16 条 tar `no-fix` 豁免（#388 / #393–#400 / #402–#405 / #407–#409）状态与实际一致，`tracking` 统一指向本复核记录。
- 到期（2026-12-31）或上游声明支持 tar 8 后，按同一表格重新取证并决定升级或续期；已修复的告警必须删除豁免。

## 3. 复核触发条件

- `@mapbox/node-pre-gyp` 发布声明 `tar ^8` 的版本；
- `@vercel/nft` 更换归档解包实现；
- 豁免到期日；
- 新增 tar 安全告警需要合并到同一批次。
