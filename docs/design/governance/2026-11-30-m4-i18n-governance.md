# 2026-11-30 i18n 台账与仓库治理补强（阶段 21 M4）

> **状态**：已完成（M4.1–M4.4）。
> **范围来源**：[阶段 21 范围登记](./2026-11-29-phase21-registration.md) M4（D86 / D87）。
> **规范落点**：[国际化规范 §5.1](../../standards/i18n.md#51-译文来源与标注阶段-8-起)。

## 1. M4.1 译文台账字段断言

- `source`：必须为非空字符串（去除首尾空白后）。
- `reviewLevel`：只允许 `machine` / `machine+glossary`；新增档位必须同步 [i18n 规范 §5.1](../../standards/i18n.md#51-译文来源与标注阶段-8-起) 与单测。
- `updatedAt`：必须为 `YYYY-MM-DD`，并通过日历校验（拒绝 `2026-02-30` 这类格式正确但不存在的日期）。
- **历史条目取证**：`zh-TW` / `ja-JP` / `ko-KR` 三条在 2026-11-30 核对时均已有三个字段且格式合法，**无需回填**。
- 失败用例覆盖：缺失 / 空白 `source`、未知 `reviewLevel`、斜杠日期、非法日历日期。

## 2. M4.2 message-catalog 内容断言稳定复现

**复现条件**：Nuxt 测试环境（`pnpm test` / `vitest` 主配置）下，`@nuxtjs/i18n` 的 Vite 插件会把 `i18n/locales/**/*.json` 的 `import.meta.glob` 值编译成 **Intlify 消息 AST**：

```text
$ pnpm exec vitest run tests/i18n/message-catalog.spec.ts
zh-CN/app.json 顶层键不变，但扁平叶子从 53 变成 1113（多出 app.name.type / app.name.loc.start.line …）
$ pnpm test:i18n   # node 环境
zh-CN/app.json 为原始字符串（53 个叶子）
```

因此内容断言若直接消费 glob 值，会在 Nuxt 环境下退化成结构比较，出现「测试通过但没验文案」的假绿（历史 backlog 已记录，本阶段定位到条件）。

**处置**：内容类断言统一改为 `readFileSync` 读取原始 JSON；glob 只保留「模块文件是否被装配」的存在性检查。另加守卫：

- 合并后的语言包必须非空；
- 所有叶子必须是字符串（`findNonStringLeaves` 为空），AST 化会立即失败；
- 每个启用语言的模块文件都必须出现在 glob 结果中。

`pnpm test:i18n`（node 环境）与 `pnpm exec vitest run tests/i18n/message-catalog.spec.ts`（Nuxt 环境）均通过。

## 3. M4.3 TODO-to-Issue 误报治理

- **原因**：`tests/i18n/locale-parity-disabled.spec.ts` 的说明性注释描述了「占位值带 `TODO:` 前缀」，action 把注释正文当成待办，生成 issue #750。
- **修复**：`.github/workflows/todo.yml` 配置 `IGNORE`（逗号分隔正则）：
  - `i18n/locales/`：占位语言的 90 个文件，值统一以 `TODO:` 前缀开头；
  - `tests/i18n/locale-parity-disabled.spec.ts` / `tests/i18n/placeholder-locales.spec.ts`：注释在描述标记本身；
  - `scripts/i18n/scaffold-placeholder-locales[.]mjs`：生成器注释同样描述占位前缀。
  - **补充（2026-11-30，issue #752）**：本工作流文件 `.github/workflows/todo.yml` 的说明性注释同样在描述该标记，已将其（`[.]github/workflows/todo[.]yml`）加入 `IGNORE`；守卫测试同步补正例与该文件、反例（`test.yml` 仍被扫描）。
- **保留能力**：`composables/` / `server/` / `components/` 等源码路径不在忽略范围，真实 `TODO` 仍会开单。`tests/unit/scripts/todo-workflow.spec.ts` 用与 action 同口径的正则断言「文档性来源被忽略、真实源码不被忽略」，作为本地可重复的试运行替代。
- **issue**：#750 已用 `gh issue close` 关闭并注明依据（2026-11-30）；#751 为同源递归误报（守卫测试注释）已关闭；#752 同为同源递归误报（工作流文件注释），已随 `d75f07e` 推送生效——该次 `Run TODO to Issue`（run 46352472183）success 且未再针对该文件开单，确认无误后于 2026-11-30 关闭并回填依据。
- **生效时机**：工作流改动随阶段 21 合并到 `master` 后生效。

## 4. M4.4 阶段 20 复审残留

| 残项 | 处理 | 证据 |
| :--- | :--- | :--- |
| 收口 / 归档的写法类别数与门禁实际不一致 | 阶段 20 记录补注「初版六类 → RG-B1 返工后八类 → 阶段 21 M2 九类」 | `todo-archive-phases-20.md`、`roadmap-phases-20.md`、`2026-11-29-phase20-closure.md` |
| Branch 覆盖率 66.28% 与实测 66.31% 的舍入差 | 归档 / 里程碑 / 收口统一改为 66.31%（并同步 1660 用例与其余三项） | 同上 |
| quick-login phone 成功路径无解析器断言 | 新增 `loginWithPhone` 成功用例，断言 `navigateAfterLoginWithDelay` 收到函数解析器 | `tests/unit/composables/use-quick-login-flow.spec.ts` |
| `edit-email-dialog` 的恒等 `useLocalePath` mock | mock 改为返回 `/en-US` 前缀，并断言提交体 `callbackURL === '/en-US/profile'` | `tests/unit/components/profile/edit-email-dialog.spec.ts` |

## 5. 验证

| 检查 | 结果 |
| :--- | :--- |
| `pnpm test:i18n` | 46 passed |
| `pnpm exec vitest run tests/i18n/message-catalog.spec.ts`（Nuxt 环境） | 8 passed |
| `pnpm vitest run tests/unit/i18n/translation-provenance.spec.ts` | 通过（新增 3 类失败用例） |
| `pnpm vitest run tests/unit/scripts/todo-workflow.spec.ts` | 3 passed |
| `pnpm vitest run tests/unit/composables/use-quick-login-flow.spec.ts` | 通过（新增 phone 成功路径） |
| `pnpm vitest run tests/unit/components/profile/edit-email-dialog.spec.ts` | 通过（前缀断言） |
