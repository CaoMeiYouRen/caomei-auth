# 2026-12-07 阶段 31 M3.1：tar high 豁免复核

> **状态**：M3.1 交付物，2026-12-07 复核；2026-12-08 增量复核见 §6。
> **依据**：[阶段 31 范围登记](./2026-12-07-phase31-registration.md) D163；[安全开发规范 §5.1.3](../../standards/security.md#513-发布前安全告警门禁-release-security-alert-gate)。
> **上一次复核**：[2026-12-02 阶段 25 tar 豁免复核](./2026-12-02-phase25-tar-exemption-review.md)（expiresAt 2026-12-31）。

## 1. 复核结论

| 项 | 结论 |
| :--- | :--- |
| 上游是否支持 tar 8 | **否**。`@mapbox/node-pre-gyp@2.0.3` 最新版仍声明 `tar: ^7.4.0`（`npm view @mapbox/node-pre-gyp version dependencies.tar`，2026-12-07） |
| tar 最新版本 | `8.1.4`（`npm view tar version`，2026-12-07）；tar 8 的 `extract` 改为 async 且需 `options.input`，与 node-pre-gyp 的 `dataStream.pipe(tar.extract(...))` 不兼容 |
| 调用链是否仍为构建期 | **是**。`pnpm why tar`：`tar@7.5.24 ← @mapbox/node-pre-gyp@2.0.3 ← @vercel/nft@1.11.18 ← nitropack@2.14.0 ← nuxt@4.7.1`，仅 `nuxt build` 文件追踪使用；运行时不解析外部归档 |
| 是否有用户可控输入 | **否**。只在构建期解包官方 registry 产物 |
| 处置 | **续期 3 个月**：`expiresAt` 2026-12-31 → **2027-03-31**，19 条 Dependabot high 全部续期，`tracking` 指向本文 |

## 2. 豁免清单变更

| 项 | 变更前 | 变更后 |
| :--- | :--- | :--- |
| 条目数 | 19 条 Dependabot tar（`no-fix`）+ 1 条 code-scanning #20（`false-positive`） | 不变（20 条） |
| 定位字段 | `source: dependabot` + `alertNumber` + `ghsaId` | 不变 |
| `category` | `no-fix` | 不变（上游仍无支持 tar 8 的版本） |
| `expiresAt` | `2026-12-31` | `2027-03-31` |
| `tracking` | `docs/design/governance/2026-12-02-phase25-tar-exemption-review.md` | 本文 |
| `reason` | 2026-12-02 版本 | 不变（上游仍无支持 tar 8 的版本） |
| `note` | 2026-12-02 版本 | 追加 2026-12-07 复核证据（上游版本、tar 最新版、调用链） |

> code-scanning #20（`false-positive`，expiresAt 2027-05-31）本次不动；其复核依据见 [2026-11-05 CodeQL #20 复核](./2026-11-05-codeql-20-review.md)。

## 3. 证据

```text
$ npm view @mapbox/node-pre-gyp version dependencies.tar
version = '2.0.3'
dependencies.tar = '^7.4.0'

$ npm view tar version
8.1.4

$ grep -n "const extract" node_modules/tar/dist/commonjs/extract.js
const extract = async (options, files) => {

$ pnpm why tar
tar@7.5.24
└─┬ @mapbox/node-pre-gyp@2.0.3
  └─┬ @vercel/nft@1.11.18
    └─┬ nitropack@2.14.0
      └─┬ @nuxt/nitro-server@4.7.1
        └─┬ nuxt@4.7.1
```

## 4. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 豁免续期变成永久豁免 | 每次续期 3 个月并写明上游版本与复核日期；到期未复核自动阻塞发布 |
| 上游发布 tar 8 支持后忘记移除 | `expiresAt` 到期复查；`pnpm security:alerts` 在 `release` / `weekly` 门禁中持续比对 |
| 构建期解包被投毒 | 只解包官方 registry 产物，不接受用户可控归档；依赖来源由 lockfile 与 `minimumReleaseAge` 约束 |
| tar 8 强制 override 破坏构建 | 不 override；等 `@mapbox/node-pre-gyp` 支持后再升级，升级时跑全量门禁与 `pnpm build` |

## 5. 复查计划

- **触发条件**：`@mapbox/node-pre-gyp` 发布声明 `tar ^8` 的版本，或 tar 8 出现新的 high / critical 告警。
- **截止日期**：2027-03-31（到期未复核即阻塞发布）。
- **复核动作**：重跑本文 §3 命令 + `pnpm security:alerts --scope=release`，更新 `.github/security-alert-exemptions.json` 与本记录。

## 6. 2026-12-08 复核（新增两条告警）

2026-12-08 上游新发布 2 条 tar 安全公告（与 `54683648` 阶段 32 推送时点相邻，无因果关系），Security alert gate 因此阻塞，均为同一 tar 批次：

| 告警 | CVE | GHSA | 说明 | 修复版本 |
| :--- | :--- | :--- | :--- | :--- |
| #419 | CVE-2026-140118 | GHSA-343g-5v7x-x325 | 异步解包 linkpath 无上限，getDirs 二次复杂度导致 OOM DoS | tar 8.0.0 |
| #420 | CVE-2026-140119 | GHSA-5qxq-cgm8-6j7r | 深层 symlink linkpath 导致堆耗尽 DoS | tar 8.0.0 |

复核命令与结果：

```bash
npm view tar version                     # 8.1.5
npm view @mapbox/node-pre-gyp version    # 2.0.3
npm view @mapbox/node-pre-gyp dependencies.tar  # ^7.4.0
```

门禁实测：`pnpm security:alerts` → 「安全告警门禁通过：已豁免 high 22 个（21 条 tar + 1 条 code-scanning #20），非阻塞 2 个」。

结论：修复仍要求 tar 8，`@mapbox/node-pre-gyp` 最新版仍声明 `^7.4.0`，tar 8 不可达；项目只在构建期解包官方 registry 产物，不接受用户可控归档。两条告警按 `no-fix` 并入同一豁免批次（`expiresAt` 2027-03-31），到期或上游支持 tar 8 时重新评估并删除。
