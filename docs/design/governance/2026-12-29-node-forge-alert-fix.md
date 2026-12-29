# 2026-12-29 依赖安全告警修复（node-forge 1.4.4 → 1.5.0）

> **状态**：已完成本地 override 提升、lockfile 更新与验证，**尚未 push**。
> **范围**：仅 `node-forge` 两条 HIGH 告警（GHSA-9qhm-wq3j-j774 / GHSA-q5xr-2c22-5qfr）；未升级其他依赖、未修改运行时代码。
> **关联**：[SF-06 回滚记录](./2026-12-25-database-tls-default-policy.md#7-2026-12-29-回滚记录当前生效口径)、[2026-12-22 依赖安全告警修复](./2026-12-22-dependency-security-fix.md)、[审计状态](./audit-status.md)。

## 1. 告警核实

| 告警 | GHSA / CVE | 影响范围 | 首修版本 | 仓库锁定 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Forge：`forge.http` 主机名校验忽略 subjectAltName | GHSA-9qhm-wq3j-j774 / CVE-2026-159117（HIGH，Dependabot #436） | `>= 1.4.3, < 1.5.0` | `1.5.0` | `1.4.4 → 1.5.0` | 受影响，升级修复 |
| Forge：base64 数据错位 `=` 可篡改证书而不破坏签名 | GHSA-q5xr-2c22-5qfr / CVE-2026-161164（HIGH，`pnpm audit` id 1254938） | `<= 1.4.5` | `1.4.6` | `1.4.4 → 1.5.0` | 受影响，升级修复 |

- 2026-12-29 核实：`pnpm why node-forge` 仅一个版本 `node-forge@1.4.4`，唯一路径为 `caomei-auth` 的生产依赖 `nuxt@4.7.1`（含 `@sentry/nuxt@11.20.0 → nuxt`）→ `@nuxt/nitro-server@4.7.1` → `nitropack@2.14.0` → `listhen@1.10.1` → `node-forge@1.4.4`；dev 侧 `@nuxt/test-utils@4.5.0` 共用同一链路。
- 同版本另有 5 条 node-forge 公告（2 moderate、3 low，如 GHSA-v27q-xm59-5w47、GHSA-j9p8-jr9h-jf4f、GHSA-4f24-j528-49r3、GHSA-8vcw-c7rf-mfwq、GHSA-cr65-7wx4-q5vw），首修版本均 `<= 1.5.0`，本次一并由 `1.5.0` 覆盖。
- 上述第二条 HIGH 在 2026-12-29 查询时已出现在 npm 官方 registry `pnpm audit` 与 GitHub 全局 advisory API，但尚未出现在仓库 Dependabot open alerts（当时仅 #436 HIGH、#434 / #435 LOW）；判断为 GitHub 告警扫描滞后，升级后同样应关闭。

## 2. 暴露面与可达性

- 应用源码（`app/`、`server/`、`utils/`、`lib/`、`scripts/` 等）无 `node-forge` 直接引用。
- `listhen@1.10.1` 仅使用 `forge.pki.*`、`forge.asn1`、`forge.pkcs12` 等本地证书生成 / 打包工具，未调用 `forge.http`，也未见证书链校验调用；`nitropack` 中 `listhen` 仅用于 dev / CLI 监听路径。
- 生产构建产物 `.output/server` 不含 `node-forge` / `listhen` 实际导入；`Dockerfile` 生产阶段只复制 `/app/.output`，入口为 `node .output/server/index.mjs`。因此业务运行请求路径不可达，仍按 HIGH 依赖告警修复。

## 3. 修复实现

- `pnpm-workspace.yaml`：`overrides.node-forge` 由 `^1.4.4` 提升至 `^1.5.0`，注释记录两条 HIGH 公告与保留的 2026-12-02 `GHSA-w73w-hhm4-q25p`（Dependabot 391）下限。
- `pnpm install`：仅 `node-forge` 由 `1.4.4` 更新为 `1.5.0`；`pnpm-lock.yaml` 仅 overrides 声明、`node-forge@1.5.0` 包记录与 `listhen` 依赖引用 4 处变化，无其他依赖变更。
- 上游 `listhen@1.10.1` 声明 `node-forge: ^1.4.0`，`1.5.0` 满足其范围，无需升级 Nuxt / Nitro / listhen；`node-forge@1.6.0` 于 2026-12-29T00:21Z 刚发布，受默认最小发布年龄策略未选入，`1.5.0` 已覆盖全部已知公告（GitHub advisory API 查询 `1.5.0` / `1.6.0` 均无命中）。

## 4. 验证记录

| 检查 | 结果 |
| :--- | :--- |
| `pnpm why node-forge` | 唯一版本 `node-forge@1.5.0`，路径仍经 `listhen@1.10.1` |
| 应用源码引用检索 | 无 `node-forge` 直接引用 |
| `pnpm lint` | 通过（0 error / 23 既有 warning） |
| `pnpm lint:css` / `pnpm typecheck` | 通过 |
| `pnpm test` | 294 文件 / 2224 用例通过 |
| `pnpm build` | 通过（2m36s；client 10.19 MB / server 8.82 MB / Nitro 75.00 MB） |
| `pnpm audit --prod --registry=https://registry.npmjs.org --json` | `node-forge` 告警 7 → 0；全局 high 26 → 24、moderate 10 → 8、low 3 → 0 |
| `GH_TOKEN=$(gh auth token) pnpm security:alerts` | 本地运行未通过：远程 Dependabot 仍保留旧锁文件的 #436 high（open，未豁免）导致阻塞项 1；#434/#435 low 仍在非阻塞列表。未 push 无法触发 GitHub 重扫，预期 push 后自动关闭 |

## 5. 残余与复核

- **远程告警状态**：当前未 push，GitHub 依赖图仍对应旧 lockfile；push 后需确认 Dependabot #436（GHSA-9qhm-wq3j-j774）、#434（GHSA-8vcw-c7rf-mfwq）、#435（GHSA-cr65-7wx4-q5vw）自动关闭；若 GHSA-q5xr-2c22-5qfr 后续生成新告警，同样应因 `1.5.0` 自动关闭或不再生成。
- **无需豁免**：本次未新增 / 修改安全告警豁免。
- **复核触发**：下一次依赖更新或周审计（2027-01-02）复核 `pnpm why node-forge` 与 Dependabot 状态；如上游 `listhen` / `nitropack` 提升下限且不再需要 override，可移除 override 并复查锁文件。
- 未 push、未发布、未触发 release / tag / workflow_dispatch。
