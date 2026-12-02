# 2026-12-02 阶段 25 范围登记：安全凭据与 OAuth 边界收口

> **状态**：2026-12-02 经用户在候选页选择方案 A「安全凭据与 OAuth 边界收口」立项。同一备注把「图表 / 二维码替换为 caomei-ui 高级组件」列为后续目标，已登记 [backlog §3.4](../../plan/backlog.md#34-ui-与主题)，不在本阶段实施；富文本编辑器因项目内无使用落点，用户确认不替换。
> **阶段编号**：**25**（按 [规划规范](../../standards/planning.md) §4「已有最大编号 + 1」分配）。
> **规划模型**：5 大条目 / 14 小条目（[规划规范](../../standards/planning.md) §4）。

## 1. 目标

- **管理端不再向前端下发会话 bearer 凭据**：日志页与用户会话弹窗改为只拿 `session.id`，撤销走服务端按 ID 解析，前端不再接触可直接重放的 `sessionToken`。
- **OAuth 重定向地址从「拒绝新增」推进到「存量可盘点、可迁移」**：补只读盘点脚本、管理端警示与迁移手册；不做自动删除。
- **补齐两条边界判定**：`redirectUriValueSchema` 的逗号拆分 / 空串缺陷；OAuth web http 回环在开发环境的显式开关（默认关闭）。
- **给微博 `emailVerified` 一个明确结论**：核验微博 `users/show` 的邮箱是否带验证标记，决定 `!!userInfo.email` 是否继续成立。
- **依赖告警收敛**：三条已有新版可升的告警（terser / fast-xml-parser / node-forge）在本阶段升级；`tar` 豁免到期（2026-12-31）前完成复核。
- **阶段外整改可追溯**：为 2026-11-30–12-01 的 10 个安全整改提交补一份取证 / 决策 / 门禁 / 遗留记录。

## 2. 决策记录（2026-12-02）

| 编号 | 决策 | 结论 | 依据 / 影响 |
| :--- | :--- | :--- | :--- |
| D113 | 会话撤销实现路径 | 服务端按 `session.id` 查出 token 后复用 admin 插件的 `revokeUserSession`（不用 `revokeSession`，避免误删当前管理员会话）；**不直接删库** | 保留 better-auth 的 cookie cache / secondaryStorage 失效与审计语义；前端只传 ID，响应体不再带 token |
| D114 | 存量 fragment 回调 | **只做盘点 + 标记 + 迁移手册**，脚本默认 `--dry-run`；实际清理需所有者按清单确认 | 上游授权端点对含 `#` 的申请 URI 直接判 `invalid_redirect`，这些客户端已无法完成授权；属数据卫生，不是在线风险收敛 |
| D115 | OAuth web 回环开关 | 默认保持拒绝；新增 `allowInsecureRedirectUri`，只放行显式配置的 `http://localhost[:port]` / `127.0.0.1` 回环 origin | better-auth 1.7.29 已提供该回调；纯 HTTP 会暴露授权码，必须默认关闭并写入部署文档 |
| D116 | 微博 `emailVerified` | 以「微博是否返回邮箱验证标记」为判据；取不到标记则改为 `false`，不靠「有邮箱」推断已验证 | 现有 `!!userInfo.email` 会把未验证邮箱当成已验证，可能触发同邮箱隐式关联；核验结论写入 M3.3 |
| D117 | 注册规则多实例缓存 | 仅在配置 `secondaryStorage`（Redis）时复用跨实例失效；未配置保持 30 秒进程内 TTL | 不引入强一致依赖；多实例部署以配置开关表达取舍 |
| D118 | 依赖告警 | terser ≥5.51.3、fast-xml-parser ≥5.12.1、node-forge ≥1.4.4 直接升级；`tar` 仍被 `@mapbox/node-pre-gyp` 的 `^7.4.0` 阻塞，按豁免到期前复核处理 | 2026-12-02 复核 npm 最新版分别为 5.51.4 / 5.12.1 / 1.4.4；三条均可直接修复，不写新豁免 |
| D119 | 本阶段不做 | 不做 Admin 数据表卡片化、i18n 10 语、`lib/auth.ts` 拆分、2FA / captcha 视觉、caomei-ui 高级组件替换 | 保持 5 大条目 / 14 小条目容量；组件替换登记为阶段 26 候选 |

### 2.1 M3.3 微博 `emailVerified` 核验结论（2026-12-02）

- **来源**：微博开放平台 `users/show` 官方字段表（[中文](https://open.weibo.com/wiki/2/users/show)、[英文](https://open.weibo.com/wiki/2/users/show/en)）均未列出 `email` / `email_verified`；邮箱属于 [API 索引](https://open.weibo.com/wiki/API) 中「授权之后获取用户的联系邮箱」的独立能力，需单独申请高级权限，且该能力同样不提供验证状态。
- **结论**：`emailVerified` 固定为 `false`，不再用 `!!userInfo.email` 推断「已验证」；微博返回邮箱时仍写入邮箱，仅验证标记为未验证。
- **影响面**：同邮箱隐式关联（`accountLinking`）不会再因微博未验证邮箱而被自动触发；已有微博账号不受影响（`emailVerified` 在账号关联时只升不降，本次不会把存量已验证账号降级）。

## 3. 现状取证（2026-12-02）

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| master 状态 | `3cd30c9` 全绿（Test / Visual Regression / Docker / VitePress / TODO to Issue / CodeQL） | `gh run list`、`gh pr list --state open` 为空 |
| 开放 issue | 仅 #114（交流群，非开发事项），无待处理缺陷 | `gh issue list` |
| 会话 token 暴露面 | 管理端日志接口返回 `sessionToken`；用户会话弹窗直接调 `authClient.admin.listUserSessions`；前端以 token 作为撤销入参与 loading 键 | `server/api/admin/logs/sessions.get.ts:183`、`types/admin.ts:133`、`components/admin/users/user-sessions-dialog.vue:241`、`components/admin/logs/logs-table.vue:161` |
| 撤销能力 | 现有 `POST /api/admin/users/[id]/revoke-sessions` 按用户批量撤销；缺少按单个会话 ID 撤销的服务端入口 | `server/api/admin/users/[id]/revoke-sessions.post.ts` |
| OAuth fragment | 新增 / 编辑已拒绝含 `#` 的重定向地址（`isSafeRedirectUrl`）；存量行未清理 | `utils/shared/validate.ts`、`f8e2d42`、`6d33f07` |
| 校验缺陷 | 字符串分支 `split(',')` 会切断 query 内合法逗号；空串经 `.every()` 返回 `true`（当前被必填 refine 挡住） | `utils/shared/schemas.ts:165-170` |
| 回环开关 | 未配置 `allowInsecureRedirectUri`；better-auth 1.7.29 提供该回调 | `lib/auth.ts` `oauthProvider({...})`、`@better-auth/oauth-provider` 类型声明 |
| 微博语义 | `emailVerified: !!userInfo.email`；无邮箱时用临时邮箱 | `lib/auth/generic-oauth.ts:58` |
| 注册规则缓存 | 进程内 30 秒 TTL，`invalidateRegistrationRuleCache()` 只清本实例 | `server/utils/registration-policy.ts:95-112` |
| 依赖告警 | `high` tar（豁免至 2026-12-31）；`medium` fast-xml-parser 5.12.0 / terser 5.51.2；`low` node-forge 1.4.3。Dependabot 三项更新任务均因 `security_update_not_possible` 失败 | `gh api /repos/.../dependabot/alerts`、run 46783429149 等 |
| 阶段外整改 | 2026-11-30–12-01 共 10 个安全整改提交（`8addaad`……`0d0a6ba`），只在 `security.md` / 部署文档留痕，无阶段登记或收口记录 | `git log 8addaad~1..0d0a6ba` |

## 4. 大条目索引

| 大条目 | 名称 | 小条目 | 一句话范围 |
| :--- | :--- | :--- | :--- |
| M1 | 管理端会话凭据收敛 | 3 | 按会话 ID 撤销、移除 token 下发、失效一致性验证 |
| M2 | OAuth fragment 存量数据卫生 | 3 | 只读盘点脚本、管理端警示、迁移手册 |
| M3 | OAuth 校验与登录语义 | 3 | 逗号 / 空串缺陷、回环开发开关、微博 `emailVerified` |
| M4 | 依赖安全告警收敛 | 2 | 三条可修复告警升级、tar 豁免到期复核 |
| M5 | 整改留痕与阶段收口 | 3 | 阶段外整改记录、结论同步、归档收口 |

## 5. 容量基线

- **commits 16–22 / files 35–50 / 行 600–1100**；`pnpm-lock.yaml` 不计入行数但与依赖提交同批。
- 单小条目 ≤10 文件 / 800 行；M2.1 的脚本与 M4.1 的锁文件各自单独成提交，便于回退。

## 6. 执行顺序

M1 → M2 → M3 → M4 → M5。

- M2.1 只读脚本可与 M1 并行，但 M2.2 依赖 M2.1 的盘点结果；迁移步骤见 [fragment 迁移手册](./2026-12-02-phase25-oauth-fragment-migration.md)。
- M3.3 的核验结论决定是否动 `generic-oauth.ts`；若微博确实提供验证标记，按标记取值；否则改为 `false` 并记录影响面。
- M4 与 M5.1 可与 M2 / M3 并行；M5.3 收口依赖全部结论。

## 7. 不做什么

- 不自动删除生产库中的 fragment 回调行，不替所有者执行数据迁移。
- 不改 OAuth web 回环的默认值；不为本地联调放开非回环 http origin。
- 不为过门禁删除 / 放宽既有断言；不改 2FA、captcha、i18n、DataTable、`lib/auth.ts` 拆分等已在 backlog 的范围。
- 不做 caomei-ui 高级组件替换（图表 / 二维码），该项按 [backlog §3.4](../../plan/backlog.md#34-ui-与主题) 另行排期；富文本编辑器无使用落点，不引入。

## 8. 风险与缓解

| 风险 | 缓解 |
| :--- | :--- |
| 移除 token 下发后，管理端无法再撤销会话 | 先落服务端按 ID 撤销接口，再用同一套 API 替换两处前端调用；保留按用户批量撤销入口 |
| better-auth 会话缓存导致「已撤销仍可用」 | M1.3 覆盖 cookie cache 与 secondaryStorage 两条路径，用集成测试断言撤销后 `/api/auth/get-session` 失效 |
| fragment 盘点误伤正常 URL（query 内含 `#` 的编码） | 只按原始字符串是否含 `#` 判定（与上游一致），不按字符串包含 `#`；脚本先 `--dry-run` 输出待处理清单 |
| 逗号拆分修复改变已有多地址语义 | 只把字符串分支改为「按空白 / 换行 / 逗号分隔且保留 URL 内逗号」的解析器，并补 query 逗号用例；数组分支不动 |
| 回环开关被误用于生产 | 开关只接受回环 host，配置项命名带 `DEV` 语义并写入 `.env.example` 注释；生产配置守卫拒绝非回环 |
| 依赖升级引入构建差异 | 每条依赖单独提交并跑 `build` + 定向单测；`tar` 保持豁免直到上游支持 |
| 阶段外整改记录与历史提交不一致 | M5.1 以 `git show` 逐提交取证，只记录事实、决策与遗留项，不改写历史提交 |

## 9. 里程碑与验收

- M1：管理端日志与会话弹窗的响应 / 入参不再包含 `sessionToken`；按会话 ID 撤销成功审核；撤销后会话立即失效。
- M2：盘点脚本在 sqlite / mysql / postgres 三种方言下可运行（至少 sqlite 实测 + 其余方言类型检查）；管理端能看到 fragment 标记；迁移手册含备份、回滚与通知模板。
- M3：`redirectUriValueSchema` 的逗号 / 空串用例通过；回环开关默认关闭，开启后仅回环生效；微博结论写入决策记录与代码注释。
- M4：三条告警从 open 列表消失；`pnpm audit` / `security:alerts` 无新增 high；`tar` 豁免有到期前复核结论。
- M5：整改记录覆盖 10 个提交；受影响规范 / backlog / `.session` 同步；阶段归档与收口记录完成，Review Gate 通过。
