# 阶段 24 里程碑：依赖收敛、Nuxt 4.7 迁移与覆盖补位

> 归档日期：2026-12-02；阶段正文见 [todo-archive-phases-24](./todo-archive-phases-24.md)，收口记录见 [2026-12-02-phase24-closure](../../design/governance/2026-12-02-phase24-closure.md)。

## 里程碑概览

| 大条目 | 交付 | 提交 |
| :--- | :--- | :--- |
| M1 覆盖率口径与基线对齐 | 覆盖率分母排除 JSON（Vitest 统计侧 + 门禁脚本双保险，`EXCLUDED_SUFFIXES`），135 个语言包的 155 条 100% 覆盖语句退出分母；基线按新口径重算并留 ±1 余量；复算方法写入测试规范 | `b18f19a`、`a29c44c` |
| M2 Nuxt 4.7.0 迁移收尾 | nuxt 4.7.1 落地；`@unhead/vue` 覆盖提到 `^3.5.4` 修复 `prepareHeadInput` 构建失败；9 个 spec 的 `$fetch` mock 目标改为 `#build/fetch`，3 个 spec 的 `NuxtLink` 断言改按 DOM（字符串 `localePath` 走 stub、对象形式已是真实 `<a>`）；`--frozen-lockfile` / typecheck / build / 全量 test 通过 | `f307d3f`、`ae1178d`、`99150cc` |
| M3 Vite 8.4.0 合并与回归 | vite devDependency 与 override 同步 `^8.4.0`；JSON 已退出分母后复测无损；覆盖率 / 构建 / 415 条视觉全绿 | `eea5251` |
| M4 Playwright 1.65.1 与视觉基线重采 | 包 / `playwright-core` / 镜像三件 1.65.1；容器内 update 后仅 7 张自基线字节变化（最大通道差 ≤ 7、0 像素超阈值），写回后全量 verify 415/415；预算维持 `maxDiffPixels 200` | `9dc3225`、`c9d4960` |
| M5 测试与视觉覆盖补位 | Admin OAuth 三对话框 15 个组件用例（新建 / 编辑、校验不发请求、POST/PUT 载荷、成功回传与失败、复制分支、关闭）；`/channel-change/[id]` 三条整页基线（桌面 / 390 / 暗色）与 SSO 创建对话框滚动区三条元素基线；夹具会话按 token 签名，不新增 session / 登录事件行 | `7944962`、`2e0af09` |
| M6 治理收尾与阶段收口 | Mergify 必备 check 名机检（只认 PR workflow 的 job 显示名、非 PR workflow 报错、24 条用例）接入 `Test`；`AGENTS.md` §7.3 改为引用 Git 规范；归档、索引、roadmap、backlog 同步 | `ce73ae3`、`c95c33f`、`07e1c73`、`f87ebc0`、收口提交 |

## 关键决策与结论

| 项 | 结论 | 依据 |
| :--- | :--- | :--- |
| 覆盖率口径 | JSON 不进入分母；百分比随分母变化，`covered` 只增不减并留 ±1 余量 | D106、[M1 记录](../../design/governance/2026-12-01-phase24-m1-coverage-json.md) |
| Nuxt 4.7 迁移 | 不删用例、不放宽断言；断言改读 DOM，mock 目标对齐虚拟模块 | D107、[根因记录](../../design/governance/2026-12-01-phase23-m3-nuxt47-rootcause.md) |
| 依赖合并顺序 | nuxt 先、vite 后；两者等价改动已直接落到 `master`，PR 需关闭 | D108、执行记录 §3–§4 |
| Playwright 升级 | 三件同批、容器内重采 + verify，预算不放松 | D109、执行记录 §7 |
| 覆盖补位范围 | 只做三条可稳定构造的缺口，不造假夹具 | D110、执行记录 §5 |
| `AGENTS.md` 对齐 | §7.3 只留纪律摘要，格式 / 粒度与破坏性提交指向 Git 规范 | D111、`07e1c73` |

## 遗留与后续

- CI 复核：`Test` / `Visual Regression` 需推送后确认；PR #754 / #771 / #775 由所有者关闭。
- 候选池：安全凭据与会话收敛（阶段 25 未授权）、Admin 数据表移动端卡片化、i18n 10 语内容扩展、2FA / captcha 视觉等。
