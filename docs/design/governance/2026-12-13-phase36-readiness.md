# 2026-12-13 阶段 36 M3.1 10 语就绪度验收

> **状态**：验收通过（10 语全部启用；仅 zh-CN / en-US 可索引）。
> **范围**：阶段 36 M3.1；前置 M1.3（ru-RU 启用）与 M2.3（pt-BR 启用）。
> **证据**：`pnpm i18n:check`、`tests/i18n/locale-readiness.spec.ts`、`tests/visual/baseline/localized-overflow.visual.spec.ts`、`tests/unit/components/language-switcher.spec.ts`。
> **视觉环境**：Playwright 1.65.1 容器（`mcr.microsoft.com/playwright:v1.65.1-noble`），生产构建 + `VISUAL_HARNESS=1` 固定时钟与夹具库。

## 1. 验收项与结果

| 项 | 口径 | 结果 | 证据 |
| :--- | :--- | :--- | :--- |
| 语言清单 | 10 语全部 `enabled` / `switchable` | 通过 | `LOCALE_REGISTRY` / `locale-readiness.spec.ts` |
| 键与占位符 | 每语 18 模块 / 1810 键；无 `TODO:` / CJK；占位符与 zh-CN 同构 | 通过 | `i18n:check` / `locale-readiness.spec.ts` |
| 切换器 | 列出 10 语并按 Registry 顺序展示 | 通过 | 组件单测（本批新跑）+ `localized-core.visual.spec.ts`（既有门禁，M4.1 复跑） |
| 运行时 loader | 10 语懒加载模块均有 importer，core / server 模块排除 | 通过 | `tests/i18n/runtime-loader.spec.ts`（既有门禁，M4.1 复跑） |
| 邮件 | `EMAIL_MESSAGE_LOCALES` 覆盖 10 语，ru / pt 命中自身文案 | 通过 | `email-i18n.spec.ts`（既有门禁，M4.1 复跑） |
| 索引口径 | 仅 zh-CN / en-US 进入 sitemap / hreflang / `og:locale`；其余 `noindex` | 通过 | `seo.spec.ts`（既有门禁，M4.1 复跑）+ `locale-readiness.spec.ts` |
| 长文案溢出 | ru / pt 在 390 / 1440 的登录、注册、SSO 登录与 Admin 用户 / 应用 / SSO 表格无横向溢出，且 Admin 表格数据行可见 | 通过（24/24） | `localized-overflow.visual.spec.ts` |
| 质量门 | `typecheck` / `lint:css` / `docs:anchors` / `planning:check` / `lint-md` | 通过 | 本批执行记录 |

## 2. 溢出验收与修复

- 首轮 24 项中 `ru-RU /admin/oauth/applications` @390 出现 12px 横向溢出，越界元素为头部主按钮 `Создать приложение`（185px）。
- 修复：`pages/admin/oauth/applications.vue` 的 `@media (width <= 768px)` 给 `.header-actions` 增加 `flex-wrap: wrap`，按钮放不下时换行；zh-CN / en-US 等短文案在 390 下两项之和未超宽，布局不变（已复跑 `admin-applications` 既有浅 / 暗 / 移动 / 桌面与对话框基线，零漂移）。
- 复跑 `pnpm test:visual --grep "admin-applications|长文案溢出"`：30/30 通过（6 个 admin applications 基线 + 24 个溢出用例）。
- 溢出 spec 对 Admin 三页追加 `tbody tr` 首行可见断言，避免容器可见但数据表为空 / 错误态时「无溢出」假绿。
- 同批把 `expectNoHorizontalOverflow` 的失败信息扩展为「越界元素 + right/width + 文本」，后续溢出可直接定位。

## 3. 已知边界

- ru-RU / pt-BR 仍为 `machine+glossary`、`nativeReview=false`、`ui-ready`；本次不升级 `seo-ready`，不做母语审校。
- 未新增 ru / pt 的像素基线；本次只保证「可访问、可切换、不索引、无横向溢出」，像素级设计质量仍以既有语言基线为准。
- 溢出矩阵只覆盖登录 / 注册 / SSO 登录与 Admin 三张表，不含全部 19 页；母语审校批次再扩面。
