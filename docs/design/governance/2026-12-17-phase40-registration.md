# 2026-12-17 阶段 40 范围登记：UI 语言面第二轮（it-IT / nl-NL / pl-PL / th-TH）

> **状态**：2026-12-17 经用户在范围选择页确认：**阶段 40 采用推荐方案「UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH）」**；开工时机选择「**登记后由定时任务触发开工**」。本次只登记，不写实现代码。
> **阶段编号**：**40**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 15 小条目（M1–M4 四语各 3 + M5 就绪度与收口 3）。
> **范围来源**：[backlog §3.2](../../plan/backlog.md#32-质量与测试)、[阶段 38 范围登记 §10](./2026-12-15-phase38-registration.md#10-与后续未授权方向的关系)、[阶段 39 收口记录 §7](./2026-12-17-phase39-closure.md#7-后续动作)、[caomei-ui 17 语对齐评估](./2026-12-12-caomei-ui-locale-surface-assessment.md)、[i18n 规范](../../standards/i18n.md)、[英文翻译指南](../../i18n/translation.md)。

## 1. 目标

- 将 UI 语言面从 13 语启用扩到 17 语全部启用：将阶段 38 以停用占位骨架登记的 **it-IT / nl-NL / pl-PL / th-TH** 4 语按「语言 × 6 模块」三批翻译（每语 18 模块 / 1810 键，共 7240 键），以 `ui-ready`（不索引）启用并登记 provenance。
- 每语翻译前在 `docs/i18n/translation.md` §8 补语言列与风格规则，沿用 `machine+glossary`、`nativeReview=false`、`ui-ready` / `indexable=false` 口径。
- 完成 17 语就绪度验收：切换器 / 运行时 loader / 邮件消息表 / fallback / noindex / caomei-ui 注册一致，仅 zh-CN / en-US 可索引；4 个新语补 390 / 1440 登录、注册、SSO 登录与 Admin 三表无横向溢出与 noindex 断言（不新增像素基线）；同步 `docs/standards/i18n.md` 与 `.ai/overrides/skills/ui-validator.md` 的启用集说明。
- 不改默认语言、认证端点、`trustedOrigins`、路由前缀策略、SEO 索引口径、部署配置与 `AGENTS.md`；不做文档站语言面与英文文档长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap）；不做母语审校 / `seo-ready` 升级；不做旧质量与安全候选 5 项。

## 2. 决策记录（2026-12-17）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D224 | 阶段范围与开工时机 | 采用推荐方案：只登记 UI 语言面第二轮 4 语（it-IT / nl-NL / pl-PL / th-TH）；开工时机由用户选择「登记后由定时任务触发开工」。旧质量与安全候选 5 项、英文文档长期边界不并入本阶段 | 用户 2026-12-17 在范围选择页选择「UI 语言面第二轮 4 语（推荐）」与「登记后由定时任务触发开工」；阶段 39 收口记录 §7 优先级；本次只登记不写实现代码 |
| D225 | 阶段容量 | 登记 **5 大 / 15 小**：M1–M4 四语各 3、M5 就绪度与收口 3 | 大条目 5 处于 3–8 区间，每个大条目 3 小条目（≤5）；小条目 15 处于 10–15 建议区间，不触发超限说明。4 语共 7240 键（4 × 1810） |
| D226 | 语言批次与顺序 | 依次交付 **it-IT → nl-NL → pl-PL → th-TH**；四语均为 caomei-ui 1.7.0 已支持、阶段 38 M1.1 已登记停用占位与 18 模块 `TODO:` 占位骨架的语言码；不新增阿拉伯语 / 印地语（需 caomei-ui 先补语言与 RTL） | 与当前 Registry 停用集顺序及阶段 39 收口记录 / backlog 表述一致；caomei-ui 1.7.0 内置 17 语（项目 17 码为其子集）；不跨语言混批 |
| D227 | 翻译质量与启用 | 每语 18 模块 / 1810 键，按 core / business / admin 三批各 6 模块；采用 `machine+glossary`、`nativeReview=false`、`ui-ready`、`indexable=false`；每语在 `docs/i18n/translation.md` §8 补语言列与风格规则；18 模块 `TODO:` 清零后启用并登记 provenance | 与阶段 35 / 36 / 38 批次纪律一致；`ui-ready` 允许机翻 + 术语表，不进入索引；不升级 `seo-ready` |
| D228 | 就绪度与视觉口径 | 17 语全部启用后核验切换器 / loader / 邮件表 / fallback / noindex / caomei-ui 注册一致；为 it-IT / nl-NL / pl-PL / th-TH 补 390 / 1440 登录、注册、SSO 与 Admin 三表无横向溢出及 noindex 断言（不新增像素基线）；同步 `docs/standards/i18n.md` 与 `.ai/overrides/skills/ui-validator.md` 的启用集说明（17 码全部启用） | 沿用阶段 38 M5.1 口径；仅 zh-CN / en-US 可索引；4 新语长文案需无横向溢出证据 |
| D229 | 不做什么 | 不并入旧质量与安全候选 5 项（#784、css-what、站点可服务范围机检、`manualSorting`、SF-09）、不并入英文文档长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap）；不做母语审校 / `seo-ready`、阿拉伯语 / 印地语 / RTL、新增像素基线 | 本阶段为 UI 语言面收口；其余方向保留 backlog / roadmap 后续，待另行授权 |
| D230 | 执行顺序 | M1 it-IT → M2 nl-NL → M3 pl-PL → M4 th-TH → M5 就绪度与收口；每语按 core → business → admin（含启用）三批，18 模块清零后才启用，不提前暴露 TODO；语种之间不混批，便于独立验收与回滚；M5.1 依赖四语全部启用，M5.2 依赖全部交付条目，M5.3 依赖 M5.2 与 CI 结论 | 与阶段 36 / 38 同口径；独立语言批次失败面与回滚面独立 |
| D231 | 验证门禁 | 各翻译小条目最小门禁 `pnpm i18n:check` / `test:i18n` 与定向单测；启用批次同步 Registry / loader 负向清单 / 邮件消息表 / caomei-ui 注册 / provenance 与测试；M5.1 加定向溢出 / noindex 断言与 `docs:anchors` / `lint:md:check`；M5.2 跑全量 `lint` / `lint:css` / `typecheck` / `test` / `test:coverage` / `build` / `i18n:check` / `locale-paths:check` / `lint:duplicate` / `docs:build` / `docs:anchors` / `planning:check` / `ai:check` / `audit:check` 并确认 CI 全绿 | 沿用阶段 38 门禁口径；视觉仍不新增像素基线 |
| D232 | 开工状态与状态载体 | 本登记提交不写实现代码；用户选择「登记后由定时任务触发开工」，M1.1 在下一个定时任务周期开始；`.session` 标 `registered_awaiting_trigger` 并指向 M1.1；`todo.md` 全部条目标「未开始」 | 与阶段 38 / 39 登记口径一致；用户 2026-12-17 范围选择页明确选择 |

## 3. 现状取证（2026-12-17）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| I18N-20 | `i18n/config/locale-registry.ts` | 17 码目标中 13 语启用、4 语停用占位（it-IT / nl-NL / pl-PL / th-TH，`enabled=false` / `readiness=draft` / `switchable=false` / `indexable=false`）；caomei-ui 1.7.0 内置 17 语 | `package.json`（`caomei-ui` 1.7.0）；Registry |
| I18N-21 | `i18n/locales/{it-IT,nl-NL,pl-PL,th-TH}/**` | 4 语各 18 模块 JSON 均为占位骨架：每语 1810 个 `TODO:` 叶子 / 1810 叶子，共 7240 键待翻译；`i18n/translation-provenance.json` 尚无 4 语条目 | 文件统计；`ls i18n/locales/*` |
| I18N-22 | `docs/i18n/translation.md` §8、`docs/standards/i18n.md`、`.ai/overrides/skills/ui-validator.md` | 术语表 §8 已有 10 个语言列（zh-CN / en-US / es-ES / fr-FR / de-DE / ru-RU / pt-BR / id-ID / vi-VN / tr-TR），缺 it / nl / pl / th 列与风格规则；规范与 override 标注当前 13 语启用、4 语停用占位 | 文件检索 |
| I18N-23 | 测试与视觉断言 | `locale-readiness` / `locale-registry` / `placeholder-locales` / 运行时 loader / `localized-core` 切换器断言当前按 13 语启用与 4 语停用占位推导；阶段 38 M5.1 已覆盖 3 新语 390 / 1440 溢出与 noindex（无新语像素基线） | 测试源码；[阶段 38 M5.1 就绪度](./2026-12-15-phase38-readiness.md) |
| CI-6 | GitHub Actions / 本地 git | master `16d2a292` CI 全绿（Test / Publish Docker / Deploy VitePress / Run TODO / CodeQL），工作区干净并与 origin/master 同步 | `gh run list`；`git status` |
| GH-6 | GitHub | open PR 0；open issue：#783（所有者的阶段 37 提案，已交付未关闭，无更新）、#114（help wanted / question 讨论类）；无阻塞本阶段事项 | `gh issue list` / `gh pr list` |
| AUDIT-3 | `docs/design/governance/audit-status.md` | 最近安全 / UI 审计 2026-12-12 均为 `verified`；下次周审计 `2026-12-19`，无逾期 | 审计状态文件 |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | it-IT 翻译与启用 | 3 | core / business / admin 三批 18 模块；启用并登记 provenance |
| M2 | nl-NL 翻译与启用 | 3 | 同上 |
| M3 | pl-PL 翻译与启用 | 3 | 同上 |
| M4 | th-TH 翻译与启用 | 3 | 同上 |
| M5 | 就绪度与收口 | 3 | 17 语就绪度与 4 新语溢出 / noindex；全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **5 大条目 / 15 小条目**：大条目 5 处于 3–8 区间；每个大条目 3 小条目（≤5）；小条目 15 处于 10–15 建议区间。每语 3 条由 [i18n 规范 §13.2](../../standards/i18n.md) 的「语言 × 6 模块」批次固定，不合并；M5 就绪度 / 门禁 / 归档按阶段 35 / 36 / 38 惯例单列。
- **commits 15–18 / 译文 7,240 键（4 语 × 1810）**；每语占位骨架已在阶段 38 生成并入库，本阶段只做翻译与启用；`docs/i18n/translation.md` 每语 core 批次补列与风格规则（4 次文档改动随各 M.x.1）。
- **单小条目上限**：≤10 文件 / 800 行建议；翻译批次每组 6 个 JSON；启用批次含 Registry / loader 负向清单 / 邮件消息表 / caomei-ui 注册 / provenance / 测试 / 文档联动（按阶段 36 / 38 同口径，交付物行同步说明超阈值情况）。
- **不做什么容量**：母语审校 / `seo-ready`、新语像素基线、其他语言 / RTL、文档站语言面与英文长期边界、旧质量与安全 5 项均不计入本阶段。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。每语内部 core → business → admin（含启用）；M5.1 依赖 M1–M4 四语全部启用；M5.2 依赖 M1–M4、M5.1；M5.3 依赖 M5.2。

## 7. 不做什么

- 不并入旧质量与安全候选 5 项（#784 忽略修复、css-what 8.1.0 override、站点可服务范围机检、caomei-ui `manualSorting` 采纳、SF-09 上传 key 随机段）；不并入英文文档长期边界（`deployment/integrations/` 5 篇、hreflang / sitemap）。
- 不做母语审校与 `seo-ready` 升级；不把 `ui-ready` 语言写入 sitemap / hreflang；不新增阿拉伯语 / 印地语，不处理 RTL；不新增新语像素基线。
- 不改文档站语言面（保持 zh-CN + en-US）与英文文档；不改默认语言、认证端点、`trustedOrigins`、路由前缀策略、部署配置与 `AGENTS.md`；不把 `docs:front-door` 切 `--strict`。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 4 语翻译量大 / 质量漂移 | 严格「语言 × 6 模块」三批；每批独立提交与门禁；术语表补列 + `machine+glossary` + `nativeReview=false` + 不索引；不跨语言混批 |
| 多语言风格（it / nl / pl / th）术语与语气不一致 | 每语 core 批次先在 `translation.md` §8 定人称 / 风格规则与术语列，再翻译 business / admin；沿用既有 ui-ready 语言口径 |
| 停用占位骨架被打包或提前暴露 | 18 模块 `TODO:` 清零后才启用该语；启用批次同步 Registry / runtime loader 负向清单 / 邮件消息表 / caomei-ui 注册 / provenance；`i18n:check` / `test:i18n` 全量校验 |
| 新语长文案导致布局溢出 | M5.1 对 4 新语在 390 / 1440 登录、注册、SSO 登录与 Admin 三表跑无横向溢出断言并断言 noindex；不新增像素基线 |
| 17 语启用后硬编码 13 语断言漂移 | M5.1 按 Registry 派生断言更新就绪度 / 切换器 / loader / 邮件表测试与文档语言表（`docs/standards/i18n.md`、`ui-validator` override） |
| 阶段登记后定时任务误开工 | D232 明确登记提交不写实现代码；`.session` 标 `registered_awaiting_trigger`，M1.1 由下一个定时任务周期开始，开工前先读登记与当前状态 |

## 9. 里程碑与验收

- **M1**：it-IT 18 模块 / 1810 键完成，TODO 0、占位符 / 类型同构；`ui-ready` 启用（`indexable=false`）；邮件表 / loader / provenance 登记；`i18n:check` / `test:i18n` 通过。
- **M2**：nl-NL 同 M1。
- **M3**：pl-PL 同 M1。
- **M4**：th-TH 同 M1；完成后 17 语全部启用。
- **M5**：17 语切换器 / loader / 邮件 / fallback / noindex / SEO / caomei-ui 注册一致；仅 zh-CN / en-US 可索引；4 新语 390 / 1440 溢出与 noindex 断言通过；全量门禁与 CI 通过；归档分片、索引、roadmap、backlog 与 `.session` 同步。

## 10. 与后续方向的关系

- **旧质量与安全候选组合（未授权）**：#784 忽略修复、css-what 8.1.0 override、站点可服务范围机检、caomei-ui `manualSorting` 采纳、SF-09 上传 key 随机段 5 项保留 [backlog §4.1](../../plan/backlog.md#41-候选组合状态未授权)，待用户另行授权。
- **英文文档长期边界（未授权）**：文档站维持 zh-CN + en-US 双语；阶段 39 已交付 37 页英文文档；`deployment/integrations/` 5 篇与 hreflang / sitemap 为可选后续，待另行授权。
- **UI 语言面后续**：本阶段完成后 17 个语言码全部以 `ui-ready` 启用；如后续需要母语审校 / `seo-ready` 升级、接入 sitemap / hreflang 或新增其他语种 / RTL，需按新候选另行立项；`AGENTS.md` 修改需用户授权。
