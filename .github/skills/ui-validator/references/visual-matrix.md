# UI 视觉审查（浏览器证据）

> 用途：用真实浏览器确认静态审查的候选问题，并发现只有渲染后才暴露的问题：截断、溢出、错位、重叠、对比度、焦点、暗色、长文案、动画与交互手感。
> 铁律：没有截图 / 计算样式 / a11y 快照 / 控制台证据，不得给 `Pass`。
> 边界：视觉审查只审本轮 diff 影响面；全站历史问题登记 follow-up。

## 1. 审查矩阵

按 `audit-depth` 取子集，但必须覆盖改动影响面。

| 维度 | 必测值 | 说明 |
| :--- | :--- | :--- |
| 主题 | light / dark | 跟随系统模式至少验证一种系统偏好 |
| 视口 | 320 / 360 / 390 / 768 / 1024 / 1440 / 1920 | 按 audit-depth 取子集；标准至少 390 + 768 + 1440，深度加 320 / 360 / 1024 / 1920 |
| 语言 | 默认语言 + 长文案语言 | 默认 `zh-CN` + `en-US`；长文案用 `de-DE` / `ru-RU` 之一；RTL 项目加 `ar` / `he` |
| 状态 | default / hover / focus-visible / active / disabled / loading / empty / error / success | 只测可达状态；不可达状态记录原因 |
| 内容 | 短 / 典型 / 超长 / 空 | 表格、卡片、按钮、标签、标题都要覆盖 |
| 主题预设 | 项目有多个预设时至少主预设 + 一个对比预设 | 颜色/圆角差异大的预设优先 |

### 1.1 audit-depth

| 档位 | 适用 | 最小矩阵 | 时间盒 |
| :--- | :--- | :--- | :---: |
| `quick` | 单组件、纯 token/颜色、低风险文案 | 1 页面/组件；light + dark；390 + 1440；默认语言；关键状态 | ≤ 5 分钟 |
| `standard` | 常规页面/组件、样式修复、响应式调整 | 1–3 页面；light + dark；390 + 768 + 1440；默认语言 + 1 长文案语言；核心状态 | ≤ 15 分钟 |
| `deep` | 跨布局/排版/i18n/路由、首屏、核心流程、设计系统改动 | 全矩阵；320/360/390/768/1024/1440；默认 + 长文案 + RTL（如支持）；全状态；a11y + 动效 | ≤ 30 分钟 |

- 纯颜色 token 改动可 `quick`，但必须同时看 light/dark 和 tint 底。
- 涉及排版、间距、布局、i18n、响应式的改动最低 `standard`；跨页面/跨组件重构用 `deep`。
- 时间盒是预算，不是放行理由；未覆盖的矩阵格写入“未覆盖边界”。

## 2. 环境固定

为减少噪声，截图与计算样式采集尽量固定：

- 浏览器：Chromium（与项目 E2E 一致）；需要时补 Firefox/WebKit。
- 视口：按矩阵；设备缩放 `deviceScaleFactor: 1`。
- 语言/时区：固定 `locale` 与 `timezoneId`；不要用运行日生成日期文本。
- 主题：显式设置 `colorScheme` / `data-theme` / `.dark`；不依赖系统。
- 动效：截图时 `reducedMotion: 'reduce'` 或禁用动画；动效专项另开一轮。
- 数据：使用固定种子/夹具；避免真实用户数据、随机时间、随机 ID。
- 字体：等待 `document.fonts.ready`；避免字体加载中截图。

## 3. 证据采集

每个矩阵格至少采集：

1. **整页截图**：`<page>-<theme>-<viewport>-<locale>.png`。
2. **关键区域特写**：标题、正文、卡片、表格、弹窗、表单、空态、错误态。
3. **计算样式**：对关键元素执行 `getComputedStyle`，记录 `font-size`、`line-height`、`margin`、`padding`、`width`、`max-width`、`overflow`、`color`、`background-color`。
4. **a11y 快照 / 树**：角色、可访问名、焦点顺序、表单标签、错误关联。
5. **控制台**：新增 error / warning；无新增 error 才可记“通过”。
6. **交互轨迹**：点击、键盘 Tab、Esc、滚动、缩放、拖拽；记录步骤与结果。

### 3.1 计算样式探针示例

```js
const el = document.querySelector('[data-ui-probe="body-text"]')
const cs = getComputedStyle(el)
console.log({
  fontSize: cs.fontSize,
  lineHeight: cs.lineHeight,
  marginTop: cs.marginTop,
  marginBottom: cs.marginBottom,
  width: el.getBoundingClientRect().width,
  maxWidth: cs.maxWidth,
  overflow: cs.overflow,
  color: cs.color,
  background: cs.backgroundColor,
})
```

### 3.2 证据命名

```text
artifacts/ui-review/<date>/<page>/<theme>-<viewport>-<locale>-<state>.png
artifacts/ui-review/<date>/<page>/computed-styles.json
artifacts/ui-review/<date>/<page>/a11y-snapshot.txt
artifacts/ui-review/<date>/<page>/console.txt
```

- 证据目录按项目约定放 `artifacts/` / `test-results/`；不要提交大体积临时截图。
- 结论中引用相对路径，便于复查。

## 4. 浏览器检查清单

### 4.1 排版与间距

- [ ] 标题与正文之间是否有足够间距；标题上间距是否不小于下间距。
- [ ] 正文行高是否过密；长文是否出现“墙”一样的段落。
- [ ] 行长是否过宽；中文是否超过 45 字/行。
- [ ] 文本是否被截断、裁切、重叠、溢出容器。
- [ ] 省略号是否出现，是否有 `title` / 可访问名。
- [ ] 数字列是否对齐；表格数字是否等宽。
- [ ] 卡片、表单、按钮组是否对齐同一网格。
- [ ] 边框是否过多；嵌套边框是否超过两层。

### 4.2 响应式

- [ ] 320px 是否横向滚动；表格、代码块、图片是否溢出。
- [ ] 390px 移动端导航、弹窗、抽屉、选择器是否可用。
- [ ] 768px 平板是否出现“半桌面”错位。
- [ ] 1024px / 1440px 是否内容过宽或留白失衡。
- [ ] 触控目标是否 ≥ 24×24；主要操作是否 ≥ 44×44。
- [ ] 200% 缩放是否仍可操作。
- [ ] sticky 头/底是否遮挡内容或焦点。

### 4.3 主题

- [ ] light/dark 两态文字、图标、边框、焦点环是否可读。
- [ ] 暗色抬升面是否有层级；是否出现“黑上加黑”。
- [ ] tint / soft 底上的文字对比度是否达标。
- [ ] 原生 select / input / scrollbar 是否正常。
- [ ] 图片、Logo、插画是否有明暗适配。
- [ ] 主题切换是否闪白/闪黑、是否布局跳动。

### 4.4 国际化

- [ ] 长文案语言下按钮、标签、导航、卡片是否溢出/截断。
- [ ] 语言切换后布局是否稳定；当前状态是否保留。
- [ ] 日期、数字、货币格式是否正确。
- [ ] RTL 下布局、图标、间距是否镜像正确。
- [ ] 字体是否缺字；中英文混排行高是否异常。

### 4.5 交互与动效

- [ ] hover / focus-visible / active / disabled 是否有明确差异。
- [ ] 键盘 Tab 顺序是否合理；浮层是否可 Esc 关闭；焦点是否归还。
- [ ] 点击/提交是否有 100ms 内反馈；长任务是否有 loading。
- [ ] 动画是否卡顿、抖动、阻塞输入；是否可中断。
- [ ] `prefers-reduced-motion` 下是否降级。
- [ ] 滚动是否顺滑；弹窗打开时背景是否锁定；是否出现滚动穿透。

### 4.6 组件

按 `references/component-contracts.md` 逐项验证；优先检查手机号、选择器、弹窗、表格、表单、Toast、滚动容器。

## 5. 常见失败模式

| 现象 | 常见根因 | 优先检查 |
| :--- | :--- | :--- |
| 文字太密 | 正文行高 < 1.4；段间距 0；标题 margin 被重置 | T2 / T5 / T6 |
| 标题贴正文 | 标题 `margin-bottom` 过大或 `margin-top: 0` | T6 |
| 文字截断 | 固定宽 + `nowrap`；flex 子项缺 `min-width: 0` | T10 / T11 |
| 页面横向滚动 | 固定 `min-width`；表格/代码块未滚动容器 | R3 / R4 |
| 移动端按钮够不到 | 浮层超出视口；触控目标 < 24px | R5 / R6 |
| 暗色不可读 | 硬编码浅色底；tint 未按合成色算 | D1 / D3 / D6 |
| 长文案溢出 | 固定宽按钮；只测默认语言 | I2 / I3 |
| 弹窗背后可滚 | 未锁 body 滚动 / 未设 `overscroll-behavior` | S8 / R5 |
| 焦点丢失 | 无焦点陷阱 / 关闭后未归还 | A2 / A3 |
| 动画卡顿 | 动画 width/height；`transition: all` | M2 / M3 |

## 6. 与视觉回归的关系

- 视觉回归（Playwright `toHaveScreenshot`）回答“相对基线变没变”，**不回答“设计是否合格”**。
- 本矩阵回答“是否合格”，两者互补：
  - 视觉回归负责防止漂移；
  - 本矩阵负责发现长期存在的排版、间距、i18n、组件语义问题。
- 已有视觉基线时，优先复用其固定环境、种子与路由清单；不要另起一套不稳定基础设施。

## 7. 工具

- **Playwright**：可重复、可断言、可截图；优先复用项目 `playwright.visual.config.ts` / `tests/visual`。
- **Chrome DevTools / chrome-devtools MCP**：手动排查计算样式、a11y 树、布局溢出、性能。
- **浏览器原生 DevTools**：快速看 `getComputedStyle`、盒模型、contrast、focus。
- 工具不可用时，记录降级方式与未覆盖边界；不得用“没有工具”跳过证据。
