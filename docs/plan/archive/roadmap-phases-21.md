# 阶段 21 里程碑：组件库升级与工程门禁收口（2026-11-30 收口）

> 索引与阶段正文见 [todo-archive-phases-21.md](./todo-archive-phases-21.md)；范围登记见 [2026-11-29-phase21-registration.md](../../design/governance/2026-11-29-phase21-registration.md)，收口记录见 [2026-11-30-phase21-closure.md](../../design/governance/2026-11-30-phase21-closure.md)。

- **目标**：升级 `caomei-ui` 1.5.0 并回收 1.4.0 期间的 Button 根节点规避；把项目封装器纳入站内路径门禁、把破坏性提交纪律落成机检；补齐 i18n 台账与仓库治理缺口。
- **交付**：
    - M1：`caomei-ui` 1.4.0 → **1.5.0**；删除 11 个文件的 `:deep()` / `:global()` 根节点规避；长语言改 `wrap`；社交按钮 `!important` 逐条复核；新增 5 例计算样式断言；视觉基线全量重采 140 张（DataTable 行高 / DatePicker 宽度 / 根节点规则生效三组归因）。
    - M2：站内路径门禁新增 `wrapper-literal` 第 9 类写法；2FA 挑战回跳改 `localePath(redirect)`；i18n 规范 §12 同步封装器口径。
    - M3：`commit-msg` 新增破坏性提交 warning 机检（缺记录 / 格式 / 位置 / `!` 头部 / squash 风险）；`conventional-committer` 副本删除 `--no-verify` 并补齐消息格式与多提交交付；M3.3 因 `AGENTS.md` 未授权降级为 backlog 差异。
    - M4：译文台账 `source` / `reviewLevel` / `updatedAt` 必填；`message-catalog` 定位 Nuxt 环境 AST 化问题并改为读磁盘；TODO-to-Issue 忽略文档性 `TODO:` 并关闭 #750；阶段 20 复审 4 条残留关闭。
- **关键决策**：D79 精确锁定 1.5.0；D80 仅在上游恢复单元素根后回收规避；D81 视觉全量重采；D82 封装器门禁先取证；D83 破坏性机检先 warning；D84 技能副本同步；D85 `AGENTS.md` 待授权；D86 台账字段断言；D87 TODO-to-Issue 忽略范围；D88 不做边界。
- **质量门**：单测 1660 → 1686（新增 26 例），视觉 394 用例，lint / lint:css / typecheck / build / i18n / locale-paths / docs:anchors / planning / file-size 全绿。
- **未覆盖边界**：`AGENTS.md` §7.3 / §7.3.4 未对齐（待授权）；`better-auth` 升级、Admin 数据表卡片化、10 语真实翻译与视觉漂移可感知体系仍延后。
