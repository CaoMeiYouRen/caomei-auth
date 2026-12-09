# 2026-12-09 阶段 33 质量门证据

> **阶段**：[阶段 33「i18n 回调修复与语言面治理」](../../plan/archive/todo-archive-phases-33.md)（范围登记见 [2026-12-08-phase33-registration](./2026-12-08-phase33-registration.md)）。
> **对应条目**：M3.1 全量门禁与 CI。原始日志与截图不入库（`artifacts/` 已 gitignore）。

## 1. 本地门禁

| 命令 | 结果 | 备注 |
| :--- | :--- | :--- |
| `pnpm lint` | 通过 | 0 error / 23 条既有 warning（均不在本次改动文件） |
| `pnpm lint:css` | 通过 | — |
| `pnpm ai:check` | 通过 | 治理检查无可延后事项 |
| `pnpm migration:check-imports` | 通过 | caomei-ui 显式 import |
| `pnpm i18n:check` | 通过 | 5 语 1810 键全量；硬编码中文基线通过 |
| `pnpm typecheck` | 通过 | — |
| `pnpm build` | 通过 | Client 20.2s / Nitro 1m25s |
| `pnpm migration:check-budget` | 通过 | 入口 CSS +6.53%（上限 +10%） |
| `pnpm test` | 通过 | 273 文件 / 2043 用例 |
| `pnpm test:coverage` | 通过 | statements 79.9% / branches 68.61% / functions 73.37% / lines 80.05% |
| `pnpm lint:duplicate` | 通过 | 547 clones / 4.13%（与既有基线同量级） |
| `pnpm locale-paths:check` | 通过 | 171 文件 / 0 处（基线 0） |
| `pnpm planning:check` | 通过 | 进度表与归档口径一致 |
| `pnpm lint:md:check` | 通过 | — |

## 2. 定向与实测证据

- `pnpm vitest run tests/unit/server/two-factor-coverage-core.spec.ts`：14 用例通过（含 en-US handler 级跳转）。
- `pnpm vitest run tests/unit/composables/use-login-flow.spec.ts tests/unit/composables/use-profile-flow.spec.ts`：52 用例通过。
- `pnpm vitest run tests/unit/scripts/locale-paths.spec.ts tests/unit/i18n/locale-detector.spec.ts`：21 用例通过。
- 默认回调实测（dev server，2026-12-09）：
  - `GET /` + `Cookie: i18n_locale=en-US` → `302 Location: /en-US`，并回写 `i18n_locale` cookie。
  - `GET /` + `Accept-Language: en-US` → `302 Location: /en-US`。
  - `GET /en-US` → `302 Location: /en-US/login`，语言在登录守卫前已确定。

## 3. Review Gate

| 条目 | 轮次 | 结论 / 处理 |
| :--- | :--- | :--- |
| M1.1 / M1.2 / M1.3 / M2.1 | R1 Pass | 无 blocker；W1（门禁嵌套表达式漏报）、W2（未锁 `redirectOn`）为非阻塞 warning |
| 同上 | R2 Pass | W1 改为按 `${…}` 括号深度扫描并补用例；W2 补 `redirectOn: 'root'` 配置断言；S1/S2/S5 顺手修，S3 登记 backlog，S6 判定可接受 |

## 4. CI

- CI（head `768edc76`）：`Test`（含 Visual Regression）/ `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` 全部 success；结论见 [收口记录](./2026-12-09-phase33-closure.md)。
- 本阶段不改文档站与页面样式，未触发视觉基线重采。
