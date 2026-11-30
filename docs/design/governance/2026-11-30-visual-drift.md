# 视觉预算分级与漂移允许清单（阶段 22 M2）

> **状态**：2026-11-30 定稿；与 [阶段 22 范围登记](./2026-11-30-phase22-registration.md) D91–D93 对应。
> **范围**：`tests/visual/helpers/config.ts` 的统一阈值、`reader` / `admin` 两档预算口径、允许清单与到期规则。

## 1. 现状

| 项 | 现状 | 依据 |
| :--- | :--- | :--- |
| 统一阈值 | `threshold: 0.2`（逐像素颜色容差）、`maxDiffPixels: 200`（绝对像素上限）、`scale: 'css'` | `tests/visual/helpers/config.ts` |
| 用例规模 | 400 条（阶段 22 M2.1 后：既有 394 + token 契约 6；token 契约全部为计算样式断言，不落截图） | `pnpm test:visual` / `playwright test --list` |
| 已知盲区 | 「大面积、低幅度」纯色漂移（如 `#18181b → #1e1e1e`）落在 200 像素判据之外 | 阶段 22 范围登记 D91 |
| 补齐手段 | 关键 token / 组件计算样式断言（M2.1） | `tests/visual/baseline/token-contract.visual.spec.ts` |

## 2. 两档预算口径

`reader`（面向普通用户阅读的页面）与 `admin`（管理后台）承载的风险不同，但不因此放宽像素阈值；差别落在「变更需要多少归因证据」。

| 档位 | 覆盖页面 | 像素阈值 | 额外要求 |
| :--- | :--- | :--- | :--- |
| `reader` | `/login`、`/register`、`/quick-login`、`/forgot-password`、`/change-password`、`/security`、`/profile`、`/oauth/consent`、`/sso-login`、`/about`、`/privacy`、`/terms` | 保持 `0.2 / 200` | 任何基线变化都要逐张归因到「上游依赖 / 本次实现 / 已知漂移」；`reader` 不接受无归因的批量重采 |
| `admin` | `/admin/*`（users、oauth applications、sso providers、logs、heatmap、registration） | 保持 `0.2 / 200` | 允许登记「数据密度导致的已知漂移」（见 §3），但登记项必须有到期与 owner |

结论：**预算分级只约束归因与复核强度，不引入第二套像素阈值**；`threshold` / `maxDiffPixels` 不放宽。

## 3. 漂移允许清单

允许清单只登记**已归因且不可在当轮修复**的漂移；登记不等于豁免门禁——对应快照仍需在重采记录里逐张说明。

字段定义：

| 字段 | 含义 |
| :--- | :--- |
| 区域 | 页面 + 选择器或快照名 |
| 像素上限 | 该项可接受的差异上限（不得超过全局 `maxDiffPixels`） |
| 归因 | 上游依赖 / 第三方数据 / 已知渲染差异，需给可复核依据 |
| Owner | 负责复核的角色（默认 `@full-stack-master`） |
| 到期 | 复核截止阶段或日期；到期未续期即视为阻塞 |

当前在册项：**无**（阶段 22 M2.1 后，色值类漂移已由 token 断言覆盖；若后续出现无法归因的整页漂移，必须先在重采记录中定位来源，再决定是否登记）。

### 3.1 到期与复核规则

1. 每个阶段收口时复核一次在册项：已修复则删除，未修复需续期并写明阻塞原因。
2. 到期项在收口检查中按阻塞处理，不允许「静默过期」。
3. 新增登记必须与当轮重采记录（M2.2 生成）同批提交，便于追溯。
4. 登记项不得用于掩盖「阈值内但语义已变」的改动——语义变化由 token 断言拦截。

## 4. 与重采记录的关系

- 全量重采由 `pnpm test:visual:update` 触发，完成后自动生成记录（`scripts/testing/visual-recapture-report.mjs` → `artifacts/visual-recapture/`），含构建提交、分支、改动张数与按 spec 分组的文件清单。
- 记录只在**宿主机 docker 路径**生成：容器内 / CI 路径（`VISUAL_IN_CONTAINER=1`）不挂载 `.git`，由 CI 日志提供提交号。
- 过滤式（`--grep` / 位置参数）或单文件重采自动标注为「增量（不作为验收依据）」；记录同时写入实际执行命令，便于判断是否全量。
- 归因结论写回阶段记录或 PR 描述，与允许清单同批可查。

## 5. 重采记录示例（M2.2 输出）

```markdown
# 视觉基线重采记录

- 构建提交：`4f69a99`
- 分支：`master`（基线外的工作区含未提交改动，基线归属需人工复核）
- 时间：2026-11-30T11:46:05.080Z
- 重采范围：全量（验收依据）
- 改动基线：3 张 / 2 个快照分组
- 执行命令：`pnpm test:visual:update`

| 快照分组 | 张数 | 文件 |
| :--- | :-: | :--- |
| admin | 1 | `users-light.png` |
| auth | 2 | `login-light.png`<br>`login-dark.png` |
```

记录由 `scripts/testing/visual-recapture-report.mjs` 生成，`test:visual:update` 结束后自动落盘到 `artifacts/visual-recapture/`；示例中的提交号与时间取自一次真实运行，张数为演示占位（本次未产生基线改动）。

## 6. 与像素门禁的分工

| 层 | 拦截对象 | 失败时动作 |
| :--- | :--- | :--- |
| 像素基线 | 布局 / 间距 / 排版 / 大面积色块 | 逐张归因后重采或修实现 |
| token 契约（M2.1） | token 解出的语义色值与关键几何 | 先判断是「有意改设计」还是「漂移」；有意改动才更新断言与基线 |
| 允许清单（本节） | 已归因、暂不可修的漂移 | 登记 + 到期复核，不豁免像素门禁 |
