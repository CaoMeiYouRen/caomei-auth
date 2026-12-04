# 阶段 29 归档：UI 设计审计修复

> 归档日期：2026-12-05；阶段正文自 [todo.md](../todo.md) 迁入，索引见 [todo-archive.md](../todo-archive.md)，里程碑见 [roadmap-phases-29](./roadmap-phases-29.md)，收口记录见 [2026-12-05-phase29-closure](../../design/governance/2026-12-05-phase29-closure.md)。

- **阶段**：阶段 29「UI 设计审计修复」/ 2026-12-05 经用户明确授权立项 → 2026-12-05 收口
- **大条目**：M1 主题与排版 token（已闭环）/ M2 表单语义与交互（已闭环）/ M3 长文案与响应式（已闭环）/ M4 标题、字号与动效（已闭环）/ M5 阶段收口（已闭环）
- **提交清单**：M1 `2a54076`、`b1e70a6`、`7c9a9d5`、`5084402`；M2 `b5710f3`、`fb77b8b`、`fb4f705`；M3 `1c957c2`、`73abb80`；M4 `1c957c2`、`c3e0adb`；Review Gate 修复 `c3e0adb`、`6b7a8ad`、`fb4f705`；审计 / 规划 / 技能 `10709e2`、`4dc1cfb`、`5acc947`、`44f05da`；单测 `44ad0b8`；视觉基线 `24dc3ac`、`73abb80`、`6b7a8ad`；M5 收口提交。
- **质量门**：typecheck / test（267 文件 / 1976 用例）/ test:coverage + coverage:check / lint / lint:css / lint:duplicate / i18n:check / quality:file-size / docs:anchors / planning:check / ai:check 通过；容器内视觉 434 条主矩阵全量通过；新增 2 条 token 断言定向通过（合计 436）。
- **Review Gate**：R1 Reject（RG-B01 暗色对比度回归 + RG-W01–W10）→ R2 Pass；R2 的 RG-W03R / RG-B01R / RG-W09R 在 `fb4f705` 与收口提交中收口。
- **未覆盖边界**：RTL、de-DE / ru-RU（draft 未启用）、200% 缩放、真实读屏器、Firefox / WebKit、真机触控；demo 模式暗色无视觉基线，外链按 WCAG 公式与渐变位置核验。
- **不做 / 后续**：7 条 audit suggest 留在 [backlog §3.4](../../plan/backlog.md#34-ui-与主题)。

---

## 阶段 29：UI 设计审计修复

_目标：把主题选择、对比度、正文节奏、表单语义、长文案与可达性收敛到可复用 token / 组件契约，关闭 2026-12-04 审计全部 blocker 与 warning。_

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量（计划→实际） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 主题与排版 token | 4/4 | 已闭环 | 2a54076、b1e70a6、7c9a9d5、5084402 | R1 Reject → R2 Pass | 6 → 4 |
| M2 表单语义与交互 | 4/4 | 已闭环 | b5710f3、fb77b8b、fb4f705 | R1 Reject → R2 Pass | 5 → 3 |
| M3 长文案与响应式 | 4/4 | 已闭环 | 1c957c2、73abb80 | R1 Reject → R2 Pass | 4 → 2 |
| M4 标题、字号与动效 | 3/3 | 已闭环 | 1c957c2、c3e0adb | R1 Reject → R2 Pass | 4 → 2 |
| M5 阶段收口 | 1/1 | 已闭环 | 收口提交 | R2 Pass | 1 → 1 |

### M1 主题与排版 token

#### M1.1 主题模式与原生控件

- 目标：修复 B01 显式主题混搭与 B06 `color-scheme`。
- 验收标准：显式 light + 系统 dark、显式 dark + 系统 light 均无混搭；根元素 `color-scheme` 正确。
- 交付物：`styles/_mixins.scss`、`styles/_theme.scss`，四种主题组合断言。
- 依赖：无。

#### M1.2 对比度 token

- 目标：修复 B02 `$secondary-light`、B03 `$primary` 文字面、B04 管理侧栏选中项、B07 `--text-muted`。
- 验收标准：正文 / 链接 / 主按钮 / 选中项 / 暗色弱化文字对比度 ≥ 4.5:1；不整体更换品牌色。
- 交付物：`styles/_theme.scss`、`layouts/admin.vue`、`pages/admin/registration.vue`、`components/profile/timezone-settings.vue`。
- 依赖：M1.1。

#### M1.3 正文节奏

- 目标：修复 B08 关于页正文、W16 body 行高、W02 副标题行高、W03 协议提示字号。
- 验收标准：正文行高 1.6–1.7，副标题 ≥1.4，协议提示 14px；长文阅读不粘连。
- 交付物：`styles/_global.scss`、`styles/_common.scss`、`styles/_dark-mode.scss`、`pages/about.vue`、`pages/login.vue`、`pages/register.vue`。
- 依赖：M1.2。

#### M1.4 主题细节

- 目标：修复 W09 社交品牌文字、W10 授权同意 tint、W17 反馈按钮硬编码色、W18 SSO 暗色标题。
- 验收标准：品牌色只用于图标 / 装饰；暗色 tint 与暗色标题可读；反馈按钮走语义 token。
- 交付物：`pages/login.vue`、`pages/oauth/consent.vue`、`pages/sso-login.vue`、`components/feedback-button.vue`。
- 依赖：M1.2。

### M2 表单语义与交互

#### M2.1 必填语义

- 目标：修复 W12，必填字段补 `required` / `aria-required` 与视觉标记。
- 验收标准：登录 / 注册 / 找回 / 改密必填输入 DOM 含 `required` 或 `aria-required="true"`。
- 交付物：`components/base/input-v2.vue`、`password-v2.vue`、`phone-input-v2.vue` 与相关页面。
- 依赖：M1.2。

#### M2.2 输入属性

- 目标：修复 W13，补 `autocomplete` / `type` / `inputmode`。
- 验收标准：登录用户名 `username`、密码 `current-password`；注册 / 重置 / 改密新密码 `new-password`；邮箱 `type="email"` + `inputmode="email"`。
- 交付物：认证页与 `components/base/*` 封装。
- 依赖：M2.1。

#### M2.3 校验反馈

- 目标：修复 W01 提交后聚焦首个错误、W14 空值提示与隐藏 Tab 校验。
- 验收标准：空表单提交后焦点落到首个可见 `[aria-invalid=true]`；空昵称提示「请输入昵称」。
- 交付物：校验 flow / composable 与 `pages/register.vue`。
- 依赖：M2.1。

#### M2.4 触控与标签

- 目标：修复 B09 密码显隐 16×16、W15 点击标签不聚焦。
- 验收标准：密码显隐命中区 ≥24×24；点击表单标签可聚焦对应输入。
- 交付物：`styles/_form.scss`、`components/base/input-v2.vue`、`password-v2.vue`。
- 依赖：M2.1。

### M3 长文案与响应式

#### M3.1 安全页动作按钮

- 目标：修复 B05，en-US 安全页三个动作按钮不截断。
- 验收标准：en-US 390 / 1440 下按钮文案完整；zh-CN 版式不退化。
- 交付物：`components/security/recovery-code-panel.vue`、`two-factor-panel.vue`、`session-table.vue`。
- 依赖：无。

#### M3.2 SSO 长文案

- 目标：修复 W11，en-US 组织登录按钮不截断。
- 验收标准：en-US 390 下 `Sign in with organization` 完整。
- 交付物：`pages/sso-login.vue`。
- 依赖：M3.1。

#### M3.3 视口高度

- 目标：修复 W06，`100vh` 改 `100dvh`（保留回退）。
- 验收标准：移动端地址栏伸缩后底部内容不被裁切；无新增横向溢出。
- 交付物：`styles/_common.scss`、`layouts/default.vue`、`layouts/admin.vue`、认证页。
- 依赖：无。

#### M3.4 页脚触控

- 目标：修复 W07，页脚文字 / 图标链接命中区 ≥24px。
- 验收标准：页脚链接可点区域 ≥24×24 或满足间距例外。
- 交付物：`components/app-footer.vue`。
- 依赖：无。

### M4 标题、字号与动效

#### M4.1 标题层级

- 目标：修复 W08，消除 h1→h3 跳级与安全页无 h1。
- 验收标准：sso / oauth-clients / security 标题层级连续，页面有唯一 h1。
- 交付物：`pages/sso-login.vue`、`pages/oauth/clients.vue`、`pages/security.vue`。
- 依赖：无。

#### M4.2 字号档位

- 目标：修复 W04，建立 12 / 14 / 16 / 18 / 20 / 24 / 32 / 40 / 48 档位并替换非档位值。
- 验收标准：项目样式中的字号只取档位；允许的光学微调有注释。
- 交付物：`styles/_theme.scss` 字号变量与页面 / 组件样式。
- 依赖：M1–M3。

#### M4.3 过渡与 reduced motion

- 目标：修复 W05，`transition: all` 改逐属性，并尊重 `prefers-reduced-motion`。
- 验收标准：项目样式无 `transition: all`；reduced motion 下无非必要过渡。
- 交付物：认证页、`layouts/admin.vue`、`components/*`。
- 依赖：M4.1。

### M5 阶段收口

#### M5.1 全量门禁与归档

- 目标：完成阶段 29 收口。
- 验收标准：lint / typecheck / test / lint:css / lint:duplicate / i18n:check / quality:file-size / docs:anchors / planning:check / test:visual 全绿；审计复查 Pass；归档、索引、roadmap 与 backlog 清理完成。
- 交付物：归档分片、索引、收口记录、roadmap 与 backlog 更新。
- 依赖：M1–M4。
