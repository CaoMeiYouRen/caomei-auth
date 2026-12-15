# 阶段 38 里程碑：UI 语言扩充第一批（id-ID / vi-VN / tr-TR）与译前口径

> 归档日期：2026-12-15。阶段正文见 [todo-archive-phases-38](./todo-archive-phases-38.md)，收口记录见 [2026-12-15-phase38-closure](../../design/governance/2026-12-15-phase38-closure.md)，范围登记见 [2026-12-15-phase38-registration](../../design/governance/2026-12-15-phase38-registration.md)。

- **M1 语言面基座与译前口径**：Locale Registry 扩到 17 码并登记 7 个新语停用占位（生成 126 个 `TODO:` 占位 JSON），运行时 loader 恢复语言负向 glob；昵称允许拉丁重音字母并统一 zh-CN / zh-TW / ja-JP / ko-KR 提示；2FA 统一为「备份码 / backup codes」、独立恢复码保留「恢复码 / recovery codes」，补 13 语术语断言。
- **M2 id-ID 翻译与启用**：id-ID 18 模块 / 1810 键按 core / business / admin 三批交付，术语表新增 Bahasa Indonesia 列与 Anda 风格规则；以 `ui-ready`（不索引）启用并登记 provenance，语言面到 11 语启用。
- **M3 vi-VN 翻译与启用**：vi-VN 18 模块 / 1810 键三批交付，术语表新增 Tiếng Việt 列与 Bạn 规则；以 `ui-ready` 启用，语言面到 12 语启用。
- **M4 tr-TR 翻译与启用**：tr-TR 18 模块 / 1810 键三批交付，术语表新增 Türkçe 列与正式 siz / 礼貌祈使规则；以 `ui-ready` 启用，13 语启用、4 语（it-IT / nl-NL / pl-PL / th-TH）保持停用占位。
- **M5 就绪度与收口**：13 语切换器 / loader / 邮件表 / fallback / noindex / caomei-ui 注册一致；新增 id-ID / vi-VN / tr-TR 390 / 1440 溢出与 noindex 矩阵（36 例，全阶段溢出 60 例 + 切换 14 例通过）；全量门禁与 CI 通过；归档、索引、roadmap、backlog 与 `.session` 同步。

## 关键取舍

- 阶段采用方案 A：只交付并启用 id-ID / vi-VN / tr-TR 三语，其余 4 语只登记停用占位，不预留下一阶段编号（D205–D207）。
- 译前先统一昵称字符集（允许 U+00C0–U+00FF 拉丁重音字母，保留控制字符 / 空格 / NBSP / 符号区排除）与 2FA 备份码 / 恢复码命名（D208–D209）。
- 17 码 Registry 先登记停用占位，阶段内按「语言 × 6 模块」三批翻译，清零后才启用；`ui-ready` 不进入索引，不升级 `seo-ready`（D210–D214）。
- 不新增新语像素基线；不做母语审校、文档站语言面 / 英文正文与旧候选组合其余 5 项。

## 未覆盖边界 / 后续方向

- 3 个新语与既有 ui-ready 语言仍为 `machine+glossary` / `nativeReview=false` / `ui-ready`；母语审校与 `seo-ready` 升级待后续。
- 4 语（it-IT / nl-NL / pl-PL / th-TH）保持停用占位；UI 语言面第二轮与英文文档优化列为未授权后续候选，均需另行立项。
- 阶段结束后无已授权下一阶段；旧候选组合（#784、css-what、站点可服务范围机检、manualSorting、SF-09）保留 backlog。
