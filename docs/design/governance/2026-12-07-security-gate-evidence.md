# 2026-12-07 阶段 31 M3.3：发布前安全告警门禁证据

> **状态**：M3.3 交付物，2026-12-07 本地复跑。
> **命令**：`GH_TOKEN=$(gh auth token) pnpm security:alerts --scope=release --report=/tmp/opencode/security-release.md`
> **结论**：**通过**（critical 0 / high 20 全豁免 / medium 2 非阻塞 / low 0）。

## 1. 摘要

| 严重级别 | 告警数 | 阻塞 | 已豁免 |
| :--- | :-: | :-: | :-: |
| critical | 0 | 0 | 0 |
| high | 20 | 0 | 20 |
| medium | 2 | 0 | 0 |
| low | 0 | 0 | 0 |
| unknown | 0 | 0 | 0 |

- **high 20**：19 条 Dependabot `tar`（`no-fix`，续期至 2027-03-31，[复核记录](./2026-12-07-tar-exemption-review.md)）+ 1 条 code-scanning #20（`false-positive`，expiresAt 2027-05-31）。
- **medium 2**：`glob #412`（commitizen 4 固定 glob 7，评估见 [backlog §3.1](../../plan/backlog.md#31-安全与合规)）、`tar #406`（与 high 同因，tracking 见 [tar 豁免复核](./2026-12-07-tar-exemption-review.md)，不登记豁免）。
- **豁免无过期项**：`pnpm security:alerts` 未提示过期；`expiresAt` 最小值为 2027-03-31。

## 2. 原始输出

```text
结论：✅ 通过

| 严重级别 | 告警数 | 阻塞 | 已豁免 |
| critical | 0 | 0 | 0 |
| high | 20 | 0 | 20 |
| medium | 2 | 0 | 0 |
| low | 0 | 0 | 0 |
| unknown | 0 | 0 | 0 |

安全告警门禁通过：已豁免 high 20 个，非阻塞 2 个。
```

> 完整报告由脚本写入 `/tmp/opencode/security-release.md`（临时产物，不入库）；CI 中同一脚本把报告写入 `security-alert-report.md` 与 Step Summary。

## 3. 口径与边界

- 扫描覆盖 Dependabot 与 Code scanning 的 `open` + `dismissed`（`auto_dismissed` 除外）；`GH_TOKEN` 来自本机 `gh auth token`，具备 `repo` 权限。
- Code scanning 本地回退使用同一 token；CI 中由 `CODE_SCANNING_TOKEN`（`security-events: read`）执行，两类 token 不共用。
- 未扫描（token 失效、权限不足、404、网络异常）按未通过处理；本次无该类错误。
- 本次不触发发布，仅作为 M4.1 收口与后续发布的前置证据。
