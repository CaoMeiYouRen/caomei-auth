# UI 设计规范（默认契约）

> 本文件是 `ui-validator` 的规范层，给的是**可被项目覆盖的默认阈值**，不是某个项目的设计系统正文。
> 事实源优先级：项目 `docs/standards/ui.md` / `docs/design/ui.md` / `.ai/overrides/skills/ui-validator.md` > 本文件默认值。
> 判据写法：每条都能回答“什么条件、怎么判、判错怎么办”。`MUST` = 不满足即 blocker 或 warning（看影响）；`SHOULD` = 默认要求，可登记例外；`MAY` = 可选增强。

## 0. 使用方式

1. 先读项目 token、组件库、断点、语言与主题配置，再逐域回答。
2. 只审本轮 diff 影响面；不要求每次全量跑完整矩阵。
3. 每条结论附证据：截图、`getComputedStyle` 取值、对比度计算、a11y 快照或 diff 扫描。
4. 项目已有更严格规范时，以项目为准；本文件只补缺口，不建立第二套设计系统。

## 1. 排版（T）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| T1 | 正文可读字号 | 正文 `font-size` ≥ 16px；辅助信息 ≥ 12px；正文 < 14px 视为不可读 | < 14px → blocker；14–15.9px → warning |
| T2 | 正文行高 | 中文长文 1.6–1.8；西文正文 1.5–1.75；正文行高 < 1.4 视为过密 | < 1.4 → blocker；1.4–1.59（正文）→ warning |
| T3 | 标题行高 | 标题 1.15–1.35；多行大标题可到 1.4 | < 1.1 → warning；> 1.5 → warning |
| T4 | 行长 | 桌面阅读容器：西文 60–75 个字符；中文 35–45 字；用 `max-width: 65ch` 或等价约束；移动端以不溢出、不局促为准 | 桌面阅读容器 > 80ch 或 < 45ch → warning；正文横跨整屏 → blocker |
| T5 | 段间距 | 段落间距 0.75–1.25em；列表项间距 0.25–0.5em | < 0.5em → warning；正文段落粘成一块 → blocker |
| T6 | 标题与正文间距 | 标题 `margin-top` ≥ `margin-bottom`；标题与下文至少保留 0.5em 呼吸 | 标题紧贴下文、上间距小于下间距 → warning |
| T7 | 字号档位 | 字号只取项目 token 的 8–10 档；新增字面量需说明理由 | 同一屏 > 10 种字号或出现非档位字号 → warning |
| T8 | 层级区分 | 标题/正文/辅助至少用两轴区分（字号 + 字重，或字号 + 颜色）；同屏不得有两个语义不同但视觉权重相同的标题 | 只靠颜色区分、层级不可辨 → warning |
| T9 | 对齐 | 正文左对齐；不两端对齐；数字列用 `font-variant-numeric: tabular-nums`；长文本不居中 | 长文本居中、数字列不对齐 → warning |
| T10 | 截断 | 正文、表单标签、主操作文案不得截断；元信息/表格单元格可单行省略；多行截断必须有 `title` 或可访问名 | 主内容截断 → blocker；省略无提示 → warning |
| T11 | 换行 | 标题 `text-wrap: balance`，正文 `text-wrap: pretty`；长 token / URL / 代码用 `overflow-wrap: anywhere`；flex 文本子项加 `min-width: 0` | 出现溢出、断词错乱、孤字 → warning；横向溢出 → blocker |
| T12 | 标点与字体 | 使用 `…` 而不是 `...`；中文用中文引号；单位与数字间用不换行空格；字体栈覆盖 CJK + Latin | 标点混用、字体缺字 → suggest / warning |

## 2. 间距与布局（S）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| S1 | 间距刻度 | 采用 4/8 刻度（4、8、12、16、24、32、48、64）；非刻度值仅用于光学微调 | 大量 5/7/13px 等任意值 → warning |
| S2 | 亲疏关系 | 组内间距 < 组间间距；区块间距 ≥ 条目间距的 2 倍 | 组内组间同距、卡片与卡片粘在一起 → warning |
| S3 | 区块呼吸 | 卡片内边距 12–24px；区块上下留白 ≥ 16px；页面内容与视口边缘 ≥ 16px | 内容贴边、卡片拥挤 → warning |
| S4 | 表格密度 | 单元格纵向 8–12px、横向 12–16px；表头与数据行有明确分隔 | 行高压到不可读 → warning |
| S5 | 对齐网格 | 标签与控件、按钮组、卡片头/体/脚使用同一网格；表单标签与输入框基线对齐 | 明显错位 → warning；错位导致误读 → blocker |
| S6 | 边框层级 | 优先用间距/背景分组，边框最后；同一视口嵌套带边框容器 ≤ 2 层；边框只用于输入框、表格分隔与确有语义的边界 | 三层以上嵌套边框 → warning；边框替代分组 → warning |
| S7 | 圆角与阴影 | 同一层级使用同一圆角/阴影档位；不用阴影作为唯一分组手段 | 同层圆角/阴影混用 → suggest |
| S8 | 滚动条 | 只在需要时出现（`overflow: auto`）；避免嵌套滚动；滚动条样式与主题一致；弹窗/抽屉打开时锁定 body 滚动并设置 `overscroll-behavior: contain` | 不必要的常驻滚动条、嵌套滚动、弹窗背后可滚 → warning / blocker |
| S9 | 页面外壳 | 主内容有 `max-width` 与居中策略；sticky 头/底不遮挡内容与焦点；不出现页面级横向滚动 | 页面横向滚动 → blocker；sticky 遮挡 → warning |

## 3. 响应式（R）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| R1 | 断点 | 默认 640 / 768 / 1024px；移动优先；项目断点以项目 token 为准 | 断点与项目不一致 → warning |
| R2 | 视口矩阵 | 至少覆盖 320 / 390 / 768 / 1024 / 1440；标准审查加 360；深度审查加 1920 | 缺移动端或桌面端 → 覆盖不足，不得 `Pass` |
| R3 | 横向溢出 | 页面与组件根不得出现非预期横向溢出；表格、代码块、宽图在自身容器内滚动 | 页面级横向滚动 → blocker；容器溢出无滚动 → blocker |
| R4 | 长内容 | 表格、代码块、长 URL、长单词在窄屏可滚动或换行；不得裁切关键内容 | 关键内容被裁切 → blocker |
| R5 | 浮层适配 | Dialog / Drawer / Popover 不超出视口；小屏可全屏或底部抽屉；内容超高时内部滚动 | 浮层超出视口、按钮不可达 → blocker |
| R6 | 触控目标 | 主要触控目标 ≥ 44×44px；任何可点目标 ≥ 24×24px（WCAG 2.5.8）；相邻目标留间距 | < 24×24 → blocker；24–43px 的主要操作 → warning |
| R7 | 移动端单位 | 全屏高度用 `dvh` / `svh`，不用 `100vh`；刘海屏使用 `env(safe-area-inset-*)` | `100vh` 导致底部被裁 → warning / blocker |
| R8 | 缩放与字号 | 浏览器 200% 缩放、系统字号放大后内容不丢失、不重叠、不裁切 | 缩放后不可用 → blocker |
| R9 | 交互等价 | 不依赖 hover 作为唯一提示；触屏有 tap/click 与键盘替代；拖拽/滑动提供按钮或键盘路径 | hover-only、手势-only → blocker |

## 4. 主题与暗色（D）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| D1 | 语义 token | 颜色、字号、间距、圆角、阴影优先用项目 token；不在业务样式里散落十六进制/`rgb()` 魔法值 | 大量硬编码颜色 → warning；导致暗色失效 → blocker |
| D2 | 双态覆盖 | light / dark 都必须检查；跟随系统模式至少验证一种系统偏好 | 只验浅色 → 覆盖不足，不得 `Pass` |
| D3 | 对比度 | 正文 ≥ 4.5:1；大字号（≥ 24px 或 ≥ 18.66px 粗体）≥ 3:1；有语义的图标/边框/焦点环 ≥ 3:1 | 正文 < 4.5:1 → blocker；有语义的非文本 < 3:1 → blocker |
| D4 | 原生控件 | 根元素设置 `color-scheme`；原生 select / input / scrollbar 在暗色下可读 | 暗色下原生控件白底白字 → blocker |
| D5 | 暗色抬升 | 暗色下抬升面比底色更亮，不以更黑表示层级；边框可见 | 暗色层级不可辨 → warning |
| D6 | tint 底 | soft / tint 背景按混合后的实际底色计算对比度；大面积 tint 不得用近白浅色 | 对比不足 → blocker；大面积浅色 → warning |
| D7 | 切换稳定 | 主题切换无 FOUC、无明显布局位移；图片/Logo 有明暗适配 | 首屏闪白/闪黑、Logo 消失 → warning / blocker |

## 5. 国际化（I）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| I1 | 文案来源 | 用户可见文案 100% 走 i18n；新增硬编码文案视为缺陷 | 新增硬编码可见文案 → blocker（新代码）/ warning（存量） |
| I2 | 文本膨胀 | 默认语言 + 1 个长文案语言（如 de-DE / ru-RU）；en-US 作为第二语言基线；按 30–50% 膨胀预留空间 | 长文案溢出/截断/换行错乱 → blocker |
| I3 | 固定宽度 | 按钮、标签、卡片不使用会截断文案的固定宽度；用 `min-width` + 换行或自适应 | 固定宽导致长文案截断 → blocker |
| I4 | 日期/数字 | 日期、时间、数字、货币用 `Intl.DateTimeFormat` / `Intl.NumberFormat`；不手写格式 | 硬编码格式 → warning |
| I5 | RTL | 支持 RTL 的项目用逻辑属性（`margin-inline`、`padding-inline`、`inset-inline`）；图标/方向性元素可镜像 | RTL 下布局错乱 → blocker |
| I6 | 字体栈 | 字体覆盖 CJK 与 Latin；中文行高与西文行高分别验证；避免缺字回退 | 缺字、行高错乱 → warning |
| I7 | 复数与语境 | 复数、性别、语序用 i18n 能力处理；不把句子拼成片段 | 拼接翻译、复数错误 → warning |
| I8 | 语言切换 | 切换语言后布局稳定、当前页面状态保留；语言选择器本身不被截断 | 切换后溢出/状态丢失 → warning |

## 6. 动效与交互（M）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| M1 | 时长 | 微交互 150–300ms；浮层/页面过渡 200–400ms；超过 500ms 的阻塞动画需说明 | 过慢/过急 → warning |
| M2 | 属性 | 优先动画 `transform` / `opacity`；不对 `width` / `height` / `top` / `left` 做高频动画 | 触发布局抖动 → warning |
| M3 | 过渡声明 | 禁止 `transition: all`；逐属性声明；设置合理 `transform-origin` | `transition: all` → warning |
| M4 | 减少动效 | 尊重 `prefers-reduced-motion`；关闭或降级非必要动画 | 未处理 → warning；眩晕风险动画 → blocker |
| M5 | 反馈时序 | 点击/提交 100ms 内有视觉反馈；长任务用 loading / skeleton；防重复提交 | 点击无反馈、可重复提交 → warning / blocker |
| M6 | 可中断 | 动画可被用户输入中断；不阻塞滚动、输入与返回 | 动画锁交互 → warning |
| M7 | 自动播放 | 自动播放动效 > 5s 且与内容并存时提供暂停/停止；装饰性循环在 reduced motion 下停止 | 无控制 → warning |

## 7. 组件契约（C）

详细契约见 `references/component-contracts.md`；本节只给总则：

| ID | 判据 | 默认要求 |
| :--- | :--- | :--- |
| C1 | 语义正确 | 用 `<button>` 做动作、`<a>` 做导航；不用 `<div @click>` 替代 |
| C2 | 可访问名 | 图标按钮、纯图标操作必须有 `aria-label` 或可见文本 |
| C3 | 表单语义 | 输入有 `<label>` / `aria-label`、正确 `type`、`autocomplete`、`inputmode` |
| C4 | 键盘可达 | 所有交互可用键盘完成；焦点顺序合理；焦点可见 |
| C5 | 状态完整 | 组件覆盖 default / hover / focus / active / disabled / loading / error / empty |
| C6 | 移动可用 | 浮层、选择器、表格、弹窗在窄屏可用；不依赖 hover |
| C7 | 长内容 | 选项、标签、文件名、表格单元格有截断/换行/滚动策略 |
| C8 | 危险操作 | 删除/覆盖需确认或可撤销；危险按钮用 danger 语气并保留文字 |
| C9 | 反馈 | Toast / Message 用 `aria-live`；不作为唯一反馈；可关闭 |
| C10 | 组件库一致 | 优先复用项目组件库；不平行引入第二套风格；定制走 token / 文档化钩子 |

## 8. 可访问性（A）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| A1 | 语义结构 | 使用语义 HTML；标题层级 `h1`–`h6` 不跳级；页面有 landmark；主内容有 skip link | 标题跳级、全 div → warning |
| A2 | 键盘 | Tab 顺序合理；无键盘陷阱；Esc 关闭浮层；焦点归还触发元素 | 键盘不可达/陷阱 → blocker |
| A3 | 焦点 | 交互元素有可见 `:focus-visible`；不用 `outline: none` 且无替代 | 焦点不可见 → blocker |
| A4 | 表单 | 标签与控件关联；错误信息与字段关联；提交后焦点到首个错误 | 无标签/错误不关联 → blocker |
| A5 | 动态反馈 | Toast、校验、异步状态用 `aria-live` / `role="status"` / `role="alert"` | 屏幕阅读器无感知 → warning |
| A6 | 颜色非唯一 | 状态不只靠颜色，配文字或图标 | 只靠颜色 → warning / blocker |
| A7 | 对比度 | 同 D3；文本、图标、边框、焦点环都算 | 不达标 → blocker |
| A8 | 缩放/阅读 | 200% 缩放可用；不禁止缩放；阅读顺序与视觉顺序一致 | 禁止缩放 → blocker |

## 9. 状态与内容（E）

| ID | 判据 | 默认阈值 / 判定 | 不满足 |
| :--- | :--- | :--- | :--- |
| E1 | 空态 | 空态有图标/说明/主操作；文案描述当前对象；不复用其他模块 key | 空态缺失或文案错位 → warning / blocker |
| E2 | 加载态 | 加载 > 300ms 用骨架屏或结构化占位；不裸 spinner + 文本 | 长加载无反馈 → warning |
| E3 | 错误态 | 错误说明原因与下一步；提供重试入口 | 只有“出错了” → warning；无重试 → blocker |
| E4 | 成功态 | 成功操作有明确反馈；不阻塞后续操作 | 无反馈 → warning |
| E5 | 内容长度 | 覆盖短、典型、超长、空字符串；空表不渲染分页；长内容不撑破布局 | 长内容溢出 → blocker；空表分页 → warning |

## 10. 视觉证据（V）

| ID | 判据 | 默认要求 |
| :--- | :--- | :--- |
| V1 | 矩阵 | 主题 × 视口 × 语言 × 状态；按 audit-depth 取子集，但必须覆盖改动影响面 |
| V2 | 计算样式 | 关键文本采集 `font-size` / `line-height` / `margin` / `padding` / `width` / `overflow` |
| V3 | 截图 | 整页 + 关键区域；失败点必须有局部特写；命名可追溯到页面/视口/主题/语言 |
| V4 | 运行证据 | 控制台无新增 error；a11y 快照/树可定位；交互有步骤与结果 |

## 11. 默认阈值汇总

> 本表是速查摘要，冲突时以分域表为准。

| 项 | 默认值 |
| :--- | :--- |
| 正文字号 | ≥ 16px（最低 14px） |
| 正文行高 | 中文 1.6–1.8；西文 1.5–1.75 |
| 标题行高 | 1.15–1.35 |
| 行长 | 60–75ch / 中文 35–45 字 |
| 段间距 | 0.75–1.25em |
| 间距刻度 | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px |
| 卡片内边距 | 12–24px |
| 断点 | 640 / 768 / 1024px |
| 视口 | 320 / 360 / 390 / 768 / 1024 / 1440 / 1920 |
| 触控目标 | ≥ 44×44px（最低 ≥ 24×24px） |
| 正文对比度 | ≥ 4.5:1 |
| 大字/图形对比度 | ≥ 3:1 |
| 文本膨胀 | 30–50% |
| 微交互时长 | 150–300ms |
| 浮层过渡 | 200–400ms |

## 12. 参考来源

- Vercel Web Interface Guidelines：`https://github.com/vercel-labs/web-interface-guidelines`
- WCAG 2.2：`https://www.w3.org/TR/WCAG22/`
- Material Design 3 Typography / Layout：`https://m3.material.io/`
- Apple Human Interface Guidelines：`https://developer.apple.com/design/human-interface-guidelines/`
- Refactoring UI（布局、层级、间距、深度的通用原则）
- W3C Internationalization：`https://www.w3.org/International/`
- MDN：`text-wrap` / `dvh` / `prefers-reduced-motion` / `overflow-wrap`
