# 文档规范 (Documentation Specifications)

本文档规定了项目文档的编写、组织和维护标准，确保文档资产的可用性和专业性。

## 1. 文档组织结构

所有文档应存放在 `docs/` 目录下，并遵循以下分类：

-   `docs/plan/`: 项目规划、待办事项、路线图。
-   `docs/standards/`: 各种规范、标准文档。
-   `docs/design/`: 架构设计、数据库设计、UI 设计、接口设计。
-   `docs/api/`: API 接口参考手册。
-   `docs/usage/`: 面向用户的安装、使用说明。
-   `docs/deployment/`: 针对不同环境的部署指南。
-   `docs/development/`: 针对开发者的起步引导和深度解析。

## 2. 编写语言与格式

-   **格式**: 统一使用 Markdown (`.md`)。
-   **语言**: 优先使用**中文**。技术专有名词可保留英文原文。
-   **中英文混排**: 建议在中文与英文/数字之间增加一个半角空格（如：“使用 TypeScript 编写”）。

## 3. 维护规范

-   **同步更新**: 文档即代码。当代码逻辑发生重大变更时，相关的文档必须同步更新。
-   **禁止虚构**: 仅记录已确定的计划或已实现的逻辑。未经证实的构想应标注为“提案”或“待定”。
-   **可视化**:
    -   复杂逻辑优先使用 Mermaid 语法绘制流程图或时序图。
    -   重要界面设计应附带截图或设计稿链接。

## 4. 风格指南

-   **标题**: 使用合理的标题等级 (`#`, `##`, `###`)。
-   **列表**: 复杂步骤使用有序列表，功能特性使用无序列表。
-   **代码块**: 必须指明代码语言类型（如：```typescript）。
-   **交叉引用**: 在文档内部引用其他文件时，使用相对路径（如：`[开发规范](../standards/development.md)`）。
-   **模板插值需转义（阶段 34 M2.1）**: 文档站的 Markdown 先被当作 Vue 模板编译，因此行内代码里的双大括号插值仍会被求值，裸 HTML 标签也会被当成模板元素，导致构建期 `TypeError` 甚至静默构建失败。需要展示这类内容时改用围栏代码块（VitePress 会给代码块加 `v-pre`），或用文字描述代替；不要在行内代码里直接写模板插值或裸 HTML 标签。
-   **链接必须可解析（阶段 34 M1.4a / M1.4b）**: `pnpm docs:anchors` 对 `docs/`、`README.md`、`README.en-US.md` 的相对链接与站点绝对链接一律阻断，解析口径与站点一致——目录页必须写成 `./dir/`，不带尾斜杠的 `./dir` 算死链；围栏代码块（含列表缩进与引用块内的围栏）和行内代码里的示例链接不参与判定。新增交叉引用时按所在目录换算层级（如 `docs/plan/archive/` 引 `docs/design/` 需 `../../design/...`），改路径后先跑 `pnpm docs:anchors`。
    - **站点级 `ignoreDeadLinks` 已移除**（M1.4b），`pnpm docs:build` 与 `pnpm docs:anchors` 双重阻断。站点只认「能生成页面的 md」，因此仓库内非页面目标的写法有约定：需要保留仓库入口的说明性引用（`LICENSE`、`.ai/**` 覆盖层等）写 GitHub 外链（`https://github.com/CaoMeiYouRen/caomei-auth/blob/master/…`）；出现在命令 / 本地地址语境的本仓路径（迁移脚本 `*.sql`、`http://localhost:3000`）与需要避免线上版本过期的路径（`AGENTS.md` 里的 Copilot 指令）写行内代码，不加链接。
    - **`docs:build` 的覆盖边界**：它只校验「页面型目标」（无扩展名、`.md`、`.sql` 等），`.json`、`.ts`、`.png` 这类已知资源扩展名不在校验范围内——引用这些文件时按上面的约定处理，不要指望构建报错（站点可服务范围的机检见 backlog §3.2）。
-   **锚点口径（阶段 18 D67）**: 站点与 GitHub 使用同一套标题 slug 规则（数字开头不补 `_`、逐个空白转连字符不折叠、标点剥离），因此 `#7-进度表` 这类 GitHub 形式锚点在文档站点同样可用。新增或改名标题后运行 `pnpm docs:anchors`（CI 已阻断），它会扫描 `docs/`、`AGENTS.md`、`README.md`、`CLAUDE.md` 的锚点引用并与目标标题比对；失效时逐条打印文件、行号与期望 slug。

## 5. 页面类型与长度预算

站点内容按用途分为三类；前门三页另有硬预算，其余页面不设行数硬线。

| 类型 | 判定 | 编辑口径 | 例子 |
| :--- | :--- | :--- | :--- |
| 任务页 | 目标是让读者按一条最短路径完成一件事 | 只保留主链，完整细节链到参考页 | `usage/getting-started.md` |
| 参考页 | 目标是查参数、流程、示例或排障 | 正文可长，新增或改造时页首必须给 ≤10 行最短路径块 | `deployment/*`、`login-config/*`、`api/*`、`usage/app-integration.md`、`usage/faq.md` |
| 决策记录 | 记录某一时点的取舍、证据与结论 | 按各自载体规范维护（规划归档见 [规划规范](./planning.md) §8）；不作为前门内容 | `design/governance/*`、`plan/archive/*` |

判定冲突时以「页面主任务」为准：一页只做一条最短路径且无需查表的归任务页，否则归参考页。

前门三页的硬预算只适用于这三页，预算项由 `pnpm docs:front-door` 机检（先 warning-only）：

-   `README.md` 与 `README.en-US.md`：≤200 行；快速开始在前 80 行内；H2 章节不含技术栈 / 详细功能列表 / 开发命令（特性亮点 ≤12 条）。
-   `docs/index.md`：≤80 行；含部署 / 应用接入 / 登录配置 / 选型参考四个任务入口（按链接目标判定）；不列 plan / standards / design / archive 目录或直链。
-   `docs/usage/getting-started.md`：≤160 行；第一个代码块 ≤25 行。标题与首段须明确是应用接入（人工与 Review Gate，不机检）。

## 6. 前门结构与内容去向

-   root（简体中文）顶部导航固定 5 项 + GitHub：使用文档 / 部署指南 / 登录配置 / 开发 / 项目；「项目」下拉是维护者文档的唯一入口（待办事项 / 路线图 / 规范标准 / 设计治理 / 历史归档 / 贡献指南 / 安全政策）。en-US 导航为 Home / Deployment / Usage / Login configuration / API / GitHub，侧栏 6 组（Documentation / Usage / Deployment / Login configuration / Social login / API），只列已翻译页；新增英文页时同步登记侧栏、页面映射与台账。
-   内容去向按读者与用途决定：安装与接入步骤进 `usage` / `deployment` / `login-config`；接口契约进 `api`；开发与调试进 `development`；决策、规范与历史进 `plan` / `standards` / `design`。
-   长内容优先放进参考页并在页首给最短路径，不把整页教程塞进首页或 README；重复内容先合并到单一事实源，再从前门链接。
-   前门改动后跑 `pnpm docs:build` 与 `pnpm docs:anchors`；预算项由 `pnpm docs:front-door` 机检。切换到 `--strict` 需 P0 / P1 收口后连续两轮 CI 绿且无新增白名单项（阶段 37 D202），本阶段保持 warning-only。
