# 2026-12-04 UI 设计质量审计

> **状态**：审计完成，结论 `Reject`；本记录只登记问题与修复方向，不构成阶段启动或修复授权。
> **范围**：生产构建（`.output`）+ `tests/visual` 确定性夹具库，Chromium；15 个页面 × light/dark × 390/768/1440，另做 320 窄屏溢出、en-US 长文案、显式主题与系统主题交叉、登录/安全页键盘与弹窗交互。
> **判据**：全局 `ui-validator` 默认阈值 + 项目 [UI/UX 设计规范](../ui-ux.md)、[开发规范](../../standards/development.md)。项目覆盖层见 [`.ai/overrides/skills/ui-validator.md`](https://github.com/CaoMeiYouRen/caomei-auth/blob/master/.ai/overrides/skills/ui-validator.md)；审计周期与发版门禁见 [AGENTS.md §7.6](../../../AGENTS.md#76-审计策略)。
> **关联**：[backlog §3.4](../../plan/backlog.md#34-ui-与主题)、[移动端认证审计](./2026-11-25-mobile-auth-audit.md)。

## 1. 结论

- 结论：`Reject`
- audit-depth：`deep`（跨页面、主题、排版、i18n 与表单语义）
- 覆盖矩阵：light/dark × 390/768/1440 × zh-CN；320 窄屏；en-US 长文案；交互态（Tab、密码显隐、弹窗焦点与 Esc）
- 未覆盖边界：RTL（未启用）、de-DE/ru-RU（draft，未启用）、200% 缩放、真实读屏器、Firefox/WebKit、真机触控、所有弹窗与错误态逐格截图

页面级可用性问题共 **9 条 blocker**、**18 条 warning**、**7 条 suggest**；其中 5 条 blocker 来自同一组主题 token 或主题选择器，修复应作为一次主题层收口处理，而不是逐页打补丁。

已通过的关键项：

- 320 / 390 / 768 / 1440 四档视口未发现页面级横向溢出；长表格与验证码行均在容器内收敛。
- 2FA 弹窗 `role="dialog"` / `aria-modal` / `aria-labelledby` 完整，焦点进入、Esc 关闭、关闭后焦点归还、body 滚动锁定均成立。
- 登录键盘 Tab 顺序合理，按钮/链接焦点环可见；图标按钮有可访问名；图片未发现缺失 `alt`；表单控件未发现完全无标签。
- `/sso-login` 暗色已由 `sso-login-dark-theme` 接入，暗色背景与卡片可读（另见 §9 文档漂移）。

## 2. Blockers

| ID | 域 | 位置 | 期望 | 实际 | 证据 | 修复方向 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| UI-B01 | D2/D7 | `styles/_mixins.scss:6-16` | 用户显式选浅色时，系统深色不得覆盖组件样式 | `@media (prefers-color-scheme: dark)` 未排除 `html.light`；显式浅色 + 系统深色时出现深色卡片、浅色输入框、深色管理侧栏的混搭 | `artifacts/ui-review/2026-12-04/screens/login-light-desktop-1440-light-under-dark-os.png`；计算样式 `.auth-card` `#1e1e1e`、`.caomei-field` `#fff`、`.admin-layout` `#121212` | 按 `_theme.scss` 既有模式补 `:root:not(.light)` 守卫，使组件级暗色与 token 使用同一优先级 |
| UI-B02 | D3 | `styles/_theme.scss:20` | 正文/辅助文字对比度 ≥ 4.5:1 | `$secondary-light` `#718096` 在 `#fff` 为 **4.02**、在 `#f8fafc` 为 **3.84**；字幕、页脚、表格邮箱、描述文字大面积使用 | `login`、`security`、`admin-users`、`admin-logs`、`privacy`、`consent` 的计算样式采样 | 加深 token（`#64748b` ≈ 4.76/4.55，`#5f6f86` ≈ 5.12/4.89），或在正文场景改用更深语义 token |
| UI-B03 | D3 | `styles/_theme.scss:3` | 主按钮文字与正文链接 ≥ 4.5:1 | `$primary` `#e63946` 上白字 **4.17**；作为白底链接 **4.17**、在 `#f8fafc` 上 **3.98** | 登录/注册/管理台主按钮、`toggle-link`、`agreement-link`、`external-link` | 品牌色保留用于图形/大字号；正文与按钮文字改用 `$primary-dark` `#a52834`（5.02），或由设计确认整体加深 primary |
| UI-B04 | D3 | `layouts/admin.vue:440-452` | 管理侧栏选中项文字 ≥ 4.5:1 | `#e63946` 在 `#ffccd3` 上 **2.94**；hover 在 `#ffe5e9` 上约 **3.2** | `admin-users` / `admin-logs` light 计算样式 | 文字与 3px 指示条分离：文字用 `$primary-dark`，指示条保留 `$primary` |
| UI-B05 | I2/I3/T10 | `components/security/recovery-code-panel.vue:236-246`、`two-factor-panel.vue:274-281`、`session-table.vue:239-246`、`styles/_form.scss:109-116` | 长文案语言按钮完整可读、可换行 | en-US `/security` 三个动作按钮被截断：`Enable two-factor authentication` 需 263px、实际 160px；`Generate recovery codes` 需 202px、实际 158px；`Revoke other sessions` 需 178px、实际 158px，均无 `title` | `artifacts/ui-review/2026-12-04/screens/en-security-desktop-1440.png`；`en-security-mobile-390.png` | `.security-actions .btn` 不要同时继承 `.btn { width:100% }` 与 `max-width:180px`；改为 `width:auto`、允许 `flex-wrap`，或给按钮启用 `wrap` 并保持 `height:auto` |
| UI-B06 | D4 | `styles/_theme.scss` / `styles/_global.scss` | 根元素声明 `color-scheme`，暗色下原生控件可读 | `getComputedStyle(html).colorScheme` 在 light 与 dark 都是 `normal` | 登录页与安全页计算样式；dark 下原生滚动条仍按浅色渲染 | 增加 `:root { color-scheme: light }`、`html.dark { color-scheme: dark }` 与 `:root:not(.light)` 媒体分支 |
| UI-B07 | D1/D3 | `pages/admin/registration.vue:226,264`、`components/profile/timezone-settings.vue:95` | 暗色下弱化文字仍 ≥ 4.5:1 | `--text-muted` 未定义，`#6b7280` 兜底在 `#121212` 上仅 **3.88** | `/admin/registration` dark、`/profile` 展开详情 dark 计算样式 | 在主题层定义 `--text-muted`，或改用已存在的 `--admin-muted` / `--text-secondary` |
| UI-B08 | T2/D3 | `pages/about.vue:162-165` | 正文行高 1.6–1.8，正文对比度 ≥ 4.5:1 | `.auth-section p` 未声明行高，继承 body 的 **18.4px/16px = 1.15**；颜色 `#718096` 在 `#f8fafc` 上 **3.84** | `/about` light/dark 计算样式 | 正文段落显式 `line-height: 1.7` 并使用加深后的正文 token |
| UI-B09 | R6/A | `node_modules/caomei-ui` `caomei-password__toggle` | 可点目标 ≥ 24×24 | 密码显隐按钮 **16×16**，未使用组件库 `.caomei-hit-target` 扩展命中区 | 登录/注册/找回 390 与 1440 均为 16×16 | 项目侧覆盖 `min-width/min-height: 24px`（建议 44px），并推动上游补 `caomei-hit-target` |

## 3. Warnings

| ID | 域 | 位置 | 期望 | 实际 | 修复方向 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| UI-W01 | A4 | 登录/注册/找回表单 | 提交后聚焦首个错误字段 | 空表单提交后焦点仍在提交按钮；错误通过 `role="alert"` 与 `aria-describedby` 关联，但无错误摘要 | 校验失败后 `focus()` 首个 `[aria-invalid=true]`，并在表单顶部补摘要或 live region |
| UI-W02 | T2 | `styles/_common.scss` / 各认证页 `.auth-subtitle` | 副标题多行时行高 ≥ 1.4 | 继承 1.15（16px/18.4px、18.4px/21.16px），390 换行后偏挤 | 副标题显式 `line-height: 1.5` |
| UI-W03 | T1 | `pages/login.vue:523`、`pages/register.vue:382` 等 | 辅助文字 ≥ 12px，正文 ≥ 14px | 协议提示 13.6px；管理台辅助文字 12–12.8px | 13.6px 提到 14px；12px 保留给标签/徽章，正文描述提到 14px |
| UI-W04 | T7 | 全局 | 字号取 8–10 档 token | 出现 0.85/0.9/0.95/0.98/1.1/1.15/1.18/1.2/1.25/1.3rem 等非档位值 | 收敛为 12/14/16/18/20/24/32 档，保留光学微调说明 |
| UI-W05 | M3/M4 | `about.vue:123`、`terms.vue:139`、`privacy.vue:243`、`sso-login.vue:322`、`layouts/admin.vue:352,359,381,433`、`oauth/clients.vue:312`、`demo-mode-banner.vue:125`、`theme-toggle.vue:72`、`feedback-button.vue:68` | 逐属性声明过渡，尊重 reduced motion | 10 处 `transition: all`；仅 GitHub 角标与趋势图处理了 `prefers-reduced-motion` | 改为 `transition: color/background/transform/box-shadow`，并在 `prefers-reduced-motion: reduce` 下关闭非必要动画 |
| UI-W06 | R7 | `styles/_common.scss:4,28,46`、`layouts/admin.vue:284`、各认证页 | 移动端全屏高度用 `dvh` / `svh` | 多处 `100vh`；移动浏览器地址栏伸缩时可出现底部裁切 | 高度场景改 `100dvh`，保留 `100vh` 作回退 |
| UI-W07 | R6 | `components/app-footer.vue:186-230` | 可点目标 ≥ 24×24，或满足间距例外 | 底部文字链接高 17–18px；图标链接宽 22px；未使用 `.caomei-hit-target` | 给页脚链接补 `min-height: 24px` / 命中区扩展，或增大间距满足例外 |
| UI-W08 | A1 | `pages/sso-login.vue`、`pages/oauth/clients.vue`、`pages/security.vue` | 标题层级不跳级，页面有唯一 h1 | SSO 与「已授权应用」为 h1→h3；安全页从 h2 开始、无 h1 | 补 h2 或把分组标题降为 h2；安全页把页面标题改为 h1 |
| UI-W09 | D3/A7 | `styles/_theme.scss` 社交品牌色、登录页社交按钮 | 品牌色仅用于图标，文字对比度 ≥ 4.5 | Google 文本 **3.56**、微信文本 **2.38**（白底） | 图标保留品牌色，按钮文字改中性前景色 |
| UI-W10 | D6/D2 | `pages/oauth/consent.vue:325-379` | 暗色下 tint 底按暗色层重算 | 信任徽章 `#f0fdf4`、法律信息 `#eff6ff` 在暗色下仍是亮色块 | 增加暗色 tint token（如 `primary-950` 混合）或改用 `--admin-surface-muted` |
| UI-W11 | I2 | `pages/sso-login.vue` 组织登录按钮 | 长文案完整 | en-US 390 下 `Sign in with organization` 内容 198px / 可用 192px，出现省略 | 允许按钮内换行或减小内边距 |
| UI-W12 | A4/C3 | `components/base/input-v2.vue:12-24`、`password-v2.vue:10-22` 及各认证页 | 必填字段有可见标记与 `required` / `aria-required` | 所有输入 DOM 为 `required=false`、`aria-required=null`；登录页连视觉必填标记也没有；注册页传了 `required` 但 FormItem 只画标记 | 消费方逐字段绑定 `required` / `aria-required`，并补 `required` 视觉标记；或修 FormItem 后统一切换 |
| UI-W13 | C3/A4 | `pages/login.vue:58-160`、`pages/register.vue:42-160`、`pages/forgot-password.vue:102-128`、`pages/change-password.vue:29-70` | 登录用 `username` / `current-password`，注册与重置用 `new-password`，邮箱/电话用正确 `type` / `inputmode` | 登录用户名与邮箱无 `autocomplete`；注册、找回、改密的新密码沿用组件默认 `current-password`；登录/注册邮箱为 `type="text"` | 登录补 `autocomplete="username"`；注册/重置/改密新密码传 `autocomplete="new-password"`；邮箱字段传 `type="email"` / `inputmode="email"` |
| UI-W14 | C3 | `pages/register.vue` 空表单校验 | 空值提示应说明「请输入」 | 空昵称提示「昵称包含非法字符」；隐藏的手机号 Tab 字段也参与校验并渲染错误 | 空值走必填提示，非空才走字符校验；隐藏 Tab 延迟校验 |
| UI-W15 | A4 | 所有 FormItem | 点击标签聚焦输入框 | 输入使用 `aria-labelledby`，无原生 `<label for>`；点击标签不聚焦 | 需要时改用 `<label :for>` 或 FloatLabel；上游增强后可统一 |
| UI-W16 | T1/T2 | 全站 | 正文基线行高 1.6–1.8 | body 计算行高 1.15，未显式设置行高的段落都会过密 | 在 `_global.scss` 给 `body` 设 1.6，或逐正文容器声明 |
| UI-W17 | D1 | `components/feedback-button.vue:56-93,118-132` | 颜色走语义 token | 硬编码 `#e63946/#d12f3a/#6b7280/#f3f4f6`，且无暗色变体 | 改用 `$primary` / `$secondary-light` / `$background` 与暗色映射 |
| UI-W18 | D3 | `pages/sso-login.vue` 暗色分组标题 | 20px 半粗标题对比度 ≥ 4.5:1（未达 18.66px 粗体档） | `#e63946` 在 `#1e1e1e` 上 **4.0** | 暗色下标题改用 `$primary-light` 或 `$primary-dark` 中对比度更高的一档 |

## 4. Suggest

| ID | 域 | 位置 | 建议 |
| :--- | :--- | :--- | :--- |
| UI-S01 | T12 | 全站 | 统一 `…`、中文引号与数字/单位不换行空格 |
| UI-S02 | S6 | 卡片与表格 | 减少嵌套边框，优先用间距/背景分组 |
| UI-S03 | C10 | 组件 | `CaomeiButton` 的 `line-height: 1` 在 12–16px 仍有裁字风险，建议上游改为 1.25 或提供内容行高钩子 |
| UI-S04 | V1 | 视觉矩阵 | 把「显式 light + 系统 dark」「显式 dark + 系统 light」加入视觉矩阵，防止 B01 回归 |
| UI-S05 | T9 | 管理台表格 | 数字列补 `font-variant-numeric: tabular-nums` 并右对齐 |
| UI-S06 | S8 | 弹窗 | 内容容器补 `overscroll-behavior: contain`，避免滚动链 |
| UI-S07 | I6 | 全站 | 未显式声明 `font-family`，依赖浏览器默认；补覆盖 CJK + Latin 的系统字体栈 |

## 5. 覆盖矩阵

| 页面/组件 | 主题 | 视口 | 语言 | 状态 | 结果 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 登录 / 注册 / 找回 / 快速登录 | light/dark | 390/768/1440/320 | zh-CN/en-US | 默认、空表单错误、Tab、密码显隐 | B02/B03/B09，W01/W02/W03/W12/W13/W14 |
| SSO 登录 | light/dark | 390/768/1440/320 | zh-CN/en-US | 默认 | B01，W08/W11 |
| 关于 / 隐私 / 条款 | light/dark | 390/768/1440/320 | zh-CN/en-US | 默认 | B08，W05/W16 |
| 个人中心 | light/dark | 390/768/1440/320 | zh-CN/en-US | 默认、显示详情 | B07（时区描述），W05 |
| 安全设置 | light/dark | 390/768/1440/320 | zh-CN/en-US | 默认、2FA 弹窗、Esc、焦点归还 | B05，W01/W12/W08 |
| OAuth 授权同意 | light/dark | 1440 | zh-CN | 默认 | W10 |
| 已授权应用 | light/dark | 390/768/1440/320 | zh-CN/en-US | 默认、空态 | W08/W16 |
| 管理用户 / 日志 / 应用 / SSO | light/dark | 390/768/1440/320 | zh-CN/en-US | 默认、筛选、选择、弹窗 | B04，W03/W08 |
| 管理注册规则 | light/dark | 1440 | zh-CN | 默认 | B07 |
| 404 | light/dark | 390 | zh-CN | 默认 | 无新问题 |

## 6. 交互与可访问性证据

- 键盘 Tab 顺序：登录方式 Tab → 用户名 → 密码 → 显示密码 → 记住我 → 登录 → 协议链接 → 社交按钮；焦点环为 `2px solid #e63946`，可见。
- 2FA 弹窗：`role="dialog"`、`aria-modal="true"`、`aria-labelledby` 存在；打开后焦点进入弹窗，Esc 关闭，焦点归还「启用双因素认证」，`body overflow` 从 `visible` 变为 `hidden`。
- 空表单提交：登录显示「请输入用户名」、注册显示 4 条字段错误 + 协议错误、找回显示「请输入邮箱」；错误元素 `role="alert"`，输入 `aria-invalid=true` 且 `aria-describedby` 指向错误；焦点未移动。
- 控制台：`/security` 在夹具会话下 `GET /api/auth/list-sessions` 返回 403，属夹具 token 与真实登录的差异，视觉测试用真实注册账号；不纳入 UI 缺陷。

## 7. 证据与复现

- 原始数据与截图：`artifacts/ui-review/2026-12-04/`（gitignored）；采集脚本临时存放于 `/tmp/opencode/ui-audit/2026-12-04/`，不纳入仓库。
- 截图：`artifacts/ui-review/2026-12-04/screens/`（206 张）
- 计算样式与逐页结果：`artifacts/ui-review/2026-12-04/data/audit-results.json`
- 环境：`NODE_ENV=test`、`VISUAL_HARNESS=1`、固定时钟 `2026-06-15T12:00:00+08:00`、Chromium、`deviceScaleFactor: 1`、`reducedMotion: reduce`

## 8. 建议处理顺序

1. **主题层一次收口**：B01 + B06（选择器与 token，先消除混搭与原生控件问题）。
2. **对比度 token 收口**：B02 + B03 + B04 + B08 + W09 + B07（先定 token，再全站复测）。
3. **表单语义与 i18n**：W12 + W13 + W14 + W01 + B05 + W11（表单与长文案）。
4. **可达性与细节**：B09 + W05–W08 + W18 + W16（触控、动效、标题、行高）。
5. 修复后重跑 light/dark × 390/768/1440 × zh-CN/en-US，并补「显式主题 + 系统主题」交叉基线。

## 9. 文档漂移

- [UI/UX 设计规范](../ui-ux.md) §3 原写「`/sso-login` 页面暗色主题尚未实现」；阶段 16 D54 已接入 `sso-login-dark-theme`，本次 dark 计算样式与截图确认暗色生效，阶段 29 已移除该漂移句。

## 10. 阶段 29 修复状态（2026-12-05）

> 用户已授权把 9 条 blocker 与 18 条 warning 作为阶段 29 必修项；阶段已于 2026-12-05 收口，Review Gate **R1 Reject → R2 Pass**。

| 审计项 | 状态 | 提交 |
| :--- | :--- | :--- |
| B01 / B06（主题混搭 / color-scheme） | 已修复 | `2a54076` |
| B02 / B03 / B04 / B07（对比度 token） | 已修复 | `b1e70a6`、`c3e0adb` |
| B08 / W02 / W03（协议提示）/ W16（正文节奏） | 已修复 | `7c9a9d5`、`c3e0adb` |
| W09 / W10 / W17 / W18（社交图标与主题细节） | 已修复 | `5084402`、`c3e0adb` |
| W12 / W13 / W01 / W14 / W15 / B09（表单语义与触控） | 已修复 | `b5710f3`、`fb77b8b`、`c3e0adb`、`fb4f705` |
| B05 / W11 / W06 / W07 / W08 / W04 / W05（长文案、响应式、标题、字号、动效） | 已修复 | `1c957c2`、`fb4f705` |
| W03（管理台卡片描述 12px → 14px） | 已修复 | `73abb80` |
| 新增聚焦工具单测 | 已补 | `44ad0b8` |
| Review Gate R1 → R2（暗色对比度 / 安全分组标题 / scope tag / 主题交叉 / 100vh 回退） | 已闭环 | `c3e0adb`、`6b7a8ad`、`fb4f705` |
| 视觉基线 | 434 主矩阵通过 + 2 条 token 断言定向通过 | `24dc3ac`、`73abb80`、`6b7a8ad` |
| 7 条 suggest | 已登记 backlog §3.4 | `4dc1cfb` |

收口结论与提交清单见 [阶段 29 收口记录](./2026-12-05-phase29-closure.md)。未覆盖边界保持不变：RTL、de-DE/ru-RU（draft 未启用）、200% 缩放、真实读屏器、Firefox/WebKit、真机触控。
