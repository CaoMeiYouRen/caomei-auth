# 2026-12-13 阶段 36 范围登记：10 语收尾（ru-RU / pt-BR）

> **状态**：2026-12-13 经用户选择方案 A 并授权规划：**收尾 10 语，交付 ru-RU / pt-BR 并完成 10 语就绪度**。
> **阶段编号**：**36**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：4 大条目 / 9 小条目。
> **范围来源**：[backlog §3.2](../../plan/backlog.md#32-质量与测试) i18n 10 语内容扩展、[阶段 35 收口](./2026-12-12-phase35-closure.md)、[审计状态](./audit-status.md)。

## 1. 目标

- 交付 ru-RU 与 pt-BR 两个语言：各 18 模块 / 1810 键，按「语言 × 6 模块」三批翻译，以 `ui-ready` 启用（可切换、可访问、不索引）。
- 完成 10 语就绪度验收：10 语全部启用，切换器 / 运行时 loader / 邮件 / fallback / noindex 一致；仅 zh-CN / en-US 进入 sitemap / hreflang。
- 补齐翻译术语表的 Русский / Português (Brasil) 列，保持术语可执行。
- 不改默认语言、认证端点、路由前缀策略与应用 SEO 索引口径；不升级任何语言为 `seo-ready`。

## 2. 决策记录（2026-12-13）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D191 | 阶段范围 | 采用方案 A：只交付 ru-RU / pt-BR 与 10 语就绪度；文档站可服务范围机检、文档国际化第 2 期、Admin 体验债不并入 | 用户 2026-12-13 在范围选择页选择 A；保持阶段聚焦，避免与翻译批次混批 |
| D192 | 翻译质量口径 | 两语均采用 `machine+glossary`、`nativeReview=false`、`readiness=ui-ready`、`indexable=false` | 与 es-ES / fr-FR / de-DE 一致；[i18n 规范 §5.1 / §13](../../standards/i18n.md#51-译文来源与标注阶段-8-起) |
| D193 | 执行顺序 | M1 ru-RU → M2 pt-BR → M3 10 语就绪度 → M4 收口；每语言 18 模块清零后启用，不提前暴露 TODO | 与阶段 34 / 35 的批次纪律一致；两语互不混批 |
| D194 | 10 语就绪度定义 | 10 语全部 `enabled` / `switchable`；8 个 `ui-ready` 语言保持 `indexable=false`；仅 zh-CN / en-US 进入 sitemap / hreflang / `og:locale` | 不改变既有 SEO 口径；本轮不升级任何语言 |
| D195 | 术语表扩展 | `docs/i18n/translation.md` §8 增加 Русский / Português (Brasil) 两列；俄语用 «вы»，葡萄牙语（巴西）用 «você» | 术语表是翻译批次的单一事实源；语言人称口径需在首批前落文 |
| D196 | 不做 | 不做任何语言的母语审校 / `seo-ready`、不做文档国际化第 2 期正文扩容、不启用 caomei-ui 多出的 7 语、不做 Admin 数据表卡片化 / 日志过滤 / 浮动层级收敛 | 产能与 UI 设计取舍不在本轮；保持 9 小条目可闭环 |

## 3. 现状取证（2026-12-13）

| 编号 | 位置 | 事实 | 证据 |
| :--- | :--- | :--- | :--- |
| I18N-8 | `i18n/config/locale-registry.ts` | 当前 8 语启用（zh-CN / en-US / zh-TW / ja-JP / ko-KR / es-ES / fr-FR / de-DE）；ru-RU / pt-BR 仍 `draft` | Registry |
| I18N-9 | `i18n/locales/ru-RU/**`、`pt-BR/**` | 各 18 模块 / 1810 键，值 100% 为 `TODO:` 占位 | `pnpm i18n:check` / `grep -c TODO:` |
| DOC-10 | `docs/i18n/translation.md` §8 | 术语表已有中 / 英 / 西 / 法 / 德列，缺俄 / 葡列 | 文件 |
| CI-2 | GitHub Actions | 阶段 35 收口 head `3a344e76`：Test / Deploy VitePress / Publish Docker Image / Run TODO to Issue / CodeQL 全绿 | `gh run list` |
| GH-2 | GitHub | open PR 0；open issue：`#782` 周审计追踪、`#114` 反馈 / 交流群，无阻塞本阶段的代码事项 | `gh pr list` / `gh issue list` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :---: | :--- |
| M1 | ru-RU 翻译与启用 | 3 | core / business / admin 三批 18 模块，provenance 与 Registry 启用 |
| M2 | pt-BR 翻译与启用 | 3 | 同上 |
| M3 | 10 语就绪度验收 | 1 | 切换器 / loader / 邮件 / fallback / noindex / SEO / 全量 i18n 门禁 |
| M4 | 收口 | 2 | 全量门禁与 CI；归档与状态同步 |

## 5. 容量基线

- **4 大条目 / 9 小条目**：大条目 4 处于 3–8 区间；小条目 9 低于 10 的建议下限，**不合并原因**：翻译原子单位为「语言 × 6 模块」，两语已占 6 条，无法再合并而不混语言；就绪度 1 条与收口 2 条分别承载跨语言验收与归档，不能并入翻译批次。若强行凑到 10 条，只能把单批 6 模块拆成更小单元，违反 i18n §13.2。
- **commits 9–12 / files 40–50 / 代码与译文行 3600–4000**（两语各 1810 键，按值替换计约 3620 行；术语表与测试约 200 行）。
- **单小条目上限**：≤10 文件 / 800 行；翻译按「语言 × 6 模块」分批，每批 6 个 JSON。

## 6. 执行顺序

M1 → M2 → M3 → M4。M1.3 / M2.3 启用前必须 18 模块 `TODO:` 清零；M3 依赖两语启用；M4 依赖全部。

## 7. 不做什么

- 不做 ru-RU / pt-BR 或既有 8 语的母语审校、不升级 `seo-ready`。
- 不做文档国际化第 2 期正文扩容（integrations / login-config / API 摘要）。
- 不启用 caomei-ui 多出的 7 语，不调整组件库。
- 不做 Admin 数据表卡片化、日志 userId 过滤、manualSorting / FormItem 清理、浮动层级收敛。
- 不改默认语言、认证端点、`trustedOrigins`、应用路由前缀与 SEO 索引口径。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 两语翻译量导致阶段超时 | 严格按语言 × 6 模块三批；每批独立提交与门禁，不跨语言混批 |
| 翻译质量不可控 | 术语表 + 占位符同构 + `nativeReview=false` + 不索引；`i18n:check` / `check-provenance` 阻断结构问题 |
| 俄语 / 葡语长文案导致布局溢出 | M3 启用前按 8 语既有矩阵抽检 390 / 1440 登录、注册、SSO 与 Admin 表格；沿用 UI 审计的溢出守卫 |
| 10 语切换器 / 邮件表漏登记 | `ENABLED_LOCALES` / `EMAIL_MESSAGE_LOCALES` / loader glob 与测试同批更新；`i18n:check` 全量扫描 |
| 语言启用顺序与提交交错 | ru 完成再启 ru，pt 完成再启 pt；归档按条目编号与 SHA 时间双列记录 |

## 9. 里程碑与验收

- **M1**：ru-RU 18 模块 / 1810 键完成，`TODO:` 0、占位符 / 类型同构；`ui-ready` 启用（`indexable=false`）；provenance 登记；`i18n:check` / `test:i18n` 通过。
- **M2**：pt-BR 同 M1；完成后 10 语启用。
- **M3**：10 语切换器 / loader / 邮件 / fallback / noindex 一致；仅 zh-CN / en-US 可索引；全量 i18n 与定向测试通过；俄 / 葡长文案抽检无横向溢出。
- **M4**：全量门禁与 CI 通过；阶段归档、索引、roadmap、backlog 与 `.session` 同步。
