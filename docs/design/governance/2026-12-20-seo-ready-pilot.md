# 2026-12-20 seo-ready 单语试点规范（阶段 41 M4.1）

> **状态**：阶段 41 M4.1 交付物；定义 `ui-ready → seo-ready` 单语母语审校试点的标准、证据、门禁与用户输入清单。**不改变任何语言的当前状态**（17 语全部启用，仅 zh-CN / en-US `seo-ready` / `indexable=true`，其余 15 语仍 `ui-ready` / `nativeReview=false` / `noindex`）。
> **关联**：[阶段 41 范围登记](./2026-12-20-phase41-registration.md) D238；[i18n 规范 §13.3](../../standards/i18n.md#133-启用门禁)；[翻译与术语](../../i18n/translation.md)；`i18n/config/locale-registry.ts`、`i18n/translation-provenance.json`。

## 1. 目标与边界

- 目标：用 **1 个语言**验证「母语审校 → 术语确认 → 核心页视觉抽检 → `seo-ready` 放量（sitemap / hreflang / `og:locale`）」的完整流程，形成可复用的证据模板与放量门禁。
- 本阶段 M4.1 / M4.2 只落标准与只读预检；**M4.3 母语审校与放量**需要用户明确输入（见 §5）后另起独立提交执行。
- 不改变默认语言、其他 14 个 `ui-ready` 语言的 `noindex`、非批准语言的 sitemap / hreflang；不做新增语种 / RTL；不新增全量像素基线（核心页抽检按需记录）。

## 2. 当前 15 个候选语言（ui-ready / 不索引）

`zh-TW`、`ja-JP`、`ko-KR`、`es-ES`、`fr-FR`、`de-DE`、`ru-RU`、`pt-BR`、`id-ID`、`vi-VN`、`tr-TR`、`it-IT`、`nl-NL`、`pl-PL`、`th-TH`。

- 均已完成 18 模块 / 1810 键交付（13 语 `machine+glossary`，ja-JP / ko-KR 为历史 `machine` 档；`nativeReview=false`）并登记在 `i18n/translation-provenance.json`；台账模块进度仍为 `pendingModules=18`（仅 `zh-TW` 为 `reviewedModules=18 / pendingModules=0` 的历史记录），待 M4.3 逐模块母语审校；
- 均可切换 / 可访问，但 `indexable=false`，页面 robots 输出 `noindex, nofollow`，不进入 sitemap / hreflang / `og:locale`；
- 任何试点语言都必须先通过自动化预检（M4.2）再进入母语审校，**不得仅凭机翻直接升级**。

## 3. seo-ready 放量门禁（全部满足才可）

| 门禁 | 要求 | 证据 / 验证 |
| :--- | :--- | :--- |
| 结构完整 | 18 模块 / 1810 键，键集合 / 占位符 / 类型与 zh-CN 同构，无 `TODO:`；非 CJK 语无中文残留 | `pnpm i18n:check`、`pnpm i18n:check-seo-ready-pilot --locale <code>`、`test:i18n` |
| 术语确认 | 按 `docs/i18n/translation.md` §8 术语表逐项确认；新增 / 争议术语有记录 | 审校证据文件 / 试点记录（§4 模板） |
| 母语终审 | 母语审校人（注明语言 / 资质）完成 18 模块审校，`nativeReview=true`（作为发布声明记入 §4.1 审校证据；`seo-ready` 语言按规则移出台账，该字段不写入 `i18n/translation-provenance.json`）；审校问题已修复 | 审校记录（人、日期、范围、问题关闭），审校后的语言包 diff |
| 核心页视觉抽检 | 登录 / 注册 / SSO 登录 / 个人中心 / 管理端三表（users / applications / sso providers）在 390 / 1440 下无横向溢出、关键文案无截断；必要时记录截图或断言输出 | `localized-overflow`、`localized-core` / 定向视觉与几何断言 |
| 服务端与组件库 | 运行时 loader、邮件消息表、caomei-ui 注册覆盖该语 | 相关单测 / `test:i18n` |
| 注册与台账 | `i18n/config/locale-registry.ts` 该语 `readiness=seo-ready`、`indexable=true`；`i18n/translation-provenance.json` 移出该语（`seo-ready` 不登记台账） | `pnpm i18n:check-provenance`、`pnpm i18n:check-fallback`、readiness 测试 |
| SEO 放量 | 仅该语（及 zh-CN / en-US）进入 sitemap / hreflang / `og:locale`；其他 14 语保持 `noindex` | `tests/unit/utils/shared/seo.spec.ts`、`tests/i18n/locale-readiness.spec.ts`、`nuxt.config.ts` / `utils/shared/seo.ts` 相关断言 |
| 独立提交 | `seo-ready` 升级必须独立提交，不与翻译批次 / 其他条目混提 | 提交记录与 Review Gate |

> 当前 `utils/shared/seo.ts` 已按 `readiness === 'seo-ready' && indexable` 派生 `INDEXABLE_LOCALE_CODES`，sitemap / hreflang / `og:locale` 与页面 robots 已共用该集合；升级提交只需按上述门禁同步 Registry / 台账 / 测试与证据，不应绕过派生逻辑硬编码语言列表。

## 4. 单语试点流程（M4.3，待外部输入）

1. **用户输入确认**：记录 §5 清单（语言、母语审校人 / 资质、预算 / 时间、SEO 放量授权）；未提供前不开始。
2. **自动化预检**：运行 `pnpm i18n:check-seo-ready-pilot --locale <code>`（M4.2 只读命令）确认候选满足结构 / 状态 / 台账前置；不修改任何文件。
3. **母语审校**：按 18 模块 / 1810 键审校并确认术语；输出审校证据（§4.1 模板），必要时提交语言包修订。
4. **核心页抽检**：按 §3 核心页清单在 390 / 1440 检查无溢出 / 截断 / 文案错误，记录结果。
5. **独立升级提交**：同步 `i18n/config/locale-registry.ts`（`readiness=seo-ready`、`indexable=true`）、`i18n/translation-provenance.json`（移出该语）、`docs/i18n/translation.md` / `docs/standards/i18n.md` 台账说明、`tests/i18n/*` 与 SEO 断言；补审校证据到本文件 §4.1 或独立治理记录。
6. **验证与回退**：`pnpm i18n:check`、`test:i18n`、`typecheck`、`lint`、定向 `localized-overflow` / `seo` 测试与全量门禁；若索引 / sitemap / 文案质量异常，回退 Registry / 台账与 SEO 提交（恢复 `ui-ready` / `noindex`）。

### 4.1 审校证据模板（M4.3 回填）

| 项 | 内容 |
| :--- | :--- |
| 语言 / 审校人（资质） | 待用户提供 |
| 审校日期 / 范围 | 18 模块 / 1810 键（逐模块确认） |
| 术语确认 | 与 `docs/i18n/translation.md` §8 的差异 / 新增术语记录 |
| 审校问题与关闭 | 问题列表 / 修复提交 / 复核结论 |
| 核心页抽检 | 页面清单、视口（390 / 1440）、结果或截图路径 |
| SEO 放量授权 | 用户确认的放量范围（仅该语 sitemap / hreflang / `og:locale`）与确认日期 |
| 最终结论 | 是否满足 `seo-ready` 放量门禁（全部通过 / 退回 ui-ready） |

## 5. 需用户提供的输入（M4.3 前置，缺一不启动）

1. **试点语言**：从 §2 的 15 个 `ui-ready` 语言中选定 1 个（建议优先考虑已有术语表与用户面较广的 `zh-TW` / `ja-JP` 等；最终由用户决定）。
2. **母语审校人 / 资质**：实际母语审校人（姓名 / 语言 / 资质或负责团队）与验收方式；`nativeReview` 必须由真实审校证据支撑。
3. **审校预算 / 时间**：18 模块 / 1810 键 + 核心页抽检的预算与期望完成时间。
4. **术语确认人**：谁对新增 / 争议术语做最终裁定（可与母语审校人同一人）。
5. **SEO 放量授权**：是否允许该语进入 sitemap / hreflang / `og:locale`（仅该语，其他 14 语保持 `noindex`）；以及核心页抽检范围的确认。
6. **回退与验收人**：若审校 / 放量异常由谁确认回退到 `ui-ready` / `noindex`。

## 6. 自动前置与外部/人工划分

| 项 | 归属 | 说明 |
| :--- | :--- | :--- |
| 结构 / 状态 / 台账预检脚本与单测 | 自动（M4.2） | 只读校验，输出可读问题清单；不修改语言状态 |
| 术语表 / 规范交叉引用 | 自动（M4.1） | 文档落档，不改 Registry / provenance / SEO |
| 母语审校、术语确认、核心页人工抽检 | **外部 / 人工（M4.3）** | 需用户提供 §5 输入；无证据不得标 `nativeReview=true` |
| `seo-ready` 升级与 sitemap / hreflang 放量 | **需用户授权（M4.3）** | 独立提交、独立 Review Gate；未授权保持 `noindex` |
