# 2026-12-12 安全审计：阶段 35 变更与周级巡检

> **状态**：已完成，Gate `Pass`（无新增 blocker；既有依赖豁免继续有效）。
> **审计深度**：`standard`（周级巡检 + 自 2026-12-07 认证面 deep 审计以来的敏感 diff 定向；月度 deep 仍按 §7.6 在 2027-01 到期）。
> **触发**：周级安全巡检；阶段 35 涉及 locale / 邮件 / 2FA 插件导入与登录页 UI，需确认未引入认证面回归。
> **事实源**：[安全开发规范](../../standards/security.md) §5.1.3 / §5.1.4、`.ai/overrides/skills/security-guardian.md`、[AGENTS §7.4 / §7.6](../../../AGENTS.md)。

## 1. 变更面判定

`git log --since=2026-12-07` 涉及的安全敏感文件：

| 文件 | 变更性质 | 结论 |
| :--- | :--- | :--- |
| `server/utils/i18n.ts` | locale 解析迁入（阶段 34 M3.2） | 只影响翻译语言选择，不参与鉴权 / 权限判定 |
| `server/utils/email/i18n.ts` / `user-locale.ts` | 邮件语言包与转调 | 不改变收件人、模板变量或发送权限 |
| `server/utils/two-factor-coverage/channels.ts` / `plugin.ts` | 2FA 挑战跳转语言前缀 + 共享 locale 导入 | `resolveSafeRedirect` 仍拒绝非站内 / 双斜杠 / 反斜杠 / 控制字符 / 双重编码；未放宽 |
| `components/admin/users/*`、`base-dialog-v2.vue`、`utils/web/dialog-layers.ts` | 弹窗层级与 UI | 不涉及数据写入权限；层级调整不改变可达性 |
| `composables/use-login-flow.ts` / `use-profile-flow.ts` | 回调 localePath | 回调仍经 `localePath` / better-auth origin 校验，无开放重定向 |
| `pages/login.vue` | 登录方式 Tab 换行 | 纯布局，不触碰认证逻辑 |

未发现新的鉴权、会话、权限、密钥、日志脱敏、外部请求或数据写入路径变更。

## 2. 依赖与告警

| 项 | 结果 |
| :--- | :--- |
| `pnpm security:alerts`（open + dismissed） | ✅ 通过：已豁免 high 22 个，非阻塞 5 个；critical 0 |
| Code Scanning open alerts | 0 |
| `pnpm audit --prod --registry=https://registry.npmjs.org` | 25 条：21 high（全部 tar / GHSA 系列，`@vercel/nft → @mapbox/node-pre-gyp → tar ^7` 构建期链路）+ 4 moderate（tar / glob / css-what） |
| high 处理 | 继续按 [tar 豁免复核](./2026-12-07-tar-exemption-review.md) 的 `no-fix` 豁免；到期 2027-03-31，上游支持 tar 8 后必须重评 |
| moderate 处理 | 不阻塞发布；`glob` 受 commitizen 4 固定 7.2.3 阻塞，`css-what` 受 cheerio-select 2.1.0 固定 ^6 阻塞，两者均为上游无安全升级路径 |
| 豁免台账 | `.github/security-alert-exemptions.json` 条目均在有效期内；code-scanning #20 为已复核误报 |

`pnpm audit` 默认 registry（npmmirror）不提供 audit endpoint，已按项目经验改用 npmjs registry；这不是代码漏洞。

## 3. 关键控制复核

- **开放重定向**：`resolveSafeRedirect` 只接受 `/` 开头且拒绝 `//`、反斜杠、控制字符、`%5c` / `%2f%2f`；2FA 挑战回跳仍走该函数。
- **认证插件模块图**：`two-factor-coverage/plugin.ts` 从 `@/server/utils/i18n` 取 locale，不再静态依赖邮件语言包；未改变挑战触发条件与 matcher。
- **SSO / OAuth 凭据**：本阶段未修改 `sso-provider-update.ts`、`oauth-client-view.ts`、`lib/auth.ts` 或豁免台账。
- **客户端 IP**：`server/utils/client-ip.ts` 未改动，仍按 `TRUSTED_PROXIES` 解析，禁止裸取 XFF 首段。
- **输入校验**：本阶段未新增 API / 写库路径；新增的文档路径与 i18n 配置不接收用户输入。
- **测试**：2FA coverage / auth / OAuth entry / email 定向 16 文件 92 用例通过；全量 277 文件 / 2071 用例通过。

## 4. Findings

| 编号 | 级别 | 结论 |
| :--- | :--- | :--- |
| SEC-01 | warning（既有） | `tar` 21 high 仍依赖 `no-fix` 豁免；上游 `@mapbox/node-pre-gyp` 2.0.3 仍固定 tar ^7.4.0，不能安全覆盖到 tar 8。继续按到期日复核，不新增豁免。 |
| SEC-02 | warning（既有） | `css-what` / `glob` medium 无安全升级路径；不阻塞发布，继续跟随上游。 |
| SEC-03 | suggest | `pnpm audit` 需要显式 npmjs registry；建议在安全规范补充命令，避免下次误判 endpoint 失败为漏洞。 |

无新增 blocker，无需要立即修复的认证面缺陷。

## 5. Gate

- **Pass**：告警门禁通过、Code Scanning 0 open、敏感 diff 未引入鉴权 / 写入 / 密钥变更、定向与全量测试通过。
- **未覆盖边界**：未做线上部署版本核对（按覆盖要求需核对实际镜像 / 运行时版本）；未重新执行 deep 认证面向量扫描（上次 2026-12-07，月度 deep 未到期）。
- **AGENTS §7.6 回填**：`lastSecurityAudit` / `lastAudit` / `nextAudit` 属于 `AGENTS.md` 受保护内容，本轮未获单独授权，保持原值；需用户确认后再把本次审计写入 §7.6 表。
