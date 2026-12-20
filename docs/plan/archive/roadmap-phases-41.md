# 阶段 41 里程碑：质量安全收口、浮层层级治理与 i18n 审校试点

> 归档日期：2026-12-20。阶段正文见 [todo-archive-phases-41](./todo-archive-phases-41.md)，收口记录见 [2026-12-20-phase41-closure](../../design/governance/2026-12-20-phase41-closure.md)，范围登记见 [2026-12-20-phase41-registration](../../design/governance/2026-12-20-phase41-registration.md)。

- **M1 质量与安全小额修复**：`todo.yml` 忽略 locale-readiness 误报；`css-what` 8.1.0 override 于 2026-12-20 生产 `ERR_REQUIRE_ESM` 事故后由 `8b7b1a46` 回滚（见事故记录）；`docs:anchors` 增加站点可服务范围与中文 nav 校验；Admin 三页 `manual-sorting` + 空排序清空 `sortField`；上传随机段改用 `crypto.randomUUID`。
- **M2 caomei-ui FormItem 遗留**：删除冗余 label 聚焦插件 / 工具 / 单测；SSO / OAuth / SAML 直接 `CaomeiFormItem` 必填字段接 `required` / `aria-required`，新增静态契约测试；浏览器验证 label 点击聚焦通过。UI-03（Select `aria-required=false`）于 2026-12-21 随 caomei-ui 1.9.0 修复并复验关闭。
- **M3 1.8.0 浮层层级治理**：落档浮层层级契约（盘点 + D237 保留显式 1003 / 1005 决策 + 未来退役条件），新增 `overlay-layer-contract` 守卫，修正 tour 说明；未改显式层级值。
- **M4 i18n 审校 / seo-ready 试点**：交付单语试点规范（15 个 `ui-ready` 现状、放量门禁、审校证据模板、用户输入清单）与只读预检脚本 `i18n:check-seo-ready-pilot`；M4.3 母语审校 / 放量按用户裁定延后并迁入 backlog 候选。
- **M5 质量门与收口**：全量门禁通过（282 文件 / 2149 用例，coverage/build/docs/i18n/planning 等），2026-12-20 安全与 UI 周审计完成并回填 #786 与 `audit-status.md`；历史 review suggest 全部修复并复审 Pass；归档、索引、roadmap、backlog 与 `.session` 同步。

## 关键取舍

- 浮层层级默认保留 `dialog-layers` 显式 1003 / 1005（自动第 2/3 层 1100–1200 会盖住 1100 全局浮层），本阶段不强行退役。
- `seo-ready` 只落规范与只读预检，不改变任何语言 `readiness` / `indexable` / sitemap / hreflang；母语审校与放量需用户输入后另行推进。
- 用户 2026-12-20 裁定先推送本地提交、M4.3 延后并进入阶段 41 收口。
- 审计发现 UI-03 warning（`CaomeiSelect` 必填 DOM `aria-required=false`，caomei-ui 上游透传覆盖），作为跟踪项记录不扩范围修复。

## 未覆盖边界 / 后续方向

- M4.3 单语母语审校 / `seo-ready` 放量：需试点语言、母语审校人 / 资质、预算 / 时间、术语确认人、sitemap / hreflang / `og:locale` 放量授权、回退确认人。
- UI-03 已随 caomei-ui 1.9.0 修复并复验关闭；#786 周审计已完成，#786 与 #783 已于 2026-12-20 按用户指示关闭（#114 讨论帖保留 open）。
- tar 21 high（+ Code Scanning #20 误报）豁免至 2027-03-31、tar 1 moderate 与 glob medium 继续跟踪；caomei-ui 1.8.0 升级评估见 1.8.0 升级记录。
- ③ Admin 数据表移动端卡片化、⑤ 开发者生态 / 企业级长期方向保留 backlog；阶段结束后无已授权下一阶段。
