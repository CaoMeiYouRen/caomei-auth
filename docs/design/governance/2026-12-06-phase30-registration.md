# 2026-12-06 阶段 30 范围登记：组件库 1.6.0 升级与 UI 精致度收口

> **状态**：2026-12-06 经用户明确选择立项：阶段 30 改为 `caomei-ui` 1.6.0 升级，并与阶段 29 的 UI suggest 一并收口；Jenkins / Cloudflare 暂不纳入本阶段。
> **阶段编号**：**30**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：4 大条目 / 14 小条目。
> **范围来源**：[backlog §3.2 / §3.4](../../plan/backlog.md)、[阶段 29 收口记录](./2026-12-05-phase29-closure.md)、[caomei-ui 1.6.0 评估](../../plan/backlog.md#32-质量与测试)。

## 1. 目标

- 将 `caomei-ui` 从 1.5.0 精确升级到 1.6.0，完成消费方可见变化核对与 workaround 回收。
- 完成 `CaomeiChart` 的浏览器运行期内核注入契约，避免趋势图在打包场景显示「内核不可用」。
- 收口阶段 29 的 7 条 UI suggest：S01 标点、S02 嵌套边框、S03 按钮行高、S04 视觉矩阵、S05 等宽数字、S06 滚动链、S07 字体栈。
- 以两次视觉基线重采 + 逐项归因完成升级与 UI 收敛，不让未归因的整页回归进入基线。

## 2. 决策记录（2026-12-06）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D153 | 组件库版本 | `caomei-ui` 精确升级到 `1.6.0`；`minimumReleaseAgeExclude` 从 `caomei-ui@1.5.0` 改为 `caomei-ui@1.6.0` | 与 1.5.0 升级先例一致；1.6.0 于 2026-12-05 18:30 进入 npm，pnpm 默认 24h 最小发布年龄需绕过或等到 2026-12-06 18:30 后 |
| D154 | Chart 内核 | `CaomeiChart` 传入 `kernel={VChart}`，并引入 `vue-echarts/style.css`；保留 `ensureTrendChartRuntime()` 的按需注册 | 1.6.0 把内核改为运行期说明符；不注入会显示「内核不可用」占位，CI `admin-trend-chart` 可捕获 |
| D155 | Button 行高 | 采用 1.6.0 的单行行高 1.25；删除 `components/profile/social-accounts.vue` 的局部 `line-height: 1.25` workaround；关闭阶段 29 S03 | 上游已修复按钮文字裁切；删除项目侧重复覆盖，重采按钮基线 |
| D156 | UI suggest 范围 | 本阶段收口 S01–S07 全部 7 条；S01 / S02 按受影响页面抽样处理，不做全站无边界扫荡 | 7 条均为 2026-12-04 审计遗留；S03 随 1.6.0 关闭，其余逐条验收 |
| D157 | 视觉基线 | 两次重采：M1/M2 升级完成后一次，M3 suggest 完成后一次；每次按页面组归因，不接受未知整页回归 | 1.6.0 的 Button / 边框 / DatePicker / DataTable 变化与 S01/S02/S07 的排版变化需要分开归因 |
| D158 | SSO 密钥留空语义 | 记录为“编辑时留空 = 保留现有密钥；显式清除需独立动作”；本阶段不实施 | 用户 2026-12-06 决策；留给后续认证安全阶段，避免 UI 阶段混入认证写路径 |
| D159 | Jenkins / Cloudflare | 本阶段暂不处理主站 Jenkins 裸 curl 与 demo CF WAF / Service Token | 用户 2026-12-06 选择；保留在 backlog §3.3 |
| D160 | 安全审计状态 | 本阶段不关闭 `lastSecurityAuditStatus=open`；认证面全量 `deep` 安全审计仍需单独安排，`nextAudit=2026-12-09` | 用户选择先做组件库；审计义务不因阶段 30 消失 |

## 3. 现状取证（2026-12-06）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 工作区 | `master` 干净，`06d5623` 已推送 | `git status`、`git log` |
| CI | `06d5623` 的 TODO / Test / Docker / Docs / CodeQL 全部 success；demo Jenkins 已受理 Docker Hub 镜像并健康检查通过 | GitHub Actions run 47541663765 / 47541663845 / 47541663855 / 47541663805 / 47541662767 |
| 组件库 | `package.json` 仍为 `caomei-ui: 1.5.0`；`pnpm-workspace.yaml` exclude 为 `caomei-ui@1.5.0` | `package.json`、`pnpm-workspace.yaml` |
| 图表 | `components/admin/logs/trend-chart.vue` 使用 `CaomeiChart`；`trend-chart-runtime.ts` 只做 ECharts 模块注册 | 源码 |
| 按钮 workaround | `components/profile/social-accounts.vue` 有 `:deep(.caomei-button__content) { line-height: 1.25 }` | 源码 |
| 视觉基线 | 阶段 29 收口为 434 条主矩阵 + 2 条 token 断言；当前以 CI 容器为准 | [阶段 29 收口](./2026-12-05-phase29-closure.md) |
| 审计 | `lastSecurityAuditStatus=open`，`nextAudit=2026-12-09` | `AGENTS.md` §7.6、`pnpm audit:check` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 依赖升级与消费方适配 | 3 | 版本 / 锁文件 / 最小发布年龄、消费方变化、兼容性与包体 |
| M2 | Chart 内核契约 | 3 | kernel 注入、运行期注册、契约测试与视觉 |
| M3 | UI suggest 收口 | 6 | S01 / S02 / S04 / S05 / S06 / S07（S03 随 1.6.0） |
| M4 | 视觉基线重采与收口 | 2 | 两次重采归因、全量门禁与归档 |

## 5. 容量基线

- **commits 14–18 / files 45–65 / 行 900–1400**（不含生成物与视觉 PNG）。
- 单个小条目 ≤10 文件 / 800 行；S01 / S02 按页面组拆分，避免跨全站大 diff。
- 视觉基线重采单独成提交，不计入小条目容量。

## 6. 执行顺序

M1 → M2 → M3 → M4。

- M1.1 先处理版本与最小发布年龄，避免安装阶段反复失败。
- M1.2 先核对 Button / 边框 / DatePicker / DataTable 等消费方可见变化，再进入 M2 / M3。
- M2 在 M1 完成后实施，Chart kernel 先通过契约与视觉用例，再进入 UI suggest。
- M3.3（视觉矩阵）先于 M3.1 / M3.2 / M3.6 的最终截图复核。
- M4.1 在 M1/M2 后与 M3 后各重采一次；M4.2 在全量门禁与 CI 通过后收口。

## 7. 不做什么

- 不迁移 1.6.0 新增的 11 个组件；不引入 Combobox / Stepper / clearable 密码框。
- 不做 SSO 凭据回写修复；不处理 Jenkins / Cloudflare；不做 Admin 数据表卡片化与日志 userId 过滤。
- 不做文档国际化、10 语翻译、依赖 major 迁移。
- 不调整视觉阈值；不把未归因的像素变化写成基线。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 1.6.0 未满 pnpm 24h 最小发布年龄 | 先确认 registry 时间；必要时按 1.5.0 先例更新 `minimumReleaseAgeExclude`，并记录原因 |
| Chart kernel 未注入导致趋势图占位 | M2 先加契约测试与 `admin-trend-chart` 视觉用例；SSR 下不挂载未就绪图表 |
| Button 行高 1.25 引起全站基线漂移 | 删除局部 workaround 后单独重采按钮相关页面；逐组归因 |
| 8 处必需面边框对比度提升 | 只接受边框 / 对比度预期差异；按 Admin / 认证 / 安全页分组核对 |
| S01 / S02 范围过大 | 只处理审计列出的页面与样式，抽样验收；不做全站标点 / 边框扫荡 |
| 字体栈改变跨平台行高 | S07 先定字体栈与回退，再在 390 / 768 / 1440 与 en-US 长文案复核 |
| 视觉重采把噪声写成基线 | 按 `test:visual:update` 报告分组归因；不接受非本阶段原因的变化 |

## 9. 里程碑与验收

- M1：`caomei-ui` 精确为 1.6.0；锁文件只含预期变更；消费方可见变化有逐条结论；build / 包体预算通过。
- M2：`CaomeiChart` 传入 `kernel={VChart}` 且引入 `vue-echarts/style.css`；趋势图不显示「内核不可用」；契约测试与视觉用例通过。
- M3：S01 / S02 / S04 / S05 / S06 / S07 全部关闭或写明延期原因；S03 随 1.6.0 关闭；视觉矩阵包含显式主题交叉。
- M4：两次视觉重采完成且逐组归因；`pnpm lint` / `lint:css` / `typecheck` / `test` / `test:visual` / `build` / `migration:check-budget` / `i18n:check` / `docs:anchors` / `planning:check` / `ai:check` 全绿；归档与 backlog 清理完成。
- 阶段外：`lastSecurityAuditStatus=open` 仍保留；认证面全量安全审计需在 2026-12-09 前后单独安排，不在本阶段声明关闭。
