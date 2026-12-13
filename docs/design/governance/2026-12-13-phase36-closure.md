# 2026-12-13 阶段 36 收口记录：10 语收尾（ru-RU / pt-BR）

> **状态**：阶段 36 已收口（本地门禁与 CI 均通过，`25969113`）。
> **范围登记**：[2026-12-13-phase36-registration](./2026-12-13-phase36-registration.md)。
> **阶段正文**：[todo-archive-phases-36](../../plan/archive/todo-archive-phases-36.md)；里程碑：[roadmap-phases-36](../../plan/archive/roadmap-phases-36.md)。
> **就绪度证据**：[2026-12-13-phase36-readiness](./2026-12-13-phase36-readiness.md)；门禁证据：[2026-12-13-phase36-gates](./2026-12-13-phase36-gates.md)。

## 1. 交付摘要

| 大条目 | 结果 | 提交 |
| :--- | :--- | :--- |
| M1 ru-RU 翻译与启用 | 18 模块 / 1810 键清零；`ui-ready` 启用（不索引）；core / business / admin 三批 | `0d03934c`、`8880f270`、`151038ac` |
| M2 pt-BR 翻译与启用 | 同上；`você` 口径；10 语全部启用 | `23ae6a76`、`4e85f6a1`、`4d9e7e38` |
| M3 10 语就绪度 | 切换器 / loader / 邮件 / fallback / noindex / SEO；ru / pt 溢出矩阵 24 例 | `81cc5f61` |
| M4 收口 | 全量门禁、归档、索引、roadmap、backlog、`.session` 同步 | `c5015c41`、`52577ff2` |

- **语言面**：10 语（zh-CN / en-US / zh-TW / ja-JP / ko-KR / es-ES / fr-FR / de-DE / ru-RU / pt-BR）全部 `enabled` / `switchable`；仅 zh-CN / en-US 可索引。
- **术语表**：`docs/i18n/translation.md` §8 新增 Русский / Português (Brasil) 列、`вы` / `você` 人称规则与 7 条高频术语（用户名 / 昵称 / 一次性验证码 / 身份验证器 / 恢复码 / 服务条款 / 隐私政策）。
- **门禁调整**：未启用语言占位门禁改为「模块级全占位或全翻译」，并用「长文案与 en-US 相同比例」拦住「去前缀照抄英文」；10 语全启用后语言级负向 glob 移除。
- **溢出修复**：ru-RU `/admin/oauth/applications` @390 头部主按钮 12px 溢出；对应媒体查询加 `flex-wrap: wrap`，既有 zh 基线零漂移。

## 2. 质量门

- `lint` 0 error / 23 既有 warning；`lint:css` 0 error；`typecheck` 通过。
- `test` 278 文件 / 2073 用例；`test:coverage` 79.96% / 68.63% / 73.54% / 80.11%。
- `build`、`i18n:check`（10 语 / 1810 键）、`locale-paths:check`、`lint:duplicate`（4.19%）、`docs:build`、`docs:anchors`（296 文件）、`planning:check` 全部通过。
- 视觉定向 `pnpm test:visual --grep "admin-applications|长文案溢出"`：30/30（6 个既有基线零漂移 + 24 个 ru / pt 溢出用例）。
- **CI 已通过**：`25969113` 的 Test / Publish Docker / Deploy VitePress / Run TODO / Push on master 全绿（run `49078860679` / `49078860736` / `49078860697` / `49078860674` / `49078859231`）。

## 3. Review Gate

| 条目 | 结论 |
| :--- | :--- |
| M1.1 ru core | R1 Pass |
| M1.2 ru business | R1 Pass → R2 Pass（demo 增译修正） |
| M1.3 ru admin + 启用 | R1 Pass |
| M2.1 pt core | R1 Pass → R2 Pass（复数括号 / 2FA 渠道 / 文档名大小写修正） |
| M2.2 pt business | R1 Pass |
| M2.3 pt admin + 启用 | R1 Pass |
| M3.1 10 语就绪度 | R1 Reject → R2 Pass（补 typecheck / lint:css 证据与 todo 同步；补数据行断言） |
| M4.1 / M4.2 门禁与归档 | R1 Pass（门禁证据 + 归档结构 + 指针一致性） |

## 4. 未覆盖边界与后续

- ru-RU / pt-BR 保持 `machine+glossary` / `nativeReview=false` / `ui-ready`；未做母语审校，不升级 `seo-ready`。
- 未新增 ru / pt 像素基线；本次只保证可访问、可切换、不索引、无页面级横向溢出。
- 发布门禁（semantic-release / 镜像发布）未在本阶段触发；本阶段未改运行时认证逻辑、默认语言、路由前缀与 SEO 索引口径。
- 复审发现两条跨语言候选已登记 backlog：昵称字符集提示与校验不一致、2FA 备份码 / 恢复码命名混用。
- 文档前门与任务分层（issue #783）仍为候选，用户已裁定阶段 36 收口后立项；本轮不写 `todo.md`。
- **CI 回填已完成**：推送后在本文 §2 记录了 GitHub Actions run；若后续 CI 失败，阶段状态回退为「阻塞」并在 `backlog.md` 登记修复项。
