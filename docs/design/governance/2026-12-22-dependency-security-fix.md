# 2026-12-22 依赖安全告警修复（mysql2 / parse5）

> **状态**：已完成最小修复并补充回归测试；`mysql2` 升级消除告警，`parse5` 以 pnpm patch 回移上游修复（不引入 ESM-only override）。
> **范围**：`mysql2`（GHSA-f763-mv98-7rv9 / CVE-2026-139877）与 `parse5`（GHSA-wp8c-jm64-5g84 / CVE-2026-133245）两条 high 告警；未改动其他依赖与无关文件。
> **关联**：[2026-12-21 依赖安全告警复核](./2026-12-21-dependency-alert-review.md)、[2026-12-20 css-what 生产事故](./2026-12-20-css-what-esm-production-incident.md)、[backlog §3.1](../../plan/backlog.md#31-安全与合规)。

## 1. 告警核实与暴露面

| 告警 | GHSA / CVE | 影响范围 | 修复版本 | 当前锁定 | 本仓库结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `mysql2` SQL 注入（`NO_BACKSLASH_ESCAPES`） | GHSA-f763-mv98-7rv9 / CVE-2026-139877 | `<= 3.24.6` | `3.25.0+` | `3.24.6 → 3.27.0` | 直接生产依赖，**升级修复** |
| `parse5` 低代理对 DoS | GHSA-wp8c-jm64-5g84 / CVE-2026-133245 | `>= 7.0.0 < 8.1.1` | `>= 8.1.1` | `7.3.0` + 上游修复补丁 | CJS 链路兼容阻塞 8.x，**回移补丁修复** |

- **mysql2**：`package.json` 直接依赖，当前 `pnpm why mysql2` 覆盖 `caomei-auth` 直接引用、`better-auth` / `@better-auth/*` 可选 peer、`typeorm` 可选 peer 与 `nuxt → nitropack → db0 → mysql2`；本仓库未显式开启 `NO_BACKSLASH_ESCAPES`，但告警前提是数据库服务器配置，升级到 `3.27.0` 可同时覆盖服务端状态跟踪与 `noBackslashEscapes` 选项（3.25.0 引入）。脚本中的 `mysql2` 调用使用 `connection.execute()` 预编译参数化语句，本不受该文本协议转义缺陷影响；`typeorm` 等 ORM 路径统一受益于驱动升级。
- **parse5**：`mjml@5.4.1 → mjml-core → juice@11.1.1 → cheerio@1.0.0 → parse5@7.3.0`（生产邮件模板渲染链），另有 `mjml-core → cheerio@1.2.0` 与 `@intlify/eslint-plugin-vue-i18n`（开发 lint）依赖 `parse5@7.3.0`。邮件模板来自仓库内置模板与受控 i18n 文案；当前 `juice` / `mjml-core` 的 `cheerio.load` 走 `xmlMode`（`htmlparser2`）路径，但依赖仍被加载且存在未来调用方误用的风险，按 high 告警修复。

## 2. 修复实现

### 2.1 mysql2 升级

- `package.json`：`mysql2` 由 `^3.24.6` 升级至 `^3.27.0`；`pnpm install` 后全路径收敛为 `mysql2@3.27.0`（依赖 `sql-escaper@1.10.5`）。
- 回归测试：`tests/unit/server/mysql2-escaping.spec.ts` 使用离线 `PassThrough` stream 验证 `noBackslashEscapes: true` 时单引号双写、默认模式保持反斜杠转义、注入载荷不会逃逸字符串字面量。

### 2.2 parse5 回移修复补丁

- **为何不直接升级 8.1.1**：`parse5@8.1.1` 为纯 ESM（`type: module`，`exports` 仅有 `default` 入口），而 `cheerio@1.0.0` / `1.2.0` 的 CJS 入口直接 `require('parse5')`；`cheerio@1.2.0` 仍声明 `parse5: ^7.3.0`，`parse5-parser-stream` / `parse5-htmlparser2-tree-adapter` 亦未完成 CJS 兼容升级。强推 `parse5@8.1.1` 会重演 [2026-12-20 css-what 事故](./2026-12-20-css-what-esm-production-incident.md) 的 Vercel `ERR_REQUIRE_ESM`，因此不采用全局 ESM-only override。
- **补丁内容**：回移上游修复提交 `9b57bf87db292b54337554d2fd21b2a54f0f1a36`（PR #1921）的一行条件判断到 `parse5@7.3.0` 的 ESM 与 CJS 两份 `tokenizer/preprocessor`：仅当当前码元不是低代理（即高代理）且下一码元为低代理时才配对，避免连续低代理被解码为越界码点 `0x110000` 触发 `RangeError`。
- **落地方式**：`patches/parse5@7.3.0.patch` + `pnpm-workspace.yaml` 的 `patchedDependencies`；`package.json` 将 `parse5: "7.3.0"` 固定为 devDependency 以直接覆盖回归测试（锁文件记录补丁哈希，`--frozen-lockfile` 可校验补丁未被绕过）。
- 回归测试：`tests/unit/server/parse5-surrogate.spec.ts` 覆盖 ESM / CJS 两种入口解析连续低代理、合法代理对与孤立低代理，断言不抛出 `RangeError` 并保留 `surrogate-in-input-stream` 解析错误。

## 3. 验证记录

| 检查 | 结果 |
| :--- | :--- |
| `pnpm install --frozen-lockfile --offline` | 通过（补丁哈希与 lockfile 一致） |
| `pnpm vitest run tests/unit/server/parse5-surrogate.spec.ts tests/unit/server/mysql2-escaping.spec.ts` | 2 文件 / 7 用例通过 |
| `pnpm lint` | 通过（0 error / 23 既有 warning） |
| `pnpm typecheck` / `pnpm lint:css` | 通过 |
| `pnpm test` | 284 文件 / 2157 用例通过 |
| `pnpm build` | 通过（2m47s；Nitro 72.18 MB） |
| `GH_TOKEN=$(gh auth token) node scripts/security/check-alerts.mjs` | 首次 push 前通过（critical 0 / high 22 豁免不变 / medium 4 非阻塞：tar #406 + css-what #421–423，原 glob #412 已被 GitHub withdrawn）；push 后生成 Dependabot #425（parse5 open high）导致 Docker Security alert gate 阻塞；登记 #425 `hard-fix` 豁免（至 2027-03-31）后 `--scope=release` 复测通过（high 23 全部豁免：21 tar + parse5 #425 + Code Scanning #20） |
| `pnpm audit --registry=https://registry.npmjs.org` | `mysql2` 告警消失；26 条 = 22 high（21 tar + parse5）+ 4 moderate；`parse5` 因版本仍为 `7.3.0` 仍按 semver 报告 high（见 §4） |
| `pnpm planning:check` / `pnpm audit:check` / `pnpm docs:anchors` / `pnpm lint:md:check` / `pnpm ai:check` | 通过（含 359 个文档锚点 / 链接扫描） |

## 4. 残余风险与复核条件

- **版本号型审计噪声**：pnpm audit / Dependabot 按 semver 范围识别 `parse5@7.3.0`，不会识别源码补丁，因此 `pnpm audit` 仍会列出 parse5 high；实际漏洞代码已由上游修复补丁覆盖并有回归测试。2026-12-22 01:18:30Z 首次 push 后 GitHub 生成 Dependabot #425（`parse5` open high，relationship direct/runtime），导致 `Publish Docker Image` 的 `Security alert gate` 阻塞；已在 `.github/security-alert-exemptions.json` 登记 #425 `hard-fix` 豁免至 2027-03-31（reason 说明 8.1.1 为纯 ESM 与 cheerio CJS 链路阻塞且源码已打补丁，tracking 指向本记录）。豁免到期前或上游提供 CJS 兼容 `parse5@8.1.1+` / 7.x 修复版本后，升级并删除补丁与 #425 豁免。
- **补丁退役条件**：当 `cheerio` / `parse5-parser-stream` / `parse5-htmlparser2-tree-adapter` 等链路支持 CJS 兼容的 `parse5@8.1.1+`，或 `parse5` 发布包含该修复的 7.x 版本时，升级并移除 `patches/parse5@7.3.0.patch`、`patchedDependencies` 与 devDependency 固定；在此之前每次改动 parse5 / cheerio / mjml 版本需同步复核补丁 key 与回归测试。若补丁失效、回归测试失败或上游修复被回滚，按 blocker 重新研判并停止发布，不得静默移除补丁或回退到未修补版本。
- **mysql2**：升级至 3.27.0 后无已知未修复告警；若部署端出现 `NO_BACKSLASH_ESCAPES` 会话配置，驱动已按服务端状态选择双写引号，仍建议在连接配置中按需显式设置 `noBackslashEscapes` 作为纵深防御（本次未改变部署默认配置）。

## 5. 未覆盖边界

- 未在真实 MySQL 服务器开启 `NO_BACKSLASH_ESCAPES` 做端到端注入复现；回归测试覆盖客户端 `format` / `escape` 行为与 3.27.0 的 `noBackslashEscapes` 选项。
- 未将 `parse5` 升级到 8.x，未修改 `cheerio` / `mjml` 上游依赖；补丁仅覆盖 GHSA-wp8c-jm64-5g84 所述低代理配对缺陷。
- 首次修复已按用户指示 push（`06858a6b..75fcd082`）并监控 CI；push 后生成 #425 告警触发门禁失败，已追加 #425 `hard-fix` 豁免并通过本地 release 门禁与相关测试，待提交推送后复测 CI。未手动触发 Release/npm 发布或 `workflow_dispatch`，未合并/关闭 PR/issue。
