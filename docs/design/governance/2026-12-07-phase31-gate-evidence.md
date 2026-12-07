# 2026-12-07 阶段 31 M4.1：全量门禁与审计证据

> **状态**：M4.1 交付物，2026-12-07 执行。
> **范围**：阶段 31（M1 审计、M2 SSO 凭据写回、M3 告警复核）后的全量门禁。
> **结论**：除 `lastSecurityAuditStatus=open` 的预期提示外，全部门禁通过；M4.2 的 `AGENTS.md §7.6` 更新待用户授权。

## 1. 门禁结果

| 门禁 | 命令 | 结果 | 证据 |
| :--- | :--- | :--- | :--- |
| ESLint | `pnpm lint` | **通过**（0 error / 23 warning，分布在 14 个既有文件，最多为 `logger.spec.ts` 7 条；本次改动文件无新增） | 本记录 §2 |
| Stylelint | `pnpm lint:css` | 通过 | 无输出 |
| AI 资产 | `pnpm ai:check` | 通过 | `AI governance check passed` / `Global skill vendoring check passed` |
| 迁移守卫 | `pnpm migration:check-imports` | 通过 | `caomei-ui 迁移守卫通过` |
| i18n | `pnpm i18n:check` | 通过 | 4 文件 / 46 项 + 硬编码扫描 |
| 类型 | `pnpm typecheck` | 通过 | `nuxt typecheck` 无 error |
| 构建 | `pnpm build` | 通过 | Client 9.13 MB / Server 7.67 MB / Nitro 70.31 MB，exit 0 |
| 包体预算 | `pnpm migration:check-budget` | 通过 | 入口 CSS 399733 → 425839 B（+6.53%，上限 +10%） |
| 测试 | `pnpm test` | **通过** | 271 文件 / 2016 项 |
| 覆盖率 | `pnpm test:coverage` | **通过** | Statements 79.72% / Branches 68.27% / Functions 72.9% / Lines 79.88%；exit 0 |
| 重复代码 | `pnpm lint:duplicate` | 通过 | 501 clones / 3.82%，低于 `.jscpd.json` 的 `threshold: 5` |
| 文档锚点 | `pnpm docs:anchors` | 通过 | 241 文件 |
| 规划机检 | `pnpm planning:check` | 通过 | — |
| 审计策略 | `pnpm audit:check` | 通过（预期告警） | `lastSecurityAuditStatus=open`，M4.2 授权后更新 |
| Markdown | `pnpm lint:md:check` | 通过 | — |
| 安全告警 | `pnpm security:alerts --scope=release` | 通过 | critical 0 / high 20 全豁免 / medium 2 / low 0；见 [门禁证据](./2026-12-07-security-gate-evidence.md) |
| 视觉回归 | `pnpm test:visual`（CI） | **通过** | CI run `47811014101` 的 Visual Regression success；本地容器 `better-sqlite3` node-gyp 失败未进入用例 |

## 2. 已知告警

- ESLint 23 条 warning 分布在 14 个既有文件（`logger.spec.ts` 7 条，其余为类型适配与测试桩），本次改动文件无新增；0 error 满足质量红线。
- `pnpm audit:check` 的 `lastSecurityAuditStatus=open` 是阶段 31 的起点状态；SF-01 / SF-02 已 `fixed`，仍需 M4.2 授权后才能置 `verified`。

## 3. 视觉回归

- 本次涉及 SSO 编辑对话框（`components/admin/sso/*`）与 `BasePasswordV2` 的 hint 透传，未新增页面或布局。
- 本地 `pnpm test:visual` 在容器准备阶段失败：`better-sqlite3@12.11.1` 的 node-gyp 构建报错（Node v26.13.1 / 容器文件系统），发生在业务用例执行之前，属环境问题而非视觉差异。
- CI `Test`（run `47811014101`）的 `Visual Regression` 作业 success，已覆盖 SSO 编辑对话框相关页面；本地环境缺口不再作为待办。

## 4. 结论与交接

1. 代码、文档、依赖与安全门禁均已通过；视觉回归本地因容器环境构建失败、未进入用例；CI `Visual Regression` 已通过（run `47811014101`）。M4.1 可标记完成。
2. M4.2 需要：归档阶段正文、更新索引 / roadmap / backlog，以及**用户明确授权**后更新 `AGENTS.md §7.6`。该步骤已于 2026-12-07 授权并执行，`lastSecurityAuditStatus=verified`。
3. 复审输入：`e4be9e7`、`455e923`、`fd900bd`、`02aca4f`、`8402405`、`fa1e655`、`9dd05cd`。
