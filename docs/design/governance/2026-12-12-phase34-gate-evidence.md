# 2026-12-12 阶段 34 M6.1 门禁证据

> **状态**：本地全量门禁通过；CI 未运行（本地提交尚未推送，推送后回填）。
> **范围**：阶段 34 M3–M5 的代码、翻译、文档与门禁改动；代码门禁在 head `3aadee7e` 运行，收口文档提交后复跑 `planning:check` / `docs:anchors` / `lint:md:check`（最终 head `b4a9e1b1`（仅文档回填））。
> **命令时间**：2026-12-12 19:32–19:40（CST）。

## 1. 门禁矩阵

| 检查 | 命令 | 结果 | 摘要 |
| :--- | :--- | :-: | :--- |
| ESLint | `pnpm lint` | ✅ | 0 error / 23 既有 warning；`lint:docs` 覆盖 `.vitepress` 6 文件 0/0 |
| Stylelint | `pnpm lint:css` | ✅ | 含 `.vitepress/theme` 两个 Vue 文件，0 error |
| 类型检查 | `pnpm typecheck` | ✅ | `nuxt typecheck` + `vue-tsc -p tsconfig.vitepress.json` |
| 单元测试 | `pnpm test` | ✅ | 277 文件 / 2077 用例 |
| 覆盖率 | `pnpm test:coverage` | ✅ | Statements 79.93% / Branches 68.65% / Functions 73.42% / Lines 80.07% |
| 构建 | `pnpm build` | ✅ | Client 9.23 MB / Server 7.79 MB / Nitro 70.48 MB |
| i18n | `pnpm i18n:check` | ✅ | 6 语启用 / 10 目录；es-ES 1810 键；provenance / fallback / sync / hardcoded 全绿 |
| 站内路径 | `pnpm locale-paths:check` | ✅ | 172 文件 / 0 处 |
| 重复代码 | `pnpm lint:duplicate` | ✅ | 4.12% |
| 文档构建 | `pnpm docs:build` | ✅ | 双语站点构建成功 |
| 文档链接 | `pnpm docs:anchors` | ✅ | 282 文件（收口后）；含页面映射目标与英文页覆盖 |
| 规划机检 | `pnpm planning:check` | ✅ | 规划文档一致 |
| 文件规模 | `pnpm quality:file-size` | ✅ | 0 error / 0 提示（`check-doc-anchors` 已拆到 429 行） |
| 包体预算 | `pnpm migration:check-budget` | ✅ | 入口 CSS +6.87%（上限 +10%） |
| AI 治理 | `pnpm ai:check` | ✅ | 全局技能与治理检查通过 |

## 2. 分阶段证据

- **M3.1 按页映射**：`docs:build` 产物验证 `/docs/deployment/docker` ↔ `/en/deployment/docker` 双向切换；未映射 `/docs/plan/todo` 回退 `/en/`；浏览器 1440/1024/820/768/375 五档核对自定义切换器、默认菜单隐藏、移动端 44px 触控高度与 `hreflang`。单测 6/6（页面映射解析与真实文档覆盖）。
- **M3.2 locale 上移**：定向 9 文件 55/55；新增 H3 event / Fetch Request 优先级一致性与认证插件源码依赖守卫。
- **M3.3 语言面对齐评估**：17 语 vs 10 语差集与成本评估记录；`docs:anchors` 通过。
- **M4.1 批次与口径**：`i18n:check-provenance` 通过；provenance 单测 18/18；批次并集绑定 `LOCALE_MESSAGE_MODULES`。
- **M5 es-ES**：18 模块 / 1810 叶子，键 / 占位符 / 类型与 zh-CN 同构，`TODO:` 0、残留 CJK 0；`i18n:check` 与 `test:i18n` 44/44 通过；`EMAIL_MESSAGE_LOCALES` 覆盖 6 语；`es-ES` 为 `ui-ready` / `indexable=false`。

## 3. 未覆盖边界

- **CI 未运行**：本地提交未推送；推送后需回填 `Test` / `Deploy VitePress` / `Publish Docker Image` / `Run TODO to Issue` 结论。
- **视觉回归**：`tests/visual/baseline/localized-core.visual.spec.ts` 已更新为 6 语并新增 es-ES noindex 断言，`playwright test --list` 解析通过；像素回归依赖 CI 的 Playwright 容器，本地未重采基线（新增语言无专属截图）。
- **M4.1 独立复审偏差**：两次独立子代理在读取阶段长时间无输出，最终以主会话按 `code-reviewer` 检查表自查 + 一次独立摘要复审完成；偏差记录在本地 `artifacts/review-gate/2026-12-12-phase34-m4.1.md`（`artifacts/` 已 gitignore，CI / 其他环境不可见，此处只作本地证据索引）。
