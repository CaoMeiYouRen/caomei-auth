# 2026-12-12 caomei-ui 17 语与项目 10 语对齐评估

> **状态**：已完成（阶段 34 M3.3）。结论：**不对齐，且本阶段不扩大语言面**。
> **范围**：只做语言清单对比与启用前提评估，不改 Registry、不新增语言包、不改组件库。
> **取证版本**：`caomei-ui@1.7.0`（`pnpm ls caomei-ui`）、`i18n/config/locale-registry.ts`。
> **相关决策**：阶段 34 [D177 / D182](./2026-12-09-phase34-registration.md#2-决策记录2026-12-09)。

## 1. 取证方法

```bash
ls node_modules/caomei-ui/dist/locale/*.js | sed 's#.*/##;s#\.js##' | sort
pnpm i18n:check-fallback   # 输出「10 个语言 / 6 个启用」
```

- 组件库语言清单来自 `caomei-ui@1.7.0` 的 `dist/locale/*.js`（17 个文件，`index.js` 为注册入口，不计入语言）。
- 项目语言清单来自 `LOCALE_CODES`（10 个），启用状态来自 `LOCALE_REGISTRY[].enabled`。
- 预注册集合来自 `caomei-ui` 的 `PRE_REGISTERED_LOCALES`（当前只有 `zh-CN` / `en-US`）；其余语言必须在 `<CaomeiConfigProvider>` 挂载前经 `caomei-ui/locale/<code>` + `registerLocale` 注册。

## 2. 清单对比

| 语言码 | caomei-ui 1.7.0 | 项目 Registry | 项目当前状态 | 差异 |
| :--- | :-: | :-: | :--- | :--- |
| `zh-CN` | ✅ 预注册 | ✅ | 默认语言，`enabled` / `seo-ready` | 对齐 |
| `en-US` | ✅ 预注册 | ✅ | `enabled` / `seo-ready` | 对齐 |
| `zh-TW` | ✅ | ✅ | `enabled` / `ui-ready` | 对齐（项目自有译文，台账 `machine+glossary`） |
| `ja-JP` | ✅ | ✅ | `enabled` / `ui-ready` | 对齐 |
| `ko-KR` | ✅ | ✅ | `enabled` / `ui-ready` | 对齐 |
| `es-ES` | ✅ | ✅ | 阶段 34 M5 已按 `ui-ready` 启用 | 对齐 |
| `fr-FR` | ✅ | ✅ | `enabled: false` / `draft` | 已登记未翻译 |
| `de-DE` | ✅ | ✅ | `enabled: false` / `draft` | 已登记未翻译 |
| `ru-RU` | ✅ | ✅ | `enabled: false` / `draft` | 已登记未翻译 |
| `pt-BR` | ✅ | ✅ | `enabled: false` / `draft` | 已登记未翻译 |
| `id-ID` | ✅ | ❌ | — | 组件库多出 |
| `it-IT` | ✅ | ❌ | — | 组件库多出 |
| `nl-NL` | ✅ | ❌ | — | 组件库多出 |
| `pl-PL` | ✅ | ❌ | — | 组件库多出 |
| `th-TH` | ✅ | ❌ | — | 组件库多出 |
| `tr-TR` | ✅ | ❌ | — | 组件库多出 |
| `vi-VN` | ✅ | ❌ | — | 组件库多出 |

**结论**：caomei-ui 的 17 语是项目 10 语的**超集**；项目没有任何组件库不支持的语言。差异只有组件库多出的 7 语（`id-ID` / `it-IT` / `nl-NL` / `pl-PL` / `th-TH` / `tr-TR` / `vi-VN`），它们没有项目文案，因此“组件库已支持”不等于“应用可启用”。

## 3. 启用这 7 语的真实成本

| 前提 | 说明 | 当前状态 |
| :--- | :--- | :--- |
| 18 模块 / 1810 键项目文案 | 不能把组件库文案当应用文案；必须按 [i18n 规范 §5.1](../../standards/i18n.md#51-译文来源与标注阶段-8-起) 走翻译批次（语言 × 6 模块） | 未开始 |
| Registry 启用 | `enabled` / `switchable` / `readiness` / `routePrefix` / `fallbackChain` 五项同步 | 未开始 |
| 运行时加载器 | 把该语言从 `locale-runtime-loader` 的负向 glob 移除，并补服务端邮件消息表 | 未开始 |
| 组件库注册 | 非预注册语言需在 `plugins/caomei-locale.ts` 增加 `caomei-ui/locale/<code>` 加载器 | 未开始 |
| provenance | `i18n/translation-provenance.json` 登记 `source` / `reviewLevel` / `nativeReview` / 模块覆盖 / `updatedAt` | 未开始 |
| 门禁 | `pnpm i18n:check`、`pnpm i18n:check-provenance`、语言切换与视觉用例 | 未开始 |

按 [backlog 的 i18n 条目](../../plan/backlog.md#32-质量与测试) 的容量口径，一个语言需要 3 个小条目（18 模块 ÷ 6）；7 语就是 21 个小条目。按 [规划规范 §4](../../standards/planning.md#4-粒度模型) ，单阶段小条目建议 10–15，达到 20 条及以上属于容量告警并须在登记时取得用户确认，因此至少需要两个阶段。

## 4. 结论与建议

1. **本阶段不扩大语言面**：保持项目 10 语，阶段 34 只完成 es-ES 试点；与 D182 一致。
2. **阶段 35 不纳入这 7 语**：先把 `fr-FR` / `de-DE` / `ru-RU` / `pt-BR` 四语翻译与新语言切换器验收做完，再把 `id-ID` 等 7 语作为“语言面第二轮”候选。
3. **不修改 caomei-ui 上游**：组件库多语言是能力储备，不构成项目必须跟进的义务；项目以 Registry 为唯一事实源。
4. **复核点**：每次 caomei-ui 大版本升级时重跑第 1 节取证命令；若组件库新增语言而项目 Registry 不跟进，只更新本记录的清单，不自动启用。
5. **登记**：本结论同步到 [backlog §3.2](../../plan/backlog.md#32-质量与测试) 的「caomei-ui 新增语言对齐」条目，作为阶段 35 之后的候选依据。

## 5. 证据

- `caomei-ui@1.7.0`：`dist/locale/` 下 17 个语言文件（`de-de` / `en-us` / `es-es` / `fr-fr` / `id-id` / `it-it` / `ja-jp` / `ko-kr` / `nl-nl` / `pl-pl` / `pt-br` / `ru-ru` / `th-th` / `tr-tr` / `vi-vn` / `zh-cn` / `zh-tw`）。
- `PRE_REGISTERED_LOCALES = ['zh-CN', 'en-US']`。
- 项目 `LOCALE_CODES` / `LOCALE_REGISTRY`：10 语，当前启用 6 语（es-ES 由阶段 34 M5 启用）。
- 门禁：`pnpm i18n:check`、`tests/i18n/placeholder-locales.spec.ts`、`tests/unit/plugins/caomei-locale.spec.ts`。
