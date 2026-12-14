# 阶段 37 里程碑：文档前门与任务分层

> 归档日期：2026-12-14。阶段正文见 [todo-archive-phases-37](./todo-archive-phases-37.md)，收口记录见 [2026-12-14-phase37-closure](../../design/governance/2026-12-14-phase37-closure.md)，范围登记见 [2026-12-14-phase37-registration](../../design/governance/2026-12-14-phase37-registration.md)。

- **M1 前门**：README 中英 345 / 346 → 158 / 160 行；`docs/index.md` 46 → 20 行，改为部署 / 应用接入 / 登录配置 / 选型参考四入口；getting-started 282 → 147 行，完整 HTML 示例迁入 `app-integration` 并补 S256 PKCE；技术栈与命令迁入 `docs/development/`。
- **M2 导航与项目入口**：root nav 收敛为使用 / 部署 / 登录配置 / 开发 / 项目 + GitHub；「项目」下拉 7 项（待办事项 / 路线图 / 规范标准 / 设计治理 / 历史归档 / 贡献指南 / 安全政策）；en-US nav 不动；1440 / 390 视口实测无溢出。
- **M3 长页最短路径**：`api/admin`、`login-config/sms-login`、`deployment/docker`、`deployment/database`、`usage/faq`、`usage/app-integration` 六页页首加 ≤10 行任务入口块；FAQ 的 Node 版本与 `engines` 对齐（并同步部署概览 / Node.js 部署 / debug-build 的中英文）。
- **M4 合同与门禁**：`docs/standards/documentation.md` 新增页面类型、长度预算、前门结构与内容去向；新增 `docs:front-door`（warning-only）门禁与 15 个单测，接入 CI Test。
- **M5 收口**：全量本地门禁通过（2089 用例 / build / docs 三件套 / file-size / i18n / 等）；文件规模门禁补 `.husky` / `.session` / `artifacts` 忽略；归档、索引、roadmap、backlog 与 `.session` 同步；CI 在 `dc5048d3` 全绿（Docker manifest 因阿里云 registry 两次超时后第 3 次重跑通过）。

## 关键取舍

- 本阶段只做文档与文档站前门，不改产品运行时、i18n 语言包、数据库与部署配置（D199）。
- `README.en-US.md` 与根 README 同批裁剪；英文文档正文不重译，台账标待同步（D200）。
- 「项目」用纯下拉、不新建 `docs/project/index.md`；行为准则与更新日志不占一级导航（D201）。
- `docs:front-door` 先 warning-only；切 `--strict` 需顶层导航计数、解析复用（reference-style / 未闭合围栏）与复合禁用标题 / 列表标记 / GitHub 直链三组问题收尾（D202）。
- 阶段 38 候选组合（#784、css-what、昵称字符集、2FA 命名、站点可服务范围机检、manualSorting、SF-09）已登记未授权。
- 阶段 37 未覆盖：en-US 首页与 5 个英文页重译、ADR 模板、`llms.txt`、长页正文拆分、目录搬家、母语审校 / `seo-ready`。
