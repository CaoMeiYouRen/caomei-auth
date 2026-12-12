# 2026-12-12 阶段 35 M5.1 门禁证据

> **状态**：本地全量门禁通过；CI 已在 `f9b6beeb` 全绿（Test 含 Visual Regression / Deploy VitePress / Publish Docker Image / Run TODO to Issue / CodeQL）。
> **范围**：阶段 35 M1–M4 的文档路径迁移、fr-FR / de-DE 翻译与 8 语就绪度。
> **命令时间**：2026-12-12 21:30–21:55（CST）。

## 1. 门禁矩阵

| 检查 | 命令 | 结果 | 摘要 |
| :--- | :--- | :-: | :--- |
| ESLint | `pnpm lint` | ✅ | 0 error / 23 既有 warning；`lint:docs` 覆盖 `.vitepress` |
| Stylelint | `pnpm lint:css` | ✅ | 含 docs 主题，0 error |
| 类型检查 | `pnpm typecheck` | ✅ | `nuxt typecheck` + docs `vue-tsc` |
| 单元测试 | `pnpm test` | ✅ | 277 文件 / 2071 用例 |
| 覆盖率 | `pnpm test:coverage` / `pnpm coverage:check` | ✅ | Statements 79.94% / Branches 68.65% / Functions 73.47% / Lines 80.09%；`coverage:check` 门禁通过（pages 73.67% / plugins 94.62%，下限 40%） |
| 构建 | `pnpm build` | ✅ | Nitro 70.75 MB |
| i18n | `pnpm i18n:check` | ✅ | 8 语启用 / 10 目录 / 每语 1810 键；provenance / fallback / sync / hardcoded 通过 |
| 站内路径 | `pnpm locale-paths:check` | ✅ | 0 处 |
| 重复代码 | `pnpm lint:duplicate` | ✅ | 4.12%；当前 jscpd 配置无强制上限，本值仅记录 |
| 文档构建 | `pnpm docs:build` | ✅ | 双语站点；生成 `/en-US/**` 与 `docs/i18n/translation.html` |
| 文档链接 | `pnpm docs:anchors` | ✅ | 289 文件（含 M5 归档页；M1 时点 283 / M5.1 时点 286） |
| 规划机检 | `pnpm planning:check` | ✅ | 阶段 35 进度表与归档索引一致 |
| 文件规模 | `pnpm quality:file-size` | ✅ | 0 error / 0 提示 |
| 包体预算 | `pnpm migration:check-budget` | ✅ | 入口 CSS 通过（上限 +10%） |
| Markdown | `pnpm lint:md:check` | ✅ | 通过 |
| 安全告警 | `GH_TOKEN=... DEPENDABOT_TOKEN=... pnpm security:alerts` | ✅ | 门禁通过：已豁免 high 22 个，非阻塞 5 个 |

## 2. 分阶段证据

- **M1 文档路径**：17 个文件 rename；`/en-US/**` 路由与 `docs/i18n/en-US/**` 源目录；旧 `/en/**` 404（D185）；1440 / 1024 / 768 / 375 浏览器核对切换器双向 href 与 `lang`。详见 [M1 证据](./2026-12-12-phase35-m1-path-evidence.md)。
- **M2 fr-FR**：18 模块 / 1810 叶；`TODO:` 0、CJK 0、占位符同构；`ui-ready` 启用；测试按 8 语更新。
- **M3 de-DE**：同 M2；备份码统一 `Sicherungscodes`，`du` 口径。
- **M4 8 语就绪度**：8 语 Registry / loader / 邮件 / 切换器 / SEO / noindex；仅 zh-CN / en-US 可索引。详见 [readiness](./2026-12-12-phase35-readiness.md)。
- **未启用样本**：`i18n-request-locale` / `oauth-entry` 从 Registry 派生，ru-RU / pt-BR 仍为 draft。

## 3. 未覆盖边界

- **CI**：`be680e4b` 首轮 Test 因 8 语切换器标签顺序失败；`f9b6beeb` 修正顺序后 Test / Deploy VitePress / Publish Docker Image / Run TODO to Issue / CodeQL 全绿。
- **视觉长度**：fr-FR / de-DE 未新增专属截图基线；`playwright test --list` 已确认 14 用例可解析，fr/de 长度需发版前人工核对 375 / 1440。
- **母语审校**：fr-FR / de-DE 仍 `machine+glossary` / `nativeReview=false`，不得升级 `seo-ready`。
- **M2/M3 交错**：de-DE core 因并行翻译先于 fr-FR core 提交；归档「提交」列按时间排序，条目编号与提交顺序会错位，属预期。
