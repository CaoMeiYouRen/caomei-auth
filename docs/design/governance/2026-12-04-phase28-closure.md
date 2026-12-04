# 2026-12-04 阶段 28 收口记录：认证安全与质量收尾

> **状态**：已收口并推送。
> **归档**：[todo-archive-phases-28](../../plan/archive/todo-archive-phases-28.md)、[roadmap-phases-28](../../plan/archive/roadmap-phases-28.md)；范围与决策见 [阶段 28 范围登记](./2026-12-04-phase28-registration.md)。

## 1. 交付结论

| 大条目 | 结论 | 提交 |
| :--- | :--- | :--- |
| M1 SSO 凭据响应脱敏 | 已闭环 | `c14923d`、`3160d6c`、`09c590a` |
| M2 会话安全边界 | 已闭环 | `1376151`、`44d46bf`、`4e613a6` |
| M3 DataTable 排序质量收口 | 已闭环 | `b0040d5`、`0ea48c4` |
| M4 社交登录 scope 配置契约 | 已闭环 | `e0b02bb`、`2b2331f` |
| M5 阶段收口 | 已闭环 | 收口提交 |

R1 复审修复 `beffbc0`、`c82d79d` 单列，不计入条目前缀的独占提交；进度回填 `41e6fa4`、`acdd122` 同样不计入。容量实际：10 个条目提交 + 2 个 R1 修复（合计 12 个提交）、46 个文件、+648 / −117 行，收口提交另计（计划 12–16 commits / 25–35 files / 700–1000 行；文件数超出主要来自 10 语 i18n 各 1 行的扇出，剔除 20 个 i18n 文件（10 语 × 2 文件）后为 26 个）。

## 2. 质量门

| 门禁 | 结果 |
| :--- | :--- |
| CI `9f22872` Test / Visual Regression | 通过（264 个测试文件；432 条视觉回归） |
| Publish Docker Image | 构建与安全告警门禁通过；`Deploy → Jenkins` 因 Cloudflare 403 失败（外部基础设施，见 §5） |
| Deploy VitePress / CodeQL / Run TODO to Issue | 通过 |
| `pnpm typecheck` | 通过 |
| `pnpm test` / `test:coverage` | 通过；`coverage:check` 通过（lines 79.76%，pages 70.81% / plugins 92.05%） |
| `pnpm build` / `migration:check-budget` | 通过（入口 CSS 419840 B，+5.03%，上限 +10%） |
| `pnpm i18n:check` | 通过（10 语言包同构、译文台账、兜底与硬编码基线） |
| `pnpm lint` / `lint:css` / `lint:duplicate` | 通过（ESLint 0 error，27 warning 均为既存；jscpd 3.87%） |
| 文件规模 / Playwright 镜像 / 文档锚点 / `planning:check` | 通过 |
| `pnpm test:visual`（本地） | 未执行：Playwright 镜像内 `pnpm install` 因缺 `make` 无法编译 better-sqlite3（网络无法取预编译包）；改由 CI 视觉任务承担 |

## 3. Review Gate 轮次

| 轮次 | 结论 | 主要内容 |
| :--- | :--- | :--- |
| R1 | Reject | 可见 UI 改动缺浏览器验证；脱敏遇到非法 JSON 时原样返回、编辑回写打码值覆盖密钥、409 用原始路径参数比较、日志过滤不可见、scope 文档口径、进度表未提交 |
| R2 | Pass | 失败关闭脱敏、数据库规范化 id 比较、aria-describedby、文档口径与 backlog 登记通过；同步修正 API 文档与 backlog 评分格式 |
| R3 | Reject | backlog 头部仍称阶段 28 进行中；归档块 Review Gate 压缩成区间且与进度表不一致；M5 审计预写 R3 Pass；3 处相对链接失效 |
| R4 | Reject | R3 四项 blocker 全部关闭；容量口径仍与哈希清单 / diff 统计矛盾（11/13 与实际 10+2 不符） |
| R5 | Pass | 容量改为「10 个条目提交 + 2 个 R1 修复 = 12 个提交、46 文件、+648/−117」，与 diff 统计和归档清单一致 |

## 4. 阶段外用户反馈修复（不计入本阶段容量）

同期按用户反馈完成的界面修复：手机号国码 + 号码合并为 `CaomeiInputGroup`（`671420d`）、用户详情区块标题间距（`e0bbf23`，文件规模修复 `9f22872`）、应用表单选择控件铺满宽度（`4101491`）、注册规则空值校验（`721f59c`）、API 错误取内层本地化文案（`61540d0`）、个人中心头部恢复按钮组 / 时区间距 / 第三方账号文字裁切（`cbbad80`）、安全页动作按钮宽度（`15d42f7`）、文档国际化候选登记（`6668232`）。

## 5. 未覆盖边界与移交

- **`test:visual` 本地不可执行**：容器内无法编译原生依赖，视觉门禁由 CI 承担；新增的自禁用态与截断跳转链接未进入视觉矩阵，仅以浏览器 DOM / 截图人工核验。
- **按钮文字行高裁切（全局）**：第三方账号区块已局部放宽行高，其余按钮仍为 `line-height: 1`，整体修复需重采全部按钮基线（backlog §3.4）。
- **SSO 打码值回写覆盖真实密钥**：编辑并保存会把 `***` 写入实体，属既有缺陷（backlog §3.1）。
- **日志页 userId 过滤可见性**：统计仍为全局口径、无过滤提示与清除入口（backlog §3.4）。
- **Jenkins 触发被 Cloudflare 拦截**：`Deploy Demo to Jenkins` 持续 403，需 CF 侧 WAF skip / Service Token 或改入口（backlog §3.3）；主站 Jenkins 触发仍为无 `--fail` 的裸 curl。
- **文档国际化（英文优先）**：仅登记候选（backlog §2.7），未启动。
