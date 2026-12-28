# SF-03 SSO 属性直授管理员：默认策略选项与开关契约（2026-12-25）

> **状态**：**2026-12-28 用户已确认采用方案 A（默认 `disabled`，开启需显式白名单）并已实施**；`lib/auth/sso.ts` 改用 `utils/shared/sso-admin-role.ts` + `SSO_ADMIN_ATTRIBUTE_GRANT` / allowlist 环境变量与启动告警。实现、迁移说明与验证见 [2026-12-28 SF-03/SF-06/SF-10 实施记录](./2026-12-28-sf03-sf06-sf10-implementation.md)。
> **归属**：[阶段 42 范围登记](./2026-12-25-phase42-registration.md) M1.1；来源 [认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-03、[backlog §3.1](../../plan/backlog.md#31-安全与合规)。
> **复核触发**：用户裁定默认策略后按本文 §5 实施；修改 `organizationProvisioning.getRole` 或接入新 IdP 时重评。

## 1. 现状取证（2026-12-25）

- 代码位置：`lib/auth/sso.ts` 的 `organizationProvisioning.getRole`。
- 当前逻辑：
    - `jobTitle`（转小写后）包含 `manager`、`director`、`admin` 任一子串 → 返回 `admin`；
    - `department`（转小写后）等于 `it` 或 `信息技术部` → 返回 `admin`；
    - 其余 → 返回 `member`。
- 属性来源：`@better-auth/sso` 登录回调返回的 `userInfo.attributes`，由上游 IdP 及其租户管理员配置；本系统不做白名单校验，也不经管理员二次确认。
- 影响面：使用 SSO 登录的用户在首次配置组织 / 角色时即按该结果落库；普通员工若在 IdP 中被登记为部门 `IT` / `信息技术部`，或职位为 `Assistant Manager`、`IT Director` 等，即可能被授予本地 `admin`。

## 2. 风险与假设

- 风险：IdP 属性由租户侧自助维护时，普通用户可以间接获得本系统管理员权限（提权面）；不同 IdP 的属性命名 / 口径差异也会造成误授予。
- 现状边界：默认部署未启用 SSO 时无实际暴露；已接入 SSO 且依赖属性直授的部署，若直接关闭直授会改变现有管理员的产生路径，因此默认行为变更必须先由用户裁定（阶段 42 D246）。

## 3. 默认策略选项

| 选项 | 默认行为（未配置时） | 兼容性 | 安全效果 | 成本 |
| :--- | :--- | :--- | :--- | :--- |
| **A. 默认关闭直授 + 显式白名单（推荐）** | `SSO_ADMIN_ATTRIBUTE_GRANT=disabled`：不按属性授予 `admin`，SSO 新用户一律 `member`，管理员由管理员在管理端授予 / 既有配置显式开启 | 需要显式配置才保留属性直授；文档给出迁移步骤 | 关闭隐式提权面，属性映射变显式 | 低：纯函数 + 环境变量 + 单测 |
| B. 保持现状默认 + 启动告警 + 文档要求显式配置 | 默认仍属性直授（与现状一致），启动时告警提示配置 `SSO_ADMIN_ATTRIBUTE_GRANT` | 完全兼容现状 | 不改变边界，只提示 | 低 |
| C. 彻底移除属性直授 | 无直授能力，只能人工授予 | 破坏依赖属性直授的既有部署 | 最强 | 中：需文档 / 迁移沟通 |

**推荐：方案 A**（默认关闭属性直授，开启需显式配置白名单），与草案 §3 ①「推荐默认关闭直授，开启需显式配置映射规则」一致。**最终默认值待用户确认。**

## 4. 兼容开关契约（实施时按此落地）

### 4.1 环境变量

| 变量 | 取值 | 默认值（方案 A 裁定后） | 说明 |
| :--- | :--- | :--- | :--- |
| `SSO_ADMIN_ATTRIBUTE_GRANT` | `disabled` / `allowlist` / `legacy`（按精确小写解析，`Legacy` 等大小写变体视为非法值） | `disabled`（待确认） | `disabled`：不按属性授 `admin`；`allowlist`：仅命中的精确值授 `admin`；`legacy`：完全保留现状的 `includes` / 固定部门匹配；`legacy` 启动时记录告警，退场条件为所有依赖部署迁移到 `allowlist` 或管理端人工授予后移除该取值 |
| `SSO_ADMIN_DEPARTMENT_ALLOWLIST` | 逗号分隔部门名 | 空 | 仅 `allowlist` 模式生效，去除首尾空白、大小写不敏感**精确相等**匹配；不自动包含 `IT` / `信息技术部`，需显式写入 |
| `SSO_ADMIN_JOB_TITLE_ALLOWLIST` | 逗号分隔职位名 | 空 | 仅 `allowlist` 模式生效，去空白、大小写不敏感**精确相等**匹配；不再用 `manager` / `director` / `admin` 子串 |

解析规则：未知取值（含大小写变体）按 `disabled` 处理（fail-closed）并记录一次启动告警；空串视为未设置；allowlist 裁剪空白并忽略空项。IdP 属性值仅接受字符串：非字符串（数字 / 布尔 / 数组 / 对象）一律视为未命中（不授 `admin`，fail-closed），多值数组不做逐项匹配。

### 4.2 行为矩阵（实施后）

| `SSO_ADMIN_ATTRIBUTE_GRANT` | IdP 属性命中 | 结果 |
| :--- | :--- | :--- |
| 未设置（方案 A 默认） | 任意 | `member`（不授 `admin`） |
| `disabled` | 任意 | `member` |
| `allowlist` | 在对应 allowlist 中精确命中 | `admin` |
| `allowlist` | 未命中（包括 `legacy` 会命中的 `manager` 子串） | `member` |
| `legacy` | 与现状规则一致 | 与现状一致（`admin` / `member`） |
| 非法取值 | 任意 | 按 `disabled` 处理并告警 |

### 4.3 兼容与迁移（若选方案 A）

1. 升级前先盘点既有 SSO 管理员来源（管理端用户列表 / IdP 属性），确认哪些账号依赖属性直授；`getRole` 只在新成员首次经 SSO 加入组织时调用（既有 `member` 会走 `already-member` 不会重算，既有 `admin` 不会被自动降级），因此升级后必须人工复核并撤销不应保留的管理员角色。
2. 需要继续自动授 `admin` 的部署：显式设置 `SSO_ADMIN_ATTRIBUTE_GRANT=allowlist` 并配置两个 allowlist（或暂设 `legacy` 过渡，启动会告警提示迁移）。
3. 不需要属性直授的部署：保持不配置（方案 A 默认 `disabled`），管理员改由管理端授予。
4. 回退：**仅当显式设置 `SSO_ADMIN_ATTRIBUTE_GRANT=legacy`** 才恢复现状规则；方案 A 下删除变量会回落到默认 `disabled`（不是 `legacy`），无需数据迁移。
5. 文档同步：`docs/standards/security.md` §1、`docs/api/admin.md`（zh + en-US）、`.env.example`，写明默认变更、迁移步骤与 `legacy` 退场条件（仓库没有独立 SSO 部署配置页）。

## 5. 实施与测试计划（待裁定后执行）

- 新增纯模块 `utils/shared/sso-admin-role.ts`：`resolveSsoAdminRole(attributes, config)` + 配置解析；环境变量在 `utils/shared/env.ts` 读取并导出（`SSO_ADMIN_ATTRIBUTE_GRANT`、`SSO_ADMIN_DEPARTMENT_ALLOWLIST`、`SSO_ADMIN_JOB_TITLE_ALLOWLIST`），`lib/auth/sso.ts` 通过显式 config 注入（不在纯模块内直接读 `process.env`，便于单测注入与 Nitro 构建期求值）。
- `lib/auth/sso.ts` 的 `getRole` 改为调用上述纯函数，不再内联 `includes` 判断；非法取值与 `legacy` 模式的启动告警接入 `server/plugins/00-config-guard.ts`（告警模式记 error/warn，`STRICT_RUNTIME_CONFIG=true` 对非法取值拒绝启动）。
- 单测：`tests/unit/utils/shared/sso-admin-role.spec.ts` 覆盖 `disabled` / `allowlist` 精确命中与未命中 / `legacy` 兼容 / 空属性 / 大小写与空白 / 非法取值（含大小写变体）/ 非字符串属性值（数字、数组、对象 fail-closed）；`env.ts` 解析测试覆盖未设置 / 空串 / 自定义值；启动告警测试断言非法取值与 `legacy` 的告警行为。
- 配置样例与文档：`.env.example`、`docs/standards/security.md` §1、`docs/api/admin.md`（zh + en-US）；`docs/plan/backlog.md` SF-03 在实现、验证且独立 Review Gate（含 `security-guardian`）通过后再标注关闭。
- 质量门：`pnpm typecheck`、`pnpm lint`、相关单测、`pnpm build`、`pnpm security:alerts`（不新增 high）、独立 Review Gate（安全改动叠加 `security-guardian`）。

## 6. 待用户确认（阻塞实施）

1. 默认策略选 **A（默认关闭直授 + 显式白名单，推荐）**、B（保持现状 + 告警）还是 C（彻底移除）？
2. 开关命名 `SSO_ADMIN_ATTRIBUTE_GRANT` 与两个 allowlist 变量名是否接受？
3. 若选 A，是否接受 `allowlist` 为精确匹配（不再用 `manager` / `director` / `admin` 子串）？
