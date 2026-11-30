# 2026-11-30 阶段 22 范围登记：依赖升级与可视化质量治理

> **状态**：2026-11-30 经用户在候选页选择方案 A「依赖升级与可视化质量治理」立项；范围与条目已登记，实施待确认后开始。
> **阶段编号**：**22**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 12 小条目（[规划规范](../../standards/planning.md) §4）。

## 1. 目标

- **依赖收口**：把 `better-auth` / `@better-auth/oauth-provider` / `@better-auth/sso` 三包从 1.7.20 同批升到 1.7.29，回归匿名登录、OTP、2FA、OAuth 与 SSO 链路。
- **视觉可感知**：为关键 token / 组件补计算样式断言，让「阈值内的纯色漂移」不再静默通过；把全量重采的来源（构建 SHA / 提交号 / 受影响页）固化为门禁记录。
- **覆盖率可信**：补 Admin 页面交互深度测试，修正 `pages` 覆盖率分母只统计 5 个导入文件的口径。
- **矩阵补位**：补齐 `/security`、`/change-password` 的 768 / 1024 双主题基线，覆盖无环境依赖的 Toast / 表单错误态。

## 2. 决策记录（2026-11-30）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D89 | 升级范围 | `better-auth` / `@better-auth/oauth-provider` / `@better-auth/sso` 三包同批 1.7.20 → **1.7.29**，不升 1.8 beta | 三包上游均已 1.7.29；无 `BREAKING CHANGE`；1.7.21–1.7.29 含多项认证链路修复 |
| D90 | 回归口径 | 定向覆盖匿名登录 origin、邮箱 / 手机 OTP 重发、2FA 过期挑战、会话撤销 cookie、OAuth 回环、SSO OIDC / SAML；再跑全量门禁 | 1.7.27 的匿名登录 origin 校验、POST 无 body 415 与 1.7.28/1.7.29 的 OTP / 2FA 修复直接命中本项目 |
| D91 | 视觉漂移断言 | 为关键 token / 组件补计算样式断言（至少 `--admin-surface`、`.language-switcher__trigger`、认证页按钮根节点）；保留现有 `threshold: 0.2` 与 `maxDiffPixels: 200` | backlog §3.2 记录的 `#18181b → #1e1e1e` 漂移无法被像素门禁捕获；阶段 21 已全量重采，基线处于稳定态 |
| D92 | 重采门禁 | `test:visual:update` 全量重采后输出构建 SHA / 提交号 / 受影响页清单；增量重采默认不作为验收依据 | 阶段 21 实践：47 个失败测试最终重写 140 张基线，混合代风险高 |
| D93 | 视觉预算分级 | 评估 `reader` / `admin` 两档预算与「区域 + 像素 + 归因 + owner」允许清单；不放宽统一阈值 | backlog §3.2「视觉预算分级与允许清单」；避免迁移期双重标准 |
| D94 | Admin 覆盖口径 | 优先补 `/admin/users`、`/admin/oauth/applications` 的交互深度（表格选择、筛选、对话框），达标后再评估是否纳入 `coverage.include`；不为了数字把全局覆盖率拉低 | 当前 `pages` 覆盖率 77.42% 只统计 5 个被测试导入的文件；阶段 18 已建立模块下限 |
| D95 | 矩阵补位 | 补 `/security`、`/change-password` 的 768×1024 与 1024×768 双主题；2FA / captcha / Toast 中依赖测试账号与 provider 的部分继续留在 backlog | 当前 1024 只覆盖 login / register / security / admin-users 浅色；security 无 1024 暗色 |
| D96 | 本阶段不做 | 不升 1.8 beta、不做 Admin 数据表卡片化、不做 10 语翻译、不改 `allowInsecureRedirectUri`、不放宽视觉阈值、不改 `AGENTS.md`（仍待授权） | 保持阶段聚焦；这些项在 backlog 保留分数与触发条件 |

## 3. 现状取证（2026-11-30）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| better-auth 版本 | 项目三包均锁 `~1.7.20`；上游均已 1.7.29（2026-11-28 发布） | `package.json`、npm registry、GitHub releases |
| better-auth 破坏性变更 | 1.7.21–1.7.29 无 `BREAKING CHANGE`；但 1.7.27 新增匿名登录 origin 校验、Nuxt POST 无 body 415 修复 | 上游 release notes |
| 关键修复命中面 | 2FA 过期挑战先拒绝再发码（1.7.26）、OTP 重发不被旧码覆盖（1.7.28 / 1.7.29）、会话撤销 cookie 过期（1.7.22）、SSO OIDC 恢复 OAuth 授权（1.7.27）、SAML SLO 续期（1.7.21） | 上游 release notes |
| 视觉门禁现状 | `threshold: 0.2` / `maxDiffPixels: 200`；阶段 21 全量重采 140 张，仍无 token 级断言 | `tests/visual/helpers/config.ts`、阶段 21 升级记录 |
| Admin 覆盖率 | 全局 79.42 / 66.33 / 72.86 / 79.63；`pages` 77.42% 只统计 5 个被测试导入的文件 | `pnpm coverage:check`（2026-11-30） |
| 视觉矩阵缺口 | `tablet-landscape-1024` 只覆盖 4 页浅色；`/change-password` 无 768 / 1024；security 无 1024 暗色 | `tests/visual/baseline/`、`tests/visual/helpers/auth-matrix.ts` |
| 当前 CI | master 全绿（Test / Visual Regression / Docker / Pages / TODO） | `gh run list`（2026-11-30） |
| 安全告警 | Dependabot / Code Scanning 无 open 告警 | GitHub API（2026-11-30） |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | better-auth 1.7.29 三包升级与认证链路回归 | 3 | 版本核对、依赖升级、匿名 / OTP / 2FA / OAuth / SSO 定向回归 |
| M2 | 视觉漂移可感知体系 | 3 | 关键 token 断言、重采来源记录、视觉预算分级 |
| M3 | Admin 页面深度覆盖与覆盖率分母 | 3 | users / applications 交互补测、`coverage.include` 口径、报告 |
| M4 | 核心页视觉矩阵补位 | 2 | security / change-password 768 / 1024 双主题、Toast / 错误态 |
| M5 | 阶段收口 | 1 | 归档、索引、roadmap 与 backlog 清理 |

## 5. 容量基线

- **commits 12–16 / files 35–55 / 行 600–900**（视觉基线二进制不计入行数）。
- 单小条目 ≤10 文件 / 800 行；M4.1 的基线按「页面 × 断点 × 主题」分次采集，但归属同一小条目。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。

- M1 先做依赖与认证回归，避免后续视觉 / 覆盖率工作叠在未稳定的运行时上。
- M2 在阶段 21 全量重采后的稳定基线上补断言，再让 M3 / M4 复用新的重采记录。
- M3 与 M4 可并行取证，但提交顺序保持 M3 → M4，避免视觉基线先于覆盖率口径变更。
- M5 依赖 M1–M4 全部闭环。

## 7. 不做什么

- 不升级到 `better-auth` 1.8 beta，不跨 major。
- 不做 Admin 数据表移动端卡片化（留 backlog §3.4）。
- 不做 10 语真实翻译与母语审校、不启用未启用语言。
- 不改 `allowInsecureRedirectUri` 默认值，不在本阶段启用 OAuth http 回环。
- 不放宽视觉阈值，不把未归因的基线漂移当作更新理由。
- 不修改 `AGENTS.md`（仍待用户单独授权）。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| better-auth 跨 minor 改变匿名登录 / OTP / 2FA 行为 | 升级前逐条读 changelog；先跑定向单测与匿名 / OTP / 2FA 浏览器回归，再跑全量 |
| Nuxt 下 `POST` 无 body 415 修复改变既有 workaround | 检索现有 `Content-Type` / 空 body 兼容代码，升级后确认可删除或保留 |
| 计算样式断言过脆，样式重构即红 | 只锁关键 token 与语义值，不断言整段 CSS；断言失败必须有归因步骤 |
| Admin 深度测试把全局覆盖率拉低 | 先补交互、再看 `coverage.include`；必要时按模块下限而非全局数字设门禁 |
| 视觉矩阵扩容拉长 CI | 只补核心页与双主题；按 spec 分组，避免一次增加过多整页截图 |
