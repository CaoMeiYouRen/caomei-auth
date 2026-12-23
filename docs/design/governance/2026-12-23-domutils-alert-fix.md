# 2026-12-23 domutils HIGH 告警部分修复

> **状态**：已完成可安全处理的 4.x 链修复（`domutils@4.0.2 → 4.1.2`）；`domutils@3.2.2` / `2.8.0` 残余告警保留并记录，不做全局 override。
> **基线**：`HEAD 6d4d83de`（`master`，工作区干净，与 `origin/master` 一致）。
> **范围**：GHSA-67qx-9g9r-35qr / CVE-2026-145164（`getFeed()` 嵌套 feed media 膨胀）与 GHSA-42h4-gpjh-8xhf / CVE-2026-145165（`removeSubsets()` CPU DoS）；same-package 4 条 moderate 随同记录。

## 1. 告警核实与修复范围

| 告警 | GHSA / CVE | 级别 | 受影响范围 | 修复版本 |
| :--- | :--- | :--- | :--- | :--- |
| domutils `getFeed()` 嵌套 feed 项乘法膨胀 | GHSA-67qx-9g9r-35qr / CVE-2026-145164 | high | `>=2.8.0 <=4.0.2` | `4.1.0`（最新 `4.1.2`） |
| domutils `removeSubsets()` 深层/宽文档 CPU DoS | GHSA-42h4-gpjh-8xhf / CVE-2026-145165 | high | `>=1.3.0 <=4.0.2` | `4.1.0`（最新 `4.1.2`） |
| domutils moderate ×4 | GHSA-qx47-vpjg-465w / GHSA-f3vc-4w2g-4762 / GHSA-5pwf-qwq7-cwxj / GHSA-pvqx-4ghw-x6gp | moderate | `<=4.0.2` | `4.1.0` |

- 修复版本口径：GitHub Advisory / OSV 对 domutils 6 条公告给出的修复版本均为 `4.1.0`（`4.0.2` 之后实际发布 `4.1.0 → 4.1.1 → 4.1.2`）；`pnpm audit` 返回的 `patched_versions` 写为 `>=4.0.3`，但 npm 未发布 `4.0.3`，本轮取同时满足两者的 `4.1.2`（安全结论不变）。
- better-auth 告警（GHSA-q747-mqgr-4gh7 / CVE-2026-134322、CVE-2026-141323）经调研本仓实际解析 `better-auth@1.7.29`，高于修复版本 `1.7.16`，无告警、本轮不改动。
- 本仓 `domutils` 生产链基线：`sanitize-html@2.18.2 → htmlparser2@12.0.0 → domutils@4.0.2`（含 `@types/sanitize-html` dev 重复路径）、`mjml@5.4.1 → mjml-core → cheerio@1.0.0/1.2.0 / juice → domutils@3.2.2`、`mjml-core → htmlnano@3.3.1 → posthtml-parser → htmlparser2@7.2.0 → domutils@2.8.0`。
- 当前代码无 `parseFeed`/`getFeed`/`removeSubsets` 直接调用，无 RSS/Atom 解析入口；`removeSubsets` 仅经静态 MJML 邮件渲染与 `sanitize-html` 文本提取链间接使用，实际暴露低。

## 2. 最小修复

- `pnpm-workspace.yaml` 新增 parent-scoped override：
  `htmlparser2@12>domutils: 4.1.2`
- 该 override 仅作用于 `htmlparser2@12`（`sanitize-html` 生产路径及 `@types/sanitize-html` dev 路径），不触碰 `htmlparser2@7/9/10` 仍依赖的 `domutils@2.8.0` / `3.2.2`，也没有设置全局 `domutils` override。
- 锁文件变化：`domutils@4.0.2 → 4.1.2`，并随 `domutils@4.1.2` 依赖更新 `dom-serializer@3.1.1 → 3.2.0`（`entities` 解析到既有 `9.0.0`）；其余 domutils 3.2.2/2.8.0 链保持不变。
- 未修改运行时源码与测试；无可见 UI 变更（V 跳过：无 UI 影响）。
- 首次 push 后 CI `Publish Docker Image` 的 `Security alert gate` 被新生成的 Dependabot 告警阻塞：domutils #431（GHSA-42h4）/ #432（GHSA-67qx）两条 high（均由残余 3.2.2/2.8.0 命中）以及 `es-toolkit` #426（GHSA-mc5p-3gj7-h877 / CVE-2026-144776，1.53.0，首修 1.53.1）。
- 补充处理：在 `.github/security-alert-exemptions.json` 为 domutils #431/#432 登记 `hard-fix` 豁免（tracking 本记录，至 2027-03-31）；`es-toolkit` 为 commitlint dev 链传递依赖，新增 `es-toolkit: ^1.53.1` override 并更新锁文件 `1.53.0 → 1.54.0`（无大版本、无运行时影响），等待 GitHub 更新依赖图关闭 #426。

## 3. 验证记录

| 检查 | 结果 |
| :--- | :--- |
| `pnpm install --frozen-lockfile --offline` | 通过 |
| `pnpm audit --json`（npmjs registry） | domutils `4.0.2` findings 已消失（4.x 生产/dev 路径清零）；因 3.2.2/2.8.0 仍在，domutils 保留 2 high + 4 moderate；`es-toolkit` 1.54.0 清零后全局 metadata 为 high 24 / moderate 8（其余为既有 tar/parse5/css-what） |
| 定向邮件模板/渲染测试（4 文件 27 用例） | 通过；`sanitize-html` 运行时冒烟通过（`domutils@4.1.2`） |
| `pnpm lint` / `pnpm lint:css` / `pnpm typecheck` | 通过（lint 0 error / 23 既有 warning） |
| `pnpm test` | 284 文件 / 2157 用例通过（354s） |
| `pnpm build` | 通过（2m15s；Nitro 74.94 MB）；`.output/server/node_modules/.nitro/domutils@4.1.2`，构建产物启动 `/api/auth/ok` 返回 HTTP 200 |
| `pnpm peers check` | 仅余既有 `stylelint` / `cssnano` 两条 peer 警告 |
| `pnpm ai:check` / `pnpm audit:check` / `pnpm planning:check` / `pnpm lint:md:check` / `pnpm docs:anchors` | 通过（锚点/链接扫描 361 文件） |

## 4. 残余告警与后续

- `domutils@3.2.2`（`mjml-core → cheerio/juice → htmlparser2 9/10`）与 `domutils@2.8.0`（`mjml-core → htmlnano → posthtml-parser → htmlparser2 7`）仍命中 high GHSA-67qx / GHSA-42h4 及 4 条 moderate；两版本上游无修复，且 `domutils@4.1.2` 为 ESM-only 并依赖 `domhandler@6`/`dom-serializer@3`，`cheerio@1.2.0` 仍依赖 `domutils ^3.2.2` / `htmlparser2 ^10.1.0`，`mjml-core@5.4.1` 固定 `htmlnano@3.3.1`；全局 override 4.1.2 会导致 CJS 链路 `ERR_REQUIRE_ESM`/DOM API 不兼容，本轮不实施。
- 彻底修复需等待 `cheerio` / `htmlparser2` / `mjml` 上游升级到 `domutils >=4.1.0`，或另行确认是否通过 `pnpm patch` 回移上游 4.1.0 修复到 3.2.2/2.8.0（需 CJS/ESM 与回归测试）。
- `domutils` 残余 high 对应的 Dependabot #431/#432 已按 `hard-fix` 登记豁免至 2027-03-31；`es-toolkit` #426 经 1.54.0 升级已消除（等待 GitHub 依赖图同步关闭）。
- 当前无 feed 解析入口、无不可信 HTML 大文档输入；后续若新增 RSS/Atom/外部 HTML/XML 处理，需避免 `parseFeed/getFeed/removeSubsets` 直接处理不可信大文档并在引入前复核兼容路径。

## 5. 提交与发布判断

- 仅改动 `pnpm-workspace.yaml`、`pnpm-lock.yaml` 与治理/规划记录，应用 `private: true`，不改运行时 dist 产物、无需发布新 npm 包；使用 `chore(deps)` 提交避免触发 release，未手动触发 Release/npm。
