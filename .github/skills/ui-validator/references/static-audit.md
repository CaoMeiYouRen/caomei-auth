# UI 静态审查（代码级）

> 用途：在打开浏览器之前，从模板、样式、i18n 与组件用法中找出**高风险候选问题**。
> 边界：静态审查可以确认代码级规则违规（如 `user-scalable=no`、图标按钮无 `aria-label`），但涉及真实渲染的结论（截断、溢出、对齐、对比度实际值、动画手感）必须由 `references/visual-matrix.md` 的视觉证据确认。
> 输出：`file:line` + 规则 ID + 严重级别 + 风险 + 建议修复方向。候选问题未排除前不得给 `Pass`。

## 1. 审查面

按项目技术栈选择适用项：

| 面 | 典型文件 | 重点 |
| :--- | :--- | :--- |
| 模板 | `.vue` / `.tsx` / `.jsx` / `.html` | 语义、可访问名、硬编码文案、组件 props |
| 样式 | `.css` / `.scss` / `.sass` / `.less` / `<style>` | 字号、行高、间距、宽度、溢出、动效、主题 token |
| 组件 | `components/**` / `pages/**` / `layouts/**` | 组件选择、状态、长内容、浮层、表单 |
| i18n | `i18n/**` / `locales/**` / `messages/**` | key 完整性、硬编码、复数、长文案 |
| 配置 | `nuxt.config` / `vite.config` / `tailwind.config` / 主题配置 | viewport、字体、断点、主题、插件 |

## 2. 审查步骤

1. **锁定范围**：只审本轮 diff 触及的 UI 面；把无关的历史问题登记为 follow-up。
2. **盘点 token**：确认项目字号、间距、颜色、圆角、断点、动效 token 的事实源。
3. **跑候选扫描**：用下方 grep 配方收集候选，不直接把命中当结论。
4. **读上下文**：每条候选读 10–30 行上下文，判断是否被 token、mixin、组件默认值覆盖。
5. **组件契约核对**：按 `references/component-contracts.md` 检查手机号、选择器、弹窗、表格、表单等。
6. **i18n 核对**：检查硬编码、key 完整性、长文案语言与固定宽控件。
7. **输出候选**：标注“候选 / 已确认”，交给视觉审查升级或排除。

## 3. 候选扫描配方

以下命令是**候选收集器**，不是判定器。项目可按自身目录调整 `--glob`。

```bash
# 字号字面量（var()/token 不算；需人工排除图标、第三方覆盖）
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less,html}' 'font-size:\s*[0-9.]+(px|rem|em)'

# 行高过紧（正文 < 1.4 优先；标题 1.1–1.35 属正常）
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'line-height:\s*(0?\.\d+|1(\.0)?)\b'

# transition: all
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'transition:\s*all'

# 移除焦点环且无替代
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'outline:\s*none'

# 单行截断缺省略号
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'white-space:\s*nowrap'

# 文本容器隐藏溢出
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'overflow:\s*hidden'

# 移动端 100vh
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'height:\s*100vh'

# 禁止缩放
rg -n 'user-scalable=no|maximum-scale=1'

# 高 z-index 字面量
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'z-index:\s*[0-9]{3,}'

# 可点击的非按钮（Vue / React）
rg -n --glob '*.{vue,tsx,jsx}' '<(div|span)[^>]+(@click|onClick)'

# 纯图标按钮（候选；需人工确认是否有 aria-label / title）
rg -n --glob '*.{vue,tsx,jsx}' '<(button|Button)[^>]*>\s*<(svg|Icon|i)\b'
```

补充扫描：

```bash
# 硬编码可见文案（中文候选；排除注释、测试、常量字典）
rg -n --glob '*.{vue,tsx,jsx}' '\p{Han}'

# 日期/数字硬编码格式
rg -n --glob '*.{vue,tsx,jsx,ts}' 'toLocaleDateString|toLocaleString|new Date\('

# 缺失 min-width: 0 的 flex 文本子项（先找 flex 容器，再人工看子项）
rg -n --glob '*.{vue,tsx,jsx,css,scss,sass,less}' 'display:\s*(inline-)?flex'
```

> `rg` 使用 Rust 正则，不支持 lookahead。需要“排除 token”时先收集再人工过滤，不要写复杂断言。

## 4. 按域检查

### 4.1 排版

- [ ] 正文字号是否低于 14px；是否大量 0.85rem / 0.9rem / 0.95rem 等非档位值。
- [ ] 正文 `line-height` 是否缺失、继承异常或小于 1.4。
- [ ] 标题 `margin` 是否被重置为 0，导致标题与正文粘连。
- [ ] 段落是否只靠 `<br>` 分隔，缺少段间距。
- [ ] 长文本容器是否缺 `max-width` / `ch` 约束。
- [ ] flex/grid 文本子项是否缺 `min-width: 0`，导致无法省略。
- [ ] `white-space: nowrap` 是否没有配套 `text-overflow: ellipsis`。
- [ ] `overflow: hidden` 是否用于文本容器但没有多行截断/提示。
- [ ] 数字列是否缺 `tabular-nums`。
- [ ] 中英文混排是否缺字体栈或行高适配。

### 4.2 间距与布局

- [ ] 是否大量使用 5/7/9/13/18px 等非 4/8 刻度值。
- [ ] 卡片、面板、表单分区是否用边框代替间距分组。
- [ ] 同一视口是否出现三层以上嵌套带边框容器。
- [ ] 组内间距是否大于等于组间间距。
- [ ] 页面容器是否缺 `max-width` / gutter。
- [ ] sticky 头/底是否没有 `scroll-margin-top` / 内容偏移。
- [ ] 是否用 `overflow: scroll` 造成常驻滚动条。
- [ ] 弹窗/抽屉是否未锁定 body 滚动。

### 4.3 响应式

- [ ] 是否只写 `min-width` 而漏掉移动端基础样式。
- [ ] 是否出现固定 `width` / `min-width` 大于 320px 的控件。
- [ ] 表格、代码块、宽图是否没有横向滚动容器。
- [ ] Dialog / Drawer 是否没有 `max-width` / `max-height` / 视口内收。
- [ ] 是否用 `100vh` 而不是 `dvh` / `svh`。
- [ ] 是否缺 `env(safe-area-inset-*)`。
- [ ] 触控目标是否小于 24×24（icon 按钮、清除按钮、开关、复选）。
- [ ] 是否存在 hover-only 交互。

### 4.4 主题

- [ ] 业务样式是否散落 `#hex` / `rgb()` / `hsl()` 魔法值。
- [ ] 是否只定义浅色，暗色靠反转/滤镜。
- [ ] 是否用 `--color-text` 直接配 `--color-bg` 而不检查实际合成底。
- [ ] 暗色抬升面是否比底色更黑。
- [ ] 是否缺少 `color-scheme`。
- [ ] 原生 select / input / scrollbar 是否在暗色下不可读。
- [ ] 主题切换是否没有过渡/防 FOUC 策略。

### 4.5 国际化

- [ ] 模板是否出现硬编码中文/英文。
- [ ] 新增文案是否只加了一个 locale，其他 locale 缺 key。
- [ ] 按钮/标签是否用固定 `width`，长文案会截断。
- [ ] 是否手写日期/数字/货币格式。
- [ ] 是否用字符串拼接构造句子。
- [ ] 是否缺复数/性别/语序处理。
- [ ] RTL 项目是否用 `left/right` 而不是逻辑属性。
- [ ] 字体栈是否覆盖 CJK 与 Latin。

### 4.6 动效

- [ ] 是否出现 `transition: all`。
- [ ] 是否动画 `width` / `height` / `top` / `left`。
- [ ] 是否缺 `prefers-reduced-motion`。
- [ ] 是否缺点击/提交反馈或防重复提交。
- [ ] 是否存在不可中断的阻塞动画。
- [ ] 自动播放 > 5s 是否有暂停/停止。

### 4.7 可访问性

- [ ] 图标按钮是否缺 `aria-label`。
- [ ] 输入是否缺 `<label>` / `aria-label` / `autocomplete` / 正确 `type`。
- [ ] 是否用 `<div @click>` 代替 `<button>`。
- [ ] 标题层级是否跳级。
- [ ] 是否 `outline: none` 且无 `:focus-visible` 替代。
- [ ] 图片是否缺 `alt`（装饰图用 `alt=""`）。
- [ ] 装饰图标是否缺 `aria-hidden="true"`。
- [ ] 异步反馈是否缺 `aria-live`。
- [ ] 错误信息是否未与字段关联。
- [ ] 是否禁止缩放（`user-scalable=no` / `maximum-scale=1`）。

### 4.8 组件语义

按 `references/component-contracts.md` 逐项核对，优先：

- 手机号：`type="tel"`、`inputmode="tel"`、`autocomplete="tel"`、国家码、格式化、允许粘贴。
- 选择器：选项 > 7 是否可搜索；键盘导航；清除；长选项截断 + 提示。
- 弹窗：焦点陷阱、Esc、滚动锁、焦点归还、标题/描述。
- 表格：空态、分页、排序、数字对齐、窄屏滚动。
- 表单：label、必填、inline error、error summary、提交 loading。
- 按钮：一屏一个 primary；危险操作用 danger；icon-only 有可访问名。
- Toast：`aria-live`、可关闭、非唯一反馈。
- 滚动容器：按需滚动、无嵌套滚动、弹窗内 `overscroll-behavior: contain`。

## 5. 候选分级

| 级别 | 静态审查中的典型情况 |
| :--- | :--- |
| blocker | 代码级确定性违规且直接影响可用性：`user-scalable=no`、图标按钮无 `aria-label`、输入无标签、`<div @click>` 导航、页面级固定宽度导致 320px 溢出、`outline: none` 无替代、危险操作无确认 |
| warning | 高概率导致体验问题，但需视觉确认：正文行高 < 1.4、字号非档位、固定宽按钮、`transition: all`、缺 `prefers-reduced-motion`、表格无滚动容器、硬编码文案 |
| suggest | 一致性与精致度：非 4/8 刻度、圆角/阴影混用、缺少 `tabular-nums`、轻微间距不齐 |

> 同一条候选在不同项目可能升级/降级；以项目规范和实际影响为准。

## 6. 输出格式

```markdown
## 静态审查候选

| ID | 级别 | 域 | 位置 | 规则 | 风险 | 建议 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| S-01 | warning | T2 | `components/post-card.vue:42` | 正文行高 1.3 | 长文阅读过密 | 改为 1.6–1.8 或项目 token |
| S-02 | blocker | R3 | `pages/admin/list.vue:18` | 固定 `min-width: 1200px` | 320px 视口横向溢出 | 改为容器内滚动或响应式列 |
```

候选问题必须进入 `references/visual-matrix.md` 的矩阵确认；确认后合并进最终 findings，未确认的标注“未复现/已排除”。
