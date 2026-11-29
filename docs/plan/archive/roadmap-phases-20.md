# 阶段 20 里程碑：站内路径收敛、i18n 结构占位与 OAuth 回环文档（2026-11-29 收口）

> 索引与阶段正文见 [todo-archive-phases-20.md](./todo-archive-phases-20.md)；范围登记见 [2026-11-29-phase20-registration.md](../../design/governance/2026-11-29-phase20-registration.md)，收口记录见 [2026-11-29-phase20-closure.md](../../design/governance/2026-11-29-phase20-closure.md)。

- **目标**：① 把「站内跳转必须经 `localePath()`」做成门禁并收敛全部字面路径；② 为 5 个未启用语言补齐与默认语言同构的键骨架与「TODO:」占位（不含翻译）；④ 补齐 OAuth 本地联调的部署侧示例与安全口径。
- **交付**：
    - ① 门禁 `check-locale-paths.mjs`（初版六类写法，RG-B1 返工后扩为八类，阶段 21 M2 再扩为九类；排除接口/静态/外部/锚点、文件→数量基线）+ `pnpm locale-paths:check` 接入 CI + 5 例单测；19 文件 45 处字面路径 → **0**；i18n 规范新增 §12。
    - ② 5 语 × 18 模块 = **90 个占位文件**（`TODO:` + en-US 文案，键与 zh-CN 同构），可重复执行的生成器、逐值占位断言、Registry 保持 `enabled=false`、不登记台账；i18n 规范新增 §13。
    - ④ 新增 [本地 HTTPS 联调](../../deployment/local-https.md)（Caddy / 自签证书两方案 + 需同步的配置 + 排查），部署索引与侧边栏挂入口；安全规范补 `allowInsecureRedirectUri` 默认关闭口径，API 文档交叉引用。
- **关键决策**：D73 基线式门禁；D74 六类写法（返工后八类，阶段 21 九类）；D75 排除项；D76 占位口径；D77 回环开关默认关闭；D78 不做边界（③ 卡片化、真实翻译、策略改动）。
- **质量门**：单测 1660（+19），覆盖率 79.30 / 66.31 / 72.79 / 79.51，i18n 门禁 45 例，重复代码与文件规模通过，构建与文档站通过，视觉 389 用例通过。
- **未覆盖边界**：`navigateToWithDelay` 封装器未纳入扫描（阶段 21 M2 已纳入）；占位与英文回退文本层不可区分；`allowInsecureRedirectUri` 未启用；未做浏览器级语言前缀端到端验证。
