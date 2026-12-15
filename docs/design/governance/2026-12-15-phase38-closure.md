# 2026-12-15 阶段 38 收口：UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径

> **状态**：阶段 38 的 M1–M5 全部 15 个小条目已闭环，CI 在 `4b58ff76` 全绿，阶段于 2026-12-15 归档。
> **范围**：[阶段 38 范围登记](./2026-12-15-phase38-registration.md)（D205–D214）
> **归档**：[阶段正文](../../plan/archive/todo-archive-phases-38.md)｜[里程碑](../../plan/archive/roadmap-phases-38.md)｜[索引](../../plan/todo-archive.md)｜[就绪度验收](./2026-12-15-phase38-readiness.md)｜[全量门禁证据](./2026-12-15-phase38-gates.md)

## 1. 交付结论

- **M1 语言面基座与译前口径**：Locale Registry 扩到 17 码（新增 7 语停用占位，生成 126 个 `TODO:` 占位 JSON），同步 BCP 47 / auth 别名 / caomei-ui 映射与加载器 / 运行时 loader 负向清单；昵称允许拉丁重音字母并统一 4 语提示；2FA 统一为「备份码 / backup codes」、独立恢复码保留「恢复码 / recovery codes」，补 13 语术语断言。
- **M2 id-ID 翻译与启用**：18 模块 / 1810 键按 core / business / admin 三批交付，术语表新增 Bahasa Indonesia 列与 Anda 规则；以 `ui-ready` 启用并登记 provenance，语言面到 11 语启用。
- **M3 vi-VN 翻译与启用**：18 模块 / 1810 键三批交付，新增 Tiếng Việt 列与 Bạn 规则；以 `ui-ready` 启用，语言面到 12 语启用。
- **M4 tr-TR 翻译与启用**：18 模块 / 1810 键三批交付，新增 Türkçe 列与正式 siz / 礼貌祈使规则；以 `ui-ready` 启用，完成后 13 语启用、4 语（it-IT / nl-NL / pl-PL / th-TH）保持停用占位。
- **M5 就绪度与收口**：13 语切换器 / loader / 邮件表 / fallback / noindex / caomei-ui 注册一致；新增 3 新语 390 / 1440 溢出与 noindex 矩阵（36 例，全阶段溢出 60 例 + 切换 14 例通过）；全量门禁通过；归档、索引、roadmap、backlog 与 `.session` 同步。

## 2. 提交清单

| 条目 | 提交 |
| :--- | :--- |
| 阶段登记 | `2a3cfb87` |
| M1.1 / M1.2 / M1.3 | `45fb76e6` / `f0c9b80f` / `cc554177`（回填 `cc7253a8`） |
| M2.1 / M2.2 / M2.3 | `e05ad349` / `fb61a335` / `8f932ea6`（回填 `b9e567e5`） |
| M3.1 / M3.2 / M3.3 | `bda46d3f` / `7af4b03c` / `3c68509c`（回填 `f225f547`） |
| M4.1 / M4.2 / M4.3 | `eb6753a2` / `0e530687` / `3292e2c9` |
| M5.1 | `461030b0` |
| M5.2 | `4b58ff76`（CI 回填 `8961be3a`） |
| M5.3 | 收口提交 |

`git diff --shortstat 2a3cfb87^..4b58ff76` = **178 files / +16594 / −167**（含 7 语 × 18 模块占位骨架与 3 语 × 18 模块译文等生成物；不含收口提交文档）。

## 3. 质量门

| 门 | 结果 |
| :--- | :--- |
| `eslint` | 0 error / 23 既有 warning |
| `stylelint` | 0 问题 |
| `typecheck` | 通过（含 `typecheck:docs`） |
| `test` | 280 文件 / 2136 用例通过 |
| `test:coverage` | Statements 79.98% / Branches 68.65% / Functions 73.7% / Lines 80.13%；`coverage:check` 通过 |
| `build` | 通过（Client 9.84 MB / gzip 3.73 MB；Nitro 71.51 MB） |
| `migration:check-budget` | 通过（入口 CSS +6.87%，上限 +10.00%） |
| `i18n:check` / `test:i18n` | 通过（13 语启用 / 4 语停用占位；每语 18 模块 1810 键；`test:i18n` 5 文件 52 用例） |
| `locale-paths:check` | 通过（0 处，扫描 172 文件） |
| `lint:duplicate` | 4.22%（579 clones；阶段 37 为 4.17%） |
| `docs:build` / `docs:anchors` | 通过（VitePress 26.14s；307 文件） |
| `planning:check` / `ai:check` / `audit:check` | 通过 |
| 视觉定向 | `localized-overflow` + `localized-core` 74/74 通过（60 溢出含 3 新语 36 例 + 12 个既有像素基线 + 2 个 13 语切换用例） |
| CI | **全绿**（`4b58ff76`：Test `49576754238` / Publish Docker `49576754142` / Deploy VitePress `49576754069` / Run TODO `49576754078` / CodeQL `49576753120`；视觉回归 502 passed） |

## 4. Review Gate

| 条目 | 轮次与结论 |
| :--- | :--- |
| M1.1 | R1 Pass → R2 Pass |
| M1.2 | R1 Pass |
| M1.3 | R1 Pass → R2 Pass |
| M2.1 | R1 Pass → R2 Pass |
| M2.2 | R1 Pass → R2 Pass |
| M2.3 | R1 Pass → R2 Pass |
| M3.1 | R1 Pass → R2 Pass |
| M3.2 | R1 Pass → R2 Pass |
| M3.3 | R1 Pass → R2 Pass |
| M4.1 | R1 Pass → R2 Pass |
| M4.2 | R1 Pass → R2 Pass |
| M4.3 | R1 Pass |
| M5.1 | R1 Pass → R2 Pass |
| M5.2 | R1 Pass → R2 Pass |
| M5.3 | R1 Pass（收口提交） |

审计记录位于 gitignored 的 `artifacts/review-gate/2026-12-15-phase38-*.md`。

## 5. 偏差与决策

- **M1.1 新增 3 个未在登记里点名的既有测试联动**：`tests/unit/server/oauth-entry.spec.ts` 与 `tests/unit/server/i18n-request-locale.spec.ts` 的停用语言注释同步；`scripts/i18n/scaffold-placeholder-locales.mjs` 在 Registry 读取成功但无停用语言时不再回退 `TARGET_LOCALES`，避免全部启用后覆盖真实译文。
- **M1.3 一并统一 zh-TW 的 2FA 命名**：登记 D209 点名 zh-CN / en-US / de-DE / ru-RU，但 zh-TW 同时混用「備用碼 / 備份碼」，按「受影响的既有译文」同批统一为「備份碼」，并重采 4 张 2FA 备份码视觉基线（仅 zh-CN 文案变化导致；verify-error 未变）。
- **M2–M4 翻译批次均经 Review Gate 修复**：修正译文术语（administrator / kode verifikasi SMS / akun pihak ketiga、hai yếu tố / thông tin liên hệ、iki faktörlü kimlik doğrulama / Onaylayın 等）与占位源文刷新；均未改动范围外模块。
- **M5.1 新语溢出零修复**：3 新语 36 例一眼通过，无需新增样式规则；`localized-overflow` 关闭时不再扩大像素基线。
- **M4 提交回填合并**：`461030b0` 同时承载 M5.1 与 M4 行 SHA 回填（并行命令竞争导致回填未单列）；归档以该提交为准。
- **CI 环境**：推送前后 GitHub API / SSH 出现瞬时网络超时，安全告警门禁与推送均重试通过；CI 结果见上表回填。

## 6. 未覆盖边界

- id-ID / vi-VN / tr-TR 与既有 ui-ready 语言仍为 `machine+glossary`、`nativeReview=false`、`ui-ready`；未做母语审校，不升级 `seo-ready`。
- 未新增 3 新语像素基线；溢出矩阵只覆盖登录 / 注册 / SSO 登录与 Admin 三张表，不含全部 19 页。
- 其余 4 语（it-IT / nl-NL / pl-PL / th-TH）保持停用占位，不进入路由 / 切换器 / 索引。
- 未改文档站语言面与英文正文；未处理旧候选组合其余 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）。

## 7. 后续动作

1. UI 语言面第二轮（it-IT / th-TH / pl-PL / nl-NL）与英文文档优化均待用户授权后立项。
2. 母语审校 / `seo-ready` 升级按语言批次另行评估；每次 caomei-ui 大版本升级复核 `dist/locale` 清单。
3. 旧候选组合 5 项保留在 backlog，按优先级重新评估。
