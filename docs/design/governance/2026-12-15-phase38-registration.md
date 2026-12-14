# 2026-12-15 阶段 38 范围登记：UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径

> **状态**：2026-12-15 经用户在范围选择页确认：**阶段 38 采用方案 A（UI 语言第一批 3 语 + 语言面基座 + 译前口径）**；昵称字符集策略选择「允许拉丁重音字母」；**本次只登记，待确认开工**（备注：开工等待下一个定时任务周期）。
> **阶段编号**：**38**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 15 小条目（M1 基座与译前口径 3 + M2–M4 三语各 3 + M5 就绪度与收口 3）。
> **范围来源**：[caomei-ui 17 语对齐评估](./2026-12-12-caomei-ui-locale-surface-assessment.md)、[backlog §3.2](../../plan/backlog.md)、[i18n 规范](../../standards/i18n.md)、[英文翻译指南](../../i18n/translation.md)。

## 1. 目标

- 将目标语言面从 10 语扩到 17 码：新增的 7 个 caomei-ui 已支持语言先以「停用 + 占位骨架」登记，阶段 38 交付并启用其中 3 语：**id-ID / vi-VN / tr-TR**（各 18 模块 / 1810 键，按「语言 × 6 模块」三批翻译，`ui-ready` 启用、不索引）。
- 在翻译新语种前统一两处源文口径，避免 7 个新语种继承旧问题：
    - 昵称字符集改为**允许拉丁重音字母**，并统一相关提示措辞与校验测试；
    - 2FA 场景统一为「**备份码 / backup codes**」，独立邮箱恢复功能保留「恢复码 / recovery codes」，先修 zh-CN / en-US 源并同步受影响语种。
- 完成语言面基座：17 码 Locale Registry、BCP 47 / auth 边界别名、caomei-ui 注册映射与插件加载器、运行时 loader 负向清单、7 语占位骨架与相关门禁 / 测试适配。
- 完成 13 语就绪度验收：切换器 / 运行时 loader / 邮件消息表 / fallback / noindex / SEO 过滤一致；仅 zh-CN / en-US 可索引；新增 3 语做 390 / 1440 无横向溢出与 noindex 断言（不新增像素基线）。
- 不改默认语言、认证端点、路由前缀策略与应用 SEO 索引口径；不改文档站语言面与英文正文（英文文档优化另立未授权候选）。

## 2. 决策记录（2026-12-15）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D205 | 阶段范围 | 采用方案 A：UI 语言第一批 3 语 + 语言面基座 + 译前口径；本次只登记、待确认开工。旧「质量与安全小额收口」候选组合不并入本阶段，其中昵称字符集与 2FA 命名并入 M1 | 用户 2026-12-15 在范围选择页选择方案 A；备注「开工等待下一个定时任务周期」；后续 UI 语言第二批与英文文档优化不预留阶段编号 |
| D206 | 阶段容量 | 登记 **5 大 / 15 小**：M1 基座与译前口径 3、M2–M4 三语各 3、M5 就绪度与收口 3 | 大条目 5 处于 3–8 区间；小条目 15 处于 10–15 建议区间，不触发超限说明 |
| D207 | 语言批次与顺序 | 第一批 **id-ID / vi-VN / tr-TR**；后续未授权候选 **it-IT / th-TH / pl-PL / nl-NL**；排序按互联网用户规模与 caomei-ui 1.7.0 已支持清单 | 7 语均为 caomei-ui 1.7.0 已内置语言；阿拉伯语 / 印地语不在组件库语言清单内，需上游先补语言并另做 RTL，不纳入本阶段 |
| D208 | 译前口径：昵称字符集 | 允许拉丁重音字母（放行 `U+00C0–U+00FF` 字母，保留控制字符 / 空格 / NBSP 等排除）；相关提示统一为「字母、数字与常见标点」口径（其余 6 语已使用该口径，只需更新 zh-CN / zh-TW / ja-JP / ko-KR 4 语），补重音昵称测试 | 用户 2026-12-15 选择「允许拉丁重音字母」；现行 `nicknameSchema` / `nicknameValidator` 排除 `U+00A0–U+00FF`，pt-BR 的 João / Conceição 会被拒；先定口径再翻译新语种，避免返工 |
| D209 | 译前口径：2FA 命名 | 2FA 功能统一为「备份码 / backup codes」；独立邮箱恢复功能保留「恢复码 / recovery codes」；先改 zh-CN / en-US 源，再同步 de-DE / ru-RU 等受影响的既有译文 | zh-CN `security.twoFactor.*` 混用「备份码 / 恢复码」；en-US / de-DE / ru-RU 继承两套名字；文档站术语表已有「备份码 → backup codes」口径 |
| D210 | 基座口径 | Locale Registry 扩至 17 码（新 7 码追加在现有 10 码之后，按语言码字母序），新增 7 码先 `enabled=false` / `readiness=draft` / `switchable=false` / `indexable=false`；同步 BCP 47、auth 边界别名、caomei-ui 映射与插件加载器、运行时 loader 负向清单；7 语占位骨架由生成器产出 | 现有代码类型与测试多处假设 10 语；先登记停用可复用阶段 20 占位骨架与阶段 34–36 启用流程；占位骨架为生成物，不计入小条目规模口径 |
| D211 | 翻译质量与启用 | 每语 18 模块 / 1810 键，按 core / business / admin 三批各 6 模块；采用 `machine+glossary`、`nativeReview=false`、`ui-ready`、`indexable=false`；每语在 `docs/i18n/translation.md` §8 补语言列与风格规则；18 模块 `TODO:` 清零后启用并登记 provenance | 与阶段 35 / 36 的批次纪律一致；`ui-ready` 允许机翻 + 术语表，不进入索引；不升级 `seo-ready` |
| D212 | 不做什么 | 不做其余 4 语翻译 / 启用、不做母语审校或 `seo-ready`、不新增像素基线、不改文档站语言（保持 zh-CN / en-US）与英文正文；不做旧候选组合其余 5 项（#784、css-what、站点可服务范围机检、manualSorting、SF-09）；不改默认语言、认证端点与部署配置 | 保持本阶段边界；文档英文优化与旧候选留 backlog，待另行授权 |
| D213 | 执行顺序 | M1 基座与译前口径 → M2 id-ID → M3 vi-VN → M4 tr-TR → M5 就绪度与收口；每语按 core → business → admin 三批，18 模块清零后才启用，不提前暴露 TODO；M1.2 / M1.3 须早于 M2–M4 的翻译源文 | 源文口径若后修会污染 3 个新语种译文；语言之间不混批，便于独立验收与回滚 |
| D214 | 开工状态 | 本登记提交不写实现代码；实施从 M1.1 开始，须经用户确认开工（备注：开工等待下一个定时任务周期） | 用户 2026-12-15 在范围选择页选择「只登记，待确认开工」；本提交只同步规划载体与登记记录 |

## 3. 现状取证（2026-12-15）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| I18N-10 | `i18n/config/locale-registry.ts`、`node_modules/caomei-ui/dist/locale` | 项目 10 语全部启用；caomei-ui 1.7.0 内置 17 个语言文件（另含 `index.js`），多出 id-ID / it-IT / nl-NL / pl-PL / th-TH / tr-TR / vi-VN 7 语；项目没有组件库不支持的语言 | `ls node_modules/caomei-ui/dist/locale/*.js`；Registry |
| I18N-11 | `i18n/locales/**`、`i18n/translation-provenance.json`、`docs/standards/i18n.md` | 每语 18 模块 / 1810 键；`pnpm i18n:check-sync` 通过；8 个 `ui-ready` 语言 `nativeReview=false`，仅 zh-CN / en-US 为 `seo-ready` 且可索引 | `pnpm i18n:check-sync`；provenance |
| I18N-12 | 测试与视觉断言 | `locale-readiness.spec.ts` 断言 `LOCALE_CODES` 长度 10 且全部启用、每语 1810 键；`locale-registry.spec.ts` 断言长度 10 与启用列表；`localized-core.visual.spec.ts` 断言切换器列出 10 语；`placeholder-locales.spec.ts` 与 runtime-loader 测试按 Registry 推导停用语言与负向清单 | 测试源码 |
| I18N-13 | `utils/shared/validators.ts`、`utils/shared/validate.ts` | `nicknameSchema` 与 `nicknameValidator` 的正则排除 `\u0000-\u001F\u0020\u007F-\u009F\u00A0-\u00FF`，葡语重音字母被拒；zh-CN / zh-TW / ja-JP / ko-KR 提示写「中英文」（ja / ko 写日语 / 韩语与英语），与其余语种「字母 / 数字 / 常见标点」措辞不一致 | 文件行 32 / 161–172；10 语 `profile.json` |
| I18N-14 | `i18n/locales/zh-CN/{security,auth}.json` 等 | zh-CN `security.twoFactor.backupTitle` 为「备份恢复码」、`backupDesc` / `copy` 用「恢复码」，`backupRegenerate` 等用「备份码」；en-US `backupTitle` 为 "Backup recovery codes"；de-DE / ru-RU 同样混用两套名字 | 文件；10 语 QA |
| I18N-15 | `plugins/caomei-locale.ts`、`composables/utils/use-caomei-locale.ts`、`i18n/config/locale-runtime-loader.ts` | 8 个非预注册语言由插件按启用语言注册；locale 映射与加载器类型按 `LocaleCode` 强制补齐；全部启用后运行时 loader 无语言负向清单，测试断言「启用新语言时必须同步负向清单」 | 文件与单测 |
| DOC-19 | `docs/i18n/translation.md`、`docs/**` | 文档站仅 zh-CN / en-US 双语；英文 16 篇、台账 6 条 pending（首页、deployment/docker、deployment/database、usage/getting-started、usage/app-integration、usage/faq）；`login-config/` 15 篇、`api/` 6 篇、`deployment/integrations/` 5 篇仅有中文 | 台账；`find docs` |
| CI-4 | GitHub Actions / 本地 git | master `5351892c` CI 全绿（Test / Publish Docker / Deploy VitePress / Run TODO / CodeQL）；工作区干净并与 origin/master 同步 | `gh run list`；`git status` |
| GH-4 | GitHub | open PR 0；open issue：#784 自动误报、#783 阶段 37 来源提案（已交付未关闭）、#114 讨论；无阻塞本阶段的代码事项 | `gh pr list` / `gh issue list` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | 语言面基座与译前口径 | 3 | 17 码 Registry / 映射 / loader / 占位骨架与测试；昵称字符集；2FA 备份码命名 |
| M2 | id-ID 翻译与启用 | 3 | core / business / admin 三批 18 模块，启用并登记 provenance |
| M3 | vi-VN 翻译与启用 | 3 | 同上 |
| M4 | tr-TR 翻译与启用 | 3 | 同上 |
| M5 | 就绪度与收口 | 3 | 13 语就绪度与溢出断言；全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **5 大条目 / 15 小条目**：大条目 5 处于 3–8 区间；小条目 15 处于 10–15 建议区间。M1 的 3 条分别为跨语言基座、昵称源文口径、2FA 命名口径，三者失败面与回滚面独立，不能合并；每语 3 条由 [i18n 规范 §13.2](../../standards/i18n.md) 的「语言 × 6 模块」批次固定；M5 按阶段 35 / 36 惯例单列就绪度、门禁与归档。
- **commits 15–18 / 译文约 5,430 键（3 语 × 1810）**；M1.1 的 7 语占位骨架由 `pnpm i18n:scaffold-placeholders` 生成（126 个 JSON，属于 [规划规范](../../standards/planning.md) §4 的生成物口径，不计入单小条目规模；阶段 20 已有同类提交先例）。
- **单小条目上限**：≤10 文件 / 800 行新增；翻译批次每组 6 个 JSON；跨语种源文修正（昵称 4 语提示 + schema / 测试、2FA 命名 4 语）属必须同批的跨语文案，文件数小且行数远低于 800；语言启用批次含 Registry / loader / 邮件 / provenance / 测试联动，按阶段 36 同口径处理。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。M1.2 / M1.3 须在 M2 之前完成；M2–M4 各自按 core → business → admin 三批，18 模块 `TODO:` 清零后才启用该语言；M5.1 依赖三语全部启用，M5.2 依赖全部交付条目，M5.3 依赖 M5.2 与 CI 结论。

## 7. 不做什么

- 不翻译 / 不启用其余 4 语（it-IT / th-TH / pl-PL / nl-NL），只保留停用占位骨架；不新增阿拉伯语 / 印地语，不处理 RTL。
- 不做任何语言的母语审校或 `seo-ready` 升级，不把 `ui-ready` 语言写入 sitemap / hreflang。
- 不新增新语言像素基线；只做 390 / 1440 无横向溢出与 noindex 断言。
- 不改文档站语言面与英文正文：不关闭 `docs/i18n/translation.md` 的 6 条 pending，不翻译 `login-config/` / `api/` / `deployment/integrations/`。
- 不做旧候选组合其余 5 项（#784 忽略修复、css-what 8.1.0 override、站点可服务范围机检、caomei-ui `manualSorting` 采纳、SF-09 上传 key 随机段）。
- 不改默认语言、认证端点、`trustedOrigins`、路由前缀策略、部署配置与 `AGENTS.md`。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 3 语翻译量大导致阶段超时或质量漂移 | 严格按「语言 × 6 模块」三批；每批独立提交与门禁；术语表补列 + `machine+glossary` + `nativeReview=false` + 不索引；不跨语言混批 |
| 17 码改造触及大量 10 语硬编码断言 | M1.1 统一更新 Registry / 占位 / 就绪度 / 切换器 / 插件 / SEO 测试；能按 Registry 派生的断言不留硬编码；`i18n:check` / `test:i18n` 全量校验 |
| 停用语言占位骨架被打包或误启用 | 恢复运行时 loader 语言负向 glob 并同步守卫测试；占位测试校验每个模块全占位或全译文；Registry 保持 `enabled=false` 直到 18 模块清零 |
| 昵称放宽引入空白 / 控制字符或遗漏旧校验 | 同时修改 `nicknameSchema` 与 `nicknameValidator`，补「重音字母通过 + 控制字符 / 空格 / NBSP 拒绝」双向测试；10 语提示统一口径 |
| 2FA 命名修复污染独立恢复码功能 | 先改 zh-CN / en-US 源再同步 de-DE / ru-RU 等受影响译文；逐键核对 `twoFactor.*` 与 `recoveryCodes.*` 命名边界；定向文案断言 |
| 新语长文案导致布局溢出 | M5.1 对 id-ID / vi-VN / tr-TR 在 390 / 1440 登录、注册、SSO 与 Admin 表格跑无横向溢出断言，并断言 noindex；不新增像素基线 |
| caomei-ui 注册 / 映射遗漏导致组件内建文案回退中文 | `use-caomei-locale` 与 `plugins/caomei-locale` 类型层强制补齐 7 语；插件单测按启用语言断言注册行为 |
| 阶段 38 只登记未开工造成状态漂移 | 本次登记后 `.session/current-task.yaml` 与 `runtime-state.json` 标「已登记、待确认开工」，next steps 指向 M1.1；定时任务不得自行开工，等待确认 |

## 9. 里程碑与验收

- **M1**：17 码 Registry（7 新码停用 / draft，7 语 18 模块占位骨架同构）；BCP 47 / auth 别名 / caomei-ui 映射与加载器 / 运行时 loader 负向清单与测试同步；`pnpm i18n:check` / `test:i18n` 通过；昵称允许重音字母并保留控制字符 / 空格 / NBSP 排除，相关 4 语提示更新；2FA 命名 10 语源文与受影响译文统一。
- **M2**：id-ID 18 模块 / 1810 键完成，`TODO:` 0、占位符 / 类型同构；`ui-ready` 启用（`indexable=false`）；邮件表 / loader / provenance 登记；`i18n:check` / `test:i18n` 通过。
- **M3**：vi-VN 同 M2。
- **M4**：tr-TR 同 M2；完成后 13 语启用，其余 4 语保持停用占位。
- **M5**：13 语切换器 / loader / 邮件 / fallback / noindex / SEO 一致；仅 zh-CN / en-US 可索引；3 新语溢出与 noindex 断言通过；全量门禁与 CI 通过；阶段归档、索引、roadmap、backlog 与 `.session` 同步。

## 10. 与后续未授权方向的关系

- **UI 语言第二批（未授权，不预留阶段编号）**：it-IT / th-TH / pl-PL / nl-NL；计划由阶段 38 M1.1 先登记停用占位，第二批只需按语言批次翻译、启用与就绪度验收（预计 4 语 × 3 + 就绪度 / 收口 = 5 大 / 15 小，立项时按当时证据复核）。
- **英文文档优化（未授权，不预留阶段编号）**：用户 2026-12-15 指定为 UI 语言批次之后的优先方向；候选范围为先清 `docs/i18n/translation.md` 的 6 条待同步，再按容量纳入 `login-config/` 15 篇与 `api/` 6 篇；`deployment/integrations/`（5 篇）与 hreflang / sitemap 为可选后续。文档站保持 zh-CN + en-US 双语，不扩更多语种。
- **旧「质量与安全小额收口」候选组合（未授权）**：昵称字符集与 2FA 命名并入本阶段 M1；其余 5 条（#784、css-what、站点可服务范围机检、manualSorting、SF-09）保留在 [backlog §4.1](../../plan/backlog.md)，不再占用阶段编号。
