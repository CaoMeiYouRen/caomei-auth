# 审计状态与证据

> 本文件是项目审计参数、最近审计日期、状态、证据路径与下一次审计日期的唯一事实源。
> `AGENTS.md` §7.6 只保留安全 / UI 审计的触发、节奏、发版门禁与闭环策略；`scripts/quality/check-audit-cadence.mjs` 读取本文件并机检字段、证据文件与逾期状态。
> `lastAudit` 是 `lastSecurityAudit` / `lastUiAudit` 的派生快照（取较晚者）；`nextAudit` 是两者按各自 cadence 推算的最早日期。
> `lastSecurityAuditCommit` / `lastUiAuditCommit` 是可选基线：存在时按 `commit..HEAD` 采集待审变更，用于精确排除已审提交；缺省时回退到 `--since=<lastAudit>`。

## 审计策略参数

| 项 | 值 |
| :--- | :--- |
| tier | `important` |
| externalExposure | `public-web` |
| securityCadence | `weekly` |
| uiCadence | `weekly + release` |
| lastAudit | `2027-01-02` |
| lastSecurityAudit | `2027-01-02` |
| lastSecurityAuditStatus | `verified` |
| lastSecurityAuditEvidence | `docs/design/governance/2027-01-02-security-audit.md` |
| lastSecurityAuditCommit | `d5ea0dfe` |
| lastUiAudit | `2027-01-02` |
| lastUiAuditStatus | `verified` |
| lastUiAuditEvidence | `docs/design/governance/2027-01-02-ui-audit.md` |
| lastUiAuditCommit | `d5ea0dfe` |
| nextAudit | `2027-01-09` |
| confirmedBy | `CaoMeiYouRen` |
| confirmedAt | `2027-01-02` |
| evidencePath | `docs/design/governance/` |

## 当前状态

- **2027-01-02 发布前周级审计（standard，HEAD `d5ea0dfe`；本地提交，未 push）**：周回归 **Pass**、安全审计 **Pass**、UI 审计 **Pass（UI-OBS-01 已关闭）**，无 blocker。
  - **周回归**：按 `regression-weekly.yml` 口径本机全量通过（frozen-lockfile、lint 0 error / 23 既有 warning、lint:css、lint:md、ai:check、planning:check、file-size 0/0、migration imports、i18n:check 17 语 + 40 用例、locale-paths 0、typecheck、build Nitro 76.56 MB、bundle budget CSS +7.25%、test:coverage 294 文件 / 2224 用例、Statements 80.79% / Branches 69.74% / Functions 74.76% / Lines 80.96%、coverage:check、lint:duplicate 673 clones、docs:build、docs:anchors 381 文件、quality:*）；见 [2027-01-02 周回归记录](./2027-01-02-weekly-regression.md)。
  - **安全**：`security:alerts --scope=weekly` 通过（critical 0；high 25 全部既有豁免，阻塞 0；medium 22 / low 7 非阻塞；staleExemptions 0）；Dependabot open 24 high 均在有效豁免内、Code Scanning open 0 / #20 dismissed false-positive、Secret Scanning open 0；复核 `5976ee51..d5ea0dfe` 14 个安全敏感文件（SF-03 / SF-06 回滚 / SF-10 / 依赖修复），无新增越权 / 泄露 / 鉴权放宽；豁免台账未改动。见 [2027-01-02 安全审计](./2027-01-02-security-audit.md)。
  - **UI**：真实浏览器 `dialog-layers` 3 + `token-contract` 10 + UI-OBS-01 探针 2 通过（SSO / OAuth label 点击均聚焦可见 combobox，390 无横向溢出）；UI-OBS-01 随 caomei-ui 1.9.2 修复并验证关闭；CI Visual Regression 在 `d5ea0dfe` success（全量视觉基线）；本地 `sso-create-dialog` 快照差异属环境字体 / Chromium 差异，未改基线。见 [2027-01-02 UI 审计](./2027-01-02-ui-audit.md)。
  - **发布预备（未发布）**：上次发布 `v1.23.0`（2026-12-26）；`v1.23.0..d5ea0dfe` 49 提交（feat 6 / fix 4 / docs 18 / test 5 / chore 16，无破坏性标记）预计 minor → `1.24.0`；发布前门禁通过，待用户授权后由 Release workflow（仅 workflow_dispatch / 周六 schedule）执行；本次未打 tag / 未触发 release / npm / Docker 发布。
  - **待关注**：月度 `deep` 安全审计 2027-01 到期（优先 SF-07 凭据与 2FA 面）；SF-07 信封加密设计待用户确认实施；SF-08 / SF-11 全站 CSP 待裁定；下一次周审计 2027-01-09。
- **2027-01-02 caomei-ui 1.9.2 升级**：`package.json` 精确依赖 `caomei-ui` 1.9.1 → 1.9.2（`minimumReleaseAgeExclude` 同步 1.9.2；lock 同步 `reka-ui` 2.13.1、`@tanstack/vue-table` 9.3.8 及传递，无其他依赖漂移）；1.9.2 修复 UI-OBS-01（FormItem 标签点击聚焦可见控件）及移动端 SelectButton / Slider 边界；无 BREAKING / 公共 API 变更；本地 lint / lint:css / typecheck / lint:md:check / test（294 文件 / 2224 用例）/ build / migration:check-budget 通过，全量像素视觉回归由推送后 CI 复核；见 [2027-01-02 caomei-ui 1.9.2 升级](./2027-01-02-caomei-ui-1.9.2-upgrade.md)。
- **2027-01-02 SF-07 方案设计（待实施，新增复核项）**：用户 2027-01-02 选定方案 A（应用层 AES-256-GCM 信封加密 + 环境主密钥，偏好强加密），要求先给出对现有部署 / 已有数据影响与零停机迁移方案；[设计与迁移方案](./2027-01-02-sf07-envelope-encryption-design.md) 已落档（含字段 / 路径影响、compat / enforced 模式、双读与回填、回滚 / 密钥轮换与丢失边界、分阶段实施 / 测试 / Runbook / 待确认点），**尚未修改代码、库表或环境变量**，待用户确认后实施；实施完成前 SF-07 仍为 open。
- **2026-12-31 依赖安全告警修复（js-yaml / ws）**：`pnpm-workspace.yaml` overrides 将 `js-yaml` 提升至 `^4.3.3`、`ws` 提升至 `^8.23.4`；lock 解析唯一版本 `js-yaml@4.3.3` / `ws@8.23.4`（原 4.3.2 / 8.23.1），覆盖 GHSA-2xrw-5p2q-h55j（js-yaml HIGH）与 GHSA-rx28-c24h-x234 / GHSA-w7p6-25gg-jppr / GHSA-25qv-j4h4-x525 / GHSA-8862-65x6-997w（ws HIGH）；本地 `pnpm audit` 两者告警 0、high 24 维持既有项；未改动既有高告警豁免台账；lint / lint:md / typecheck / test（294 文件 / 2224 用例）/ build 通过；未 push。见 [2026-12-31 js-yaml / ws 告警修复](./2026-12-31-js-yaml-ws-alert-fix.md)。
- **2026-12-29 依赖安全告警修复（node-forge）**：`pnpm-workspace.yaml` override 由 `^1.4.4` 提升至 `^1.5.0`，lock 解析 `node-forge@1.5.0`（原 1.4.4 经 `nuxt → @nuxt/nitro-server → nitropack → listhen` 传递引入），覆盖 GHSA-9qhm-wq3j-j774（HIGH，Dependabot #436）与 GHSA-q5xr-2c22-5qfr（HIGH）及同版本其余 5 条 low / moderate 公告；本地 `pnpm audit` node-forge 告警 7 → 0，lint / typecheck / test（294 文件 / 2224 用例）/ build 通过；远程 Dependabot 旧告警需 push 后重扫关闭（未 push，未新增豁免）。见 [2026-12-29 node-forge 告警修复](./2026-12-29-node-forge-alert-fix.md)。
- **2026-12-28 用户裁定安全默认策略实施（新增复核项；SF-06 默认收紧已于 2026-12-29 回滚）**：按用户确认实施 SF-03（SSO 属性直授默认 `disabled` + allowlist / legacy 过渡）、SF-06（启用 SSL 默认校验证书链 + 显式 opt-out、未提供 CA 仅启动提示）与 SF-10（`/api` 默认隐藏版本、匿名 `includeDisabled` 默认忽略）并完成维护 / 安全脚本 TLS 口径统一；**2026-12-29 因生产自签数据库连接失败按用户指示回滚 SF-06 默认收紧**：未显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED` 时恢复为 `Boolean(DATABASE_SSL_CA)`（提供 CA 默认校验，未提供 CA 兼容不校验），显式开关 / 共享 TLS helper / 启动非阻断提示保留；已列入下次周审计（2027-01-02）复核，审计日期字段不变。见 [2026-12-28 实施记录](./2026-12-28-sf03-sf06-sf10-implementation.md) 与 [SF-06 契约 §7](./2026-12-25-database-tls-default-policy.md#7-2026-12-29-回滚记录当前生效口径)。
- **2026-12-26 周级审计（standard，HEAD `5976ee51`；本地未 push）**：安全审计 **Pass**、UI 审计 **Pass（1 项 warning open：UI-OBS-01）**，无新增 blocker。
  - **周回归**：按 `.github/workflows/regression-weekly.yml` 本机逐项复现 22 步全通过（lint 0 error / 23 既有 warning、lint:css、lint:md、ai:check、planning:check、file-size、migration imports、i18n:check（17 语 / 1810 键 + test:i18n 40 用例）、locale-paths、typecheck、build（Nitro 74.99 MB）、bundle budget（CSS +7.19%）、test:coverage 287 文件 / 2186 用例、coverage:check、lint:duplicate、docs:build、docs:anchors 369 文件、quality:*、audit:check），安全告警门禁（weekly）通过；最近 GitHub 定时 Weekly Regression [`51782913972`](https://github.com/CaoMeiYouRen/caomei-auth/actions/runs/51782913972)（`8671b098`）success。见 [2026-12-26 周回归记录](./2026-12-26-weekly-regression.md)。
  - **安全**：`security:alerts --scope=weekly` 通过（无新增告警条目 / 无新增未豁免 high；critical 0；high 25 全部既有豁免：Dependabot 24（21 tar no-fix + parse5 #425 + domutils #431/#432 hard-fix，至 2027-03-31）+ Code Scanning #20 false-positive 至 2027-05-31；medium 9 非阻塞：tar #406、domutils #427–430、css-what #421–423、axios #433）；复核自 2026-12-20 起 25 个安全敏感文件 diff，无新增越权 / 泄露 / 鉴权放宽；豁免台账本次未改动。观察：axios #433（medium）在本地 `33688986` 已升级 `axios ^1.22.0`（解析 1.23.0），GitHub 端待 push 后复扫；本地领先 15 提交，GitHub 扫描仍对应 `8671b098`。见 [2026-12-26 安全审计](./2026-12-26-security-audit.md)。
  - **UI**：真实浏览器（Playwright 1.65.1 本地 Chromium + 构建产物视觉夹具）17 项通过 + UI-OBS-01 DOM 取证 1 项：`dialog-layers` 3、`token-contract` 10、临时定向 4（Admin 三页 390 / 1440 无横向溢出；SSO / OAuth 创建对话框 `aria-required` / 原生 required / label 聚焦；SSO 390 暗色无溢出）。自上次 UI 审计仅 2 个 UI 影响文件（caomei-ui 1.9.0 `Select` 必填语义）。**UI-OBS-01（warning / open）**：`CaomeiFormItem` label 点击聚焦命中 1.9.0 新增的隐藏原生 `<select>`（`aria-hidden=true`、`tabindex=-1`、1×1）而非可见 combobox，已登记 [backlog §3.2](../../plan/backlog.md#32-质量与测试) 跟踪；可见 combobox 键盘可达、必填语义正常。未重跑全量 550 像素基线（2026-12-18 阶段 40 与 2026-12-21 1.9.0 复跑均 550 passed）。见 [2026-12-26 UI 审计](./2026-12-26-ui-audit.md)。
  - **待关注**：GitHub issue #789（周审计提醒）由 workflow 自动维护保持 open，本次未修改 issue；**SF-03 / SF-06 / SF-10 已于 2026-12-28 按用户裁定实施并列入下次周审计复核（见上方 2026-12-28 条目）**；SF-07 / SF-08 与全站 CSP 专项仍待用户裁定后另立条目；下一次周审计 2027-01-02，月度 `deep` 安全审计 2027-01 到期（优先 SF-07 凭据与 2FA 面）。
- **安全（2026-12-20 审计快照；历史）**：2026-12-20 `standard` 周级审计通过（补做 #786）；告警门禁通过（critical 0 / high 22 全部豁免（21 tar + Code Scanning #20 误报）/ medium 5 非阻塞），Code Scanning 0 open；`css-what` override 8.1.0 因生产 `ERR_REQUIRE_ESM` 事故（见 [事故记录](./2026-12-20-css-what-esm-production-incident.md)）已回滚，`css-what` 恢复 6.2.2 / 7.0.0，#421–423 medium 告警已按 [研判记录](./2026-12-20-css-what-advisory-triage.md) 以 `tolerable_risk` dismiss（不阻塞发布，附复核条件）；21 high + 1 moderate tar 与 glob 继续按上游阻塞口径跟踪。最近一次认证面 `deep` 审计为 2026-12-07，下一次月度 `deep` 优先复核 SSO 凭据与 2FA 面（2027-01 到期）。
- **UI（2026-12-20 历史快照）**：2026-12-20 `standard` 定向周审计通过；浮层 1003/1005 命中、label 点击聚焦、Admin 三页 + SSO 创建对话框 390 无横向溢出经定向浏览器验证；阶段 36–40 复用 2026-12-18 全量视觉 550 passed。UI-03（`CaomeiSelect` 必填 `aria-required=false`）已于 2026-12-21 随 caomei-ui 1.9.0 修复并复验关闭（真实浏览器 `aria-required=true` + 隐藏原生 `<select required>` + validity/提交拦截通过），见 [1.9.0 升级与复测](./2026-12-21-caomei-ui-1.9.0-upgrade.md)。
- **周回归（历史）**：周审计提醒 #786（2026-12-18 生成）已由 2026-12-20 补审处理并关闭；2026-12-26 周回归见 [2026-12-26 周回归记录](./2026-12-26-weekly-regression.md) 与 GitHub `Weekly Regression` run `51782913972`。
- **依赖告警复核（2026-12-21）**：21 tar high `no-fix` 豁免维持至 2027-03-31；tar #406 与 glob #412 medium 因上游 / commitizen 4 兼容阻塞延后（不阻塞发布）；详见 [2026-12-21 依赖告警复核](./2026-12-21-dependency-alert-review.md)。
- **依赖告警修复（2026-12-22）**：`mysql2` 升级至 3.27.0、`parse5` 7.3.0 回移上游 8.1.1 修复补丁并补回归测试；首次 push 后生成 Dependabot #425（parse5 open high），已按 `hard-fix` 登记豁免至 2027-03-31；`check-alerts --scope=release` 复测通过（critical 0 / high 23 全部豁免：21 tar + parse5 #425 + Code Scanning #20 误报 / medium 4：tar #406 + css-what #421–423，原 glob #412 已被 GitHub withdrawn）；`pnpm audit` 仍因版本号报告 parse5 high（已打补丁）；详见 [2026-12-22 依赖安全告警修复](./2026-12-22-dependency-security-fix.md)。
- **依赖告警部分修复（2026-12-23）**：`htmlparser2@12>domutils: 4.1.2` 修复 `sanitize-html` 生产/dev 链的 `domutils@4.0.2 → 4.1.2`；`mjml` CJS 链残留 `domutils@3.2.2`/`2.8.0` 仍在受影响范围（domutils 2 high + 4 moderate，因上游无 CJS 兼容修复未全局 override），对应 Dependabot #431/#432 已按 `hard-fix` 登记豁免至 2027-03-31；同轮 CI 阻塞的 dev `es-toolkit` #426 经 1.53.0 → 1.54.0 修复；better-auth 1.7.29 已高于修复 1.7.16，无告警；详见 [2026-12-23 domutils 告警修复](./2026-12-23-domutils-alert-fix.md)。
- **补审触发**：审计逾期、敏感面变更、安全告警变化或发版前门禁不满足时，按 `AGENTS.md` §7.6 尽快补审，不以“本周无变更”替代。
