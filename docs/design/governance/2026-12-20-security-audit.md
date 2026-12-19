# 2026-12-20 安全审计：阶段 36–41 变更与周级巡检

> **状态**：已完成，Gate `Pass`（无新增 blocker；既有依赖豁免继续有效）。
> **审计深度**：`standard`（补做 2026-12-19 周级巡检；自 2026-12-12 审计以来的敏感 diff 定向复核）。
> **触发**：周审计 #786（`nextAudit=2026-12-19`，2026-12-20 补审）；阶段 36–41 涉及 i18n、上传随机段、依赖 override、校验器与文档门禁变更。
> **事实源**：[安全开发规范](../../standards/security.md) §5.1.3 / §5.1.4、[AGENTS §7.4 / §7.6](../../../AGENTS.md)、[审计状态](./audit-status.md)。

## 1. 变更面判定

`node scripts/quality/check-audit-cadence.mjs --weekly` 识别自上次审计 `18d25c4c` 起 9 个安全敏感文件；逐项核对如下：

| 文件 | 变更性质 | 结论 |
| :--- | :--- | :--- |
| `.github/workflows/test.yml` | 新增 `pnpm run docs:front-door` 步骤（阶段 37） | 仅门禁步骤，不改权限 / 密钥 / token 或发布路径 |
| `.github/workflows/todo.yml` | `IGNORE` 增加 `tests/i18n/locale-readiness[.]spec[.]ts`（M1.1） | 消除 TODO 误报，未改 action 版本、权限或 token |
| `package.json` / `pnpm-lock.yaml` | `caomei-ui` 1.7.0 → 1.8.0；新增 `css-what: 8.1.0` override；新增 i18n 预检 / docs 门禁脚本；版本 1.22.0 | 依赖面变动经 override 清除 css-what 3 medium；lockfile 仅相关差异；`pnpm install --frozen-lockfile` 通过 |
| `server/api/file/upload.post.ts` | 文件名随机段 `Math.random` → `crypto.randomUUID()` 派生 12 位 hex（M1.4 / SF-09） | 使用密码学随机（48 bit），避免可预测文件名；上传鉴权 / 存储路径 / 大小限制等逻辑未变；上传单测 14 例通过 |
| `server/utils/email/i18n.ts` | 新增 9 语（ru/pt/id/vi/tr/it/nl/pl/th）邮件消息表条目 | 只影响语言选择与模板文案，不改收件人、变量替换或发送权限；i18n 测试 40 例通过 |
| `utils/shared/seo.ts` | 为新增 9 语补齐 BCP47 映射 | `INDEXABLE_LOCALE_CODES` 仍由 `readiness=seo-ready && indexable` 派生，仅 zh-CN / en-US 可索引；sitemap / hreflang / robots 未扩量 |
| `utils/shared/validate.ts` / `utils/shared/validators.ts` | 昵称允许 U+00C0–U+00FF 拉丁重音字母，仍排除控制字符 / 普通空格 / C1 / NBSP / U+00A0–U+00BF / × ÷（阶段 38） | 放宽后有界且不含控制字符；服务端 `validators.ts` 与客户端 `validate.ts` 同口径；相关校验单测随全量套件通过 |

其他非分类变更：`plugins/caomei-locale.ts` / `composables/utils/use-caomei-locale.ts` 为 caomei-ui 语言注册与运行时 loader；`utils/web/dialog-layers.ts` 为弹窗层级常量；`composables/core/use-data-table.ts` 与两个 admin composable 为排序查询参数；`plugins/form-label-focus.client.ts` / `utils/web/focus-form-label.ts` / `utils/web/data-table-sort.ts` 被删除。经核对均不涉及鉴权、会话、权限、密钥、日志脱敏、外部请求或数据写入权限判定。`git diff --stat 18d25c4c..HEAD` 未涉及 `server/api/auth`、`server/utils/auth`、`server/utils/two-factor-coverage`、`lib/auth*`、中间件或存储工厂。

## 2. 依赖与告警

| 项 | 结果 |
| :--- | :--- |
| `GH_TOKEN=$(gh auth token) pnpm security:alerts` | ✅ 通过：critical 0 / high 22（全部已豁免）/ medium 5（不阻塞）/ low 0；Code Scanning open 0（`gh api .../code-scanning/alerts?state=open` = 0） |
| `pnpm audit --prod --registry=https://registry.npmjs.org` | 22 条：21 high + 1 moderate（均为 `@vercel/nft → @mapbox/node-pre-gyp → tar ^7` 构建期链路）；css-what 已无告警 |
| `css-what` 处置 | `pnpm-workspace.yaml` override 8.1.0 生效，lockfile 中无 6.x / 7.x 残留；GitHub Dependabot #421–423 仍显示 medium open，待平台刷新扫描或维护者确认关闭，不阻塞发布 |
| high 豁免 | 门禁 high 22 = 21 条 tar high（[tar 豁免复核](./2026-12-07-tar-exemption-review.md) `no-fix`，到期 2027-03-31）+ Code Scanning #20（dismissed false-positive，2027-05-31）；上游支持 tar 8 后必须重评 |
| 其他 medium | `glob`（commitizen 4 固定 7.2.3）上游无安全升级路径，继续跟踪；`tar` 1 medium 不阻塞 |
| 豁免台账 | `.github/security-alert-exemptions.json` 条目均在有效期内（2027-03-31 / 2027-05-31），未新增豁免 |

## 3. 关键控制复核

- **认证 / 会话 / 2FA / SSO / OAuth 服务端**：自 `18d25c4c` 无改动；`resolveSafeRedirect`、client IP 解析、凭据存储与权限判定未变。
- **上传**：SF-09 随机段改为密码学随机；鉴权与内容类型 / 扩展名校验保持原逻辑，单测覆盖未登录 401、格式校验与两次随机段不同。
- **依赖 override**：`css-what` 仅用于 cheerio-select 自控选择器解析，用户数据仅进入文本节点；`pnpm build`、邮件模板渲染回归与全量测试通过。
- **SEO / i18n**：新增语言仍为 `ui-ready` / `noindex`，索引集合未扩大；`i18n:check`（含 readiness / parity / provenance / fallback）与 `test:i18n` 40 例通过。
- **输入校验**：昵称正则边界经单测验证，仍拒绝控制字符与空白符号，未放宽到危险字符区。
- **测试**：阶段 41 本轮全量 `pnpm test:coverage` 282 文件 / 2149 用例通过（详见 [阶段 41 门禁记录](./2026-12-20-phase41-gates.md)）。

## 4. Findings

| 编号 | 级别 | 结论 |
| :--- | :--- | :--- |
| SEC-01 | warning（既有） | tar 21 high + 1 moderate 仍依赖 `no-fix` 豁免（上游 `@mapbox/node-pre-gyp` 2.0.3 固定 tar ^7.4.0）；到期 2027-03-31 前复核，不新增豁免。 |
| SEC-02 | warning | `css-what` #421–423 medium 继续跟踪：阶段 41 override 8.1.0 因 ESM-only 导致生产 `ERR_REQUIRE_ESM`，已回滚（`8b7b1a46`），当前 `css-what` 6.2.2 / 7.0.0；不阻塞发布，待上游兼容升级后再评估。 |
| SEC-03 | warning（既有） | `glob` medium 无安全升级路径（commitizen 4 固定 7.2.3），继续跟随上游。 |

无新增 blocker，无需要立即修复的认证面缺陷。

## 4.1 生产事故后记（2026-12-20 03:09，修复 `8b7b1a46`）

本节审计时（约 02:30）`css-what` override 8.1.0 仅经本地 build / 邮件渲染验证；随后 03:01 部署 `168084dd` 到 Vercel Production，03:09 触发全站 `ERR_REQUIRE_ESM` 500（`cheerio-select@2.1.0` 为 CJS，`css-what@8.1.0` 为 ESM-only）。已回滚 override / lockfile（`css-what` 恢复 6.2.2 / 7.0.0）并推送 `8b7b1a46`，生产已恢复。SEC-02 结论更新为：`css-what` #421–423 medium 告警重新存在（不阻塞发布，继续跟踪），后续仅在依赖链支持 ESM / CJS 双入口或引入运行时冒烟门禁后再评估。事故记录见 [2026-12-20 生产事故](./2026-12-20-css-what-esm-production-incident.md)；后续告警研判与 dismiss 依据见 [css-what 告警研判](./2026-12-20-css-what-advisory-triage.md)。

## 5. Gate

- **Pass**：告警门禁通过、Code Scanning 0 open、敏感 diff 未引入鉴权 / 写入 / 密钥变更、定向与全量测试通过。
- **未覆盖边界**：未核对线上部署实际镜像 / 运行时版本；未重新执行 deep 认证面向量扫描（上次 2026-12-07，月度 deep 未到期）。
- **审计状态回填**：`lastSecurityAudit` / `lastSecurityAuditStatus` / `lastSecurityAuditCommit` / `lastAudit` / `nextAudit` 已写入 [审计状态与证据](./audit-status.md)。
