# 管理员 API

> **按任务找入口**：用户增删改查 → [用户管理 API](#用户管理-api)；撤销会话 → [会话管理 API](#会话管理-api)；统计与日志 → [统计和日志 API](#统计和日志-api)；OAuth 应用 → [OAuth 应用管理 API](#oauth-应用管理-api)；注册开关 → [注册控制](#注册控制)。
>
> 前置条件：管理员会话（见 [权限验证](#权限验证)）；完整参考在下方。

草梅 Auth 提供了完整的管理员 API，用于管理用户、查看统计信息、管理 OAuth 应用等。所有管理员 API 都需要管理员权限。

## 基础信息

-   **API 基础地址**: `https://auth.example.com/api`
-   **认证方式**: Session Cookie（better-auth 会话）
-   **权限要求**: 管理员权限
-   **数据格式**: JSON
-   **字符编码**: UTF-8

## 权限验证

所有管理员 API 调用都需要携带有效的 better-auth 会话 Cookie：

```http
Cookie: better-auth.session_token=<session-token>
```

管理员权限由 `checkAdmin` 校验；未登录返回 401，非管理员返回 403。

## 参数校验

本文件中的路径参数、查询参数与请求体均由 Zod Schema 校验（实现与规则见 [Zod 迁移计划](../archive/zod-migration.md)）。参数不合法时，按所在 handler 的返回风格给出两种形态之一：

-   抛出 400（`statusCode` / `statusMessage`），适用于查询参数与路径参数接口；
-   返回业务响应对象：

```json
{
    "status": 400,
    "success": false,
    "message": "ID 不能为空",
    "data": null
}
```

主要规则：

| 参数 | 规则 |
| :--- | :--- |
| `{id}` 路径参数 | 非空字符串 |
| `page` / `limit` | 非负整数，允许字符串形式；小数、负数、非数字返回 400 |
| `sortOrder` | `ASC` / `DESC`，大小写不敏感，统一归一化为大写 |
| `status`（会话日志） | `active` / `expired` / `all` |
| `type`（SSO 提供商） | `oidc` / `saml` / 空字符串 |

## 用户管理 API

### 获取用户列表

#### GET /auth/admin/list-users

获取系统中所有用户的列表，支持分页、搜索和筛选。

**查询参数:**

```http
GET /api/auth/admin/list-users?limit=20&offset=0&searchField=email&searchOperator=contains&searchValue=user@example.com&filterField=role&filterOperator=eq&filterValue=admin
```

**响应示例:**

```json
{
    "users": [
        {
            "id": "123456789",
            "name": "用户名",
            "email": "user@example.com",
            "username": "username",
            "phoneNumber": "+86 12312345678",
            "phoneNumberVerified": true,
            "emailVerified": true,
            "image": "https://example.com/avatar.jpg",
            "role": "user",
            "banned": false,
            "banReason": null,
            "banExpires": null,
            "twoFactorEnabled": false,
            "isAnonymous": false,
            "createdAt": "2024-01-01T00:00:00Z",
            "updatedAt": "2024-01-01T00:00:00Z"
        }
    ],
    "total": 100,
    "limit": 20,
    "offset": 0
}
```

### 创建用户

#### POST /auth/admin/create-user

创建新的用户账户。

**请求体:**

```json
{
    "email": "newuser@example.com",
    "password": "securePassword123",
    "name": "新用户",
    "username": "newuser",
    "role": "user",
    "emailVerified": true
}
```

**响应示例:**

```json
{
    "data": {
        "user": {
            "id": "987654321",
            "email": "newuser@example.com",
            "name": "新用户",
            "username": "newuser",
            "role": "user",
            "emailVerified": true,
            "createdAt": "2024-01-01T00:00:00Z"
        }
    }
}
```

### 删除用户

#### POST /auth/admin/remove-user

删除指定用户账户。

**请求体:**

```json
{
    "userId": "123456789"
}
```

**响应示例:**

```json
{
    "data": {
        "success": true,
        "message": "用户已成功删除"
    }
}
```

### 禁用用户

#### POST /auth/admin/ban-user

禁用指定用户账户。

**请求体:**

```json
{
    "userId": "123456789",
    "banReason": "违规行为",
    "banExpires": "2024-12-31T23:59:59Z"
}
```

**响应示例:**

```json
{
    "data": {
        "success": true,
        "message": "用户已被禁用"
    }
}
```

### 解禁用户

#### POST /auth/admin/unban-user

解除用户账户的禁用状态。

**请求体:**

```json
{
    "userId": "123456789"
}
```

**响应示例:**

```json
{
    "data": {
        "success": true,
        "message": "用户已解除禁用"
    }
}
```

## 会话管理 API

### 获取用户会话

#### GET /api/admin/users/{id}/sessions

管理端会话弹窗使用的用户会话列表（阶段 25 M1.2 / 阶段 27 M2.3）。只返回 `session.id` 与展示字段，**不下发会话令牌**；仅包含未过期会话，最多返回最近 50 条。

**路径参数:**

-   `id`: 用户 ID

**响应字段:**

-   `sessions`: 最近 50 条未过期会话，字段由 `toAdminSessionView` 统一序列化；
-   `total`: 该用户当前未过期会话总数；
-   `truncated`: 是否因 50 条上限被截断；
-   `limit`: 当前返回上限（固定 50，便于前端提示文案复用）。

**响应示例:**

```json
{
    "status": true,
    "data": {
        "sessions": [
            {
                "id": "session_123",
                "userId": "123456789",
                "ipAddress": "203.0.113.10",
                "userAgent": "Mozilla/5.0...",
                "createdAt": "2024-01-01T00:00:00Z",
                "loginTime": "2024-01-01T00:00:00Z",
                "expiresAt": "2024-02-01T00:00:00Z",
                "isActive": true,
                "location": "",
                "device": { "browser": "Chrome 140.0.0.0", "os": "Windows 10.0.0" },
                "provider": "email"
            }
        ],
        "total": 120,
        "truncated": true,
        "limit": 50
    }
}
```

#### POST /auth/admin/list-user-sessions

better-auth admin 插件的原始会话列表接口，响应包含 `token`，管理端前端已不再调用；需要令牌时只应在服务端内部使用。

**请求体:**

```json
{
    "userId": "123456789"
}
```

### 撤销用户会话

#### POST /auth/admin/revoke-user-session

撤销指定用户的单个会话。

**请求体:**

```json
{
    "sessionId": "session_123"
}
```

### 撤销用户所有会话

#### POST /auth/admin/revoke-user-sessions

撤销指定用户的所有会话。

**请求体:**

```json
{
    "userId": "123456789"
}
```

### 按会话 ID 撤销单个会话

#### POST /api/admin/sessions/{id}/revoke

管理员按会话 ID 撤销单个会话，前端无需再接触 `sessionToken`（阶段 25 M1.1）。

-   服务端按 `id` 查出会话后复用 better-auth admin 插件的撤销能力，保留 cookie cache 与 secondaryStorage 失效语义；
-   拒绝撤销调用者当前登录的会话（返回 `409` 冲突，前端已对自身会话行禁用按钮）；
-   成功时写 `session.revoke` 审计，响应不含任何令牌。

**路径参数:**

-   `id`: 会话 ID（`session.id`）

**响应示例:**

```json
{
    "status": true
}
```

**错误:**

-   `400`: 参数非法；
-   `401` / `403`: 未登录或非管理员；
-   `404`: 会话不存在或已被撤销；
-   `409`: 目标为调用者自身会话（冲突，前端会话弹窗已禁用该行按钮）；
-   `500`: 撤销未被 better-auth 确认。

### 按用户批量撤销会话

#### POST /api/admin/users/{id}/revoke-sessions

管理员批量撤销指定用户的全部会话，并写 `session.revokeAll` 审计（阶段 12 M4.3 / 阶段 28 M2.1）。

-   目标为调用者自身时直接返回 `409`，避免管理员在用户管理页把自己全部登出；前端对自身禁用「撤销所有会话」，服务端仍独立校验（多标签页下前端会话状态可能滞后）；
-   个人安全页的「退出所有设备」走另一条服务端路径，行为不变。

**路径参数:**

-   `id`: 用户 ID

**响应示例:**

```json
{
    "status": true
}
```

**错误:**

-   `400`: 参数非法；
-   `401` / `403`: 未登录或非管理员；
-   `404`: 用户不存在；
-   `409`: 目标为调用者自身（冲突，请改用个人安全页）。


## 统计和日志 API

### 获取登录统计

#### GET /api/admin/logs/stats

获取登录统计信息，包括活跃用户数、登录次数等。

**查询参数:**

-   `startDate`: 开始日期 (ISO 8601 格式)
-   `endDate`: 结束日期 (ISO 8601 格式)
-   `status`: 会话状态，可选值：`active`、`expired`、`all`
-   `search`: 搜索关键词（用户名、邮箱、IP 地址，模糊匹配）
-   `ip`: 精确匹配 IP 地址

> 筛选作用于会话类统计（总会话数、活跃会话、今日 / 昨日 / 本周 / 本月、趋势），
> 总用户数、近 7 日活跃用户与登录方式分布保持全局口径。

**示例请求:**

```http
GET /api/admin/logs/stats?status=active&startDate=2026-01-01T00:00:00Z&endDate=2026-01-31T23:59:59Z&ip=203.0.113.10
```

**响应示例:**

```json
{
    "data": {
        "totalUsers": 1000,
        "activeUsers": 250,
        "totalLogins": 1500,
        "successfulLogins": 1450,
        "failedLogins": 50,
        "loginsByDay": [
            { "date": "2024-01-01", "count": 200 },
            { "date": "2024-01-02", "count": 180 },
            { "date": "2024-01-03", "count": 220 }
        ],
        "topCountries": [
            { "country": "CN", "count": 800 },
            { "country": "US", "count": 200 },
            { "country": "JP", "count": 100 }
        ],
        "deviceTypes": {
            "desktop": 60,
            "mobile": 35,
            "tablet": 5
        }
    }
}
```

### 获取会话日志

#### GET /api/admin/logs/sessions

获取详细的会话日志，支持分页和筛选；响应不含会话令牌（阶段 25 M1.2）。

**查询参数:**

-   `page`: 页码，默认为 1
-   `limit`: 每页条数，默认为 20
-   `userId`: 用户 ID 筛选
-   `startDate`: 开始日期
-   `endDate`: 结束日期
-   `status`: 会话状态，可选值：`active`、`expired`、`all`
-   `search`: 搜索关键词（用户名、邮箱、IP 地址，模糊匹配）
-   `ip`: 精确匹配 IP 地址（与 `search` 可组合）

**示例请求:**

```http
GET /api/admin/logs/sessions?page=1&limit=20&status=active&ip=203.0.113.10
```

**响应示例:**

```json
{
    "data": {
        "sessions": [
            {
                "id": "session_123",
                "userId": "123456789",
                "user": {
                    "id": "123456789",
                    "name": "用户名",
                    "email": "user@example.com",
                    "image": null
                },
                "ipAddress": "192.168.1.100",
                "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "createdAt": "2024-01-01T00:00:00Z",
                "loginTime": "2024-01-01T00:00:00Z",
                "expiresAt": "2024-02-01T00:00:00Z",
                "isActive": true,
                "location": "",
                "device": { "browser": "Chrome 140.0.0.0", "os": "Windows 10.0.0" },
                "provider": "email"
            }
        ],
        "pagination": {
            "page": 1,
            "limit": 20,
            "total": 500,
            "totalPages": 25
        }
    }
}
```

## OAuth 应用管理 API

> 动态客户端注册（RFC 7591）已关闭，OAuth 应用统一由管理员通过本组接口或管理后台创建。

### 获取应用列表

#### GET /api/admin/oauth/applications

获取所有已注册的 OAuth 应用。需要管理员权限。

**查询参数:**

-   `page`: 页码，默认为 0
-   `limit`: 每页条数，默认为 10
-   `search`: 按名称、描述或 clientId 模糊搜索
-   `sortField` / `sortOrder`: 排序字段与方向

> 响应中的 `redirectUriFragmentCount` 为含 `#` fragment 的存量回调数量（阶段 25 M2.2）。大于 0 表示该客户端已无法完成授权，迁移步骤见 [fragment 迁移手册](../design/governance/2026-12-02-phase25-oauth-fragment-migration.md)。

**响应示例:**

```json
{
    "status": 200,
    "success": true,
    "total": 10,
    "data": [
        {
            "id": "app_123",
            "clientId": "client_123",
            "name": "我的应用",
            "description": "应用描述",
            "redirectURLs": ["https://myapp.com/callback"],
            "scope": "openid profile email",
            "disabled": false,
            "createdAt": "2024-01-01T00:00:00Z",
            "updatedAt": "2024-01-01T00:00:00Z"
        }
    ]
}
```

### 创建 OAuth 应用

#### POST /api/admin/oauth/applications

创建新的 OAuth 应用。需要管理员权限。

**请求体:**

```json
{
    "client_name": "新应用",
    "description": "应用描述",
    "redirect_uris": ["https://newapp.com/callback"],
    "client_uri": "https://newapp.com",
    "scope": "openid profile email",
    "token_endpoint_auth_method": "client_secret_basic",
    "grant_types": ["authorization_code", "refresh_token"],
    "response_types": ["code"]
}
```

**响应示例（`client_secret` 仅在创建时返回一次）:**

```json
{
    "status": 201,
    "success": true,
    "message": "应用创建成功",
    "data": {
        "client_id": "client_456",
        "client_secret": "secret_456",
        "client_id_issued_at": 1704067200,
        "client_secret_expires_at": 0,
        "redirect_uris": ["https://newapp.com/callback"],
        "client_name": "新应用",
        "scope": "openid profile email"
    }
}
```

### 更新 OAuth 应用

#### PUT /api/admin/oauth/applications/`{id}`

更新指定的 OAuth 应用。需要管理员权限。

**请求体:**

```json
{
    "client_name": "更新后的应用名",
    "description": "更新后的描述",
    "redirect_uris": ["https://updatedapp.com/callback"],
    "scope": "openid profile email offline_access"
}
```

**响应示例（节选）:**

```json
{
    "status": 200,
    "success": true,
    "message": "应用更新成功",
    "data": {
        "id": "app_123",
        "clientId": "client_123",
        "name": "更新后的应用名"
    }
}
```

### 删除 OAuth 应用

#### DELETE /api/admin/oauth/applications/`{id}`

删除指定的 OAuth 应用。需要管理员权限。

**响应示例:**

```json
{
    "status": 200,
    "success": true,
    "message": "删除成功",
    "data": null
}
```

## 系统管理 API

### 同步管理员角色

#### POST /api/admin/sync-admin-role

将指定用户设置为管理员角色，或移除管理员角色。

**请求体:**

```json
{
    "userId": "123456789",
    "isAdmin": true
}
```

**响应示例:**

```json
{
    "data": {
        "success": true,
        "message": "管理员角色已同步",
        "user": {
            "id": "123456789",
            "email": "admin@example.com",
            "role": "admin"
        }
    }
}
```

### SSO 提供商管理 API

> 上游 `/api/auth/sso/register` 等自助端点已通过 `disabledPaths` 关闭，提供商只能由管理员通过本组接口维护。全部端点要求管理员会话，未登录返回 `401`，非管理员返回 `403`。

> **SSO 登录角色映射（SF-03）**：默认 `SSO_ADMIN_ATTRIBUTE_GRANT=disabled`，不按 IdP `department` / `jobTitle` 属性自动授予 `admin`，SSO 新用户一律 `member`；`allowlist` 模式需显式配置 `SSO_ADMIN_DEPARTMENT_ALLOWLIST` / `SSO_ADMIN_JOB_TITLE_ALLOWLIST`（精确匹配），`legacy` 仅作迁移过渡并在启动时告警。升级前依赖属性直授的部署须盘点并人工复核既有管理员，详见 [安全规范](../standards/security.md) 与 [SF-03 默认策略与开关契约](../design/governance/2026-12-25-sso-admin-attribute-grant.md)。

#### GET /api/admin/sso/providers

获取 SSO 提供商分页列表。响应中的 `clientSecret`、`oidcConfig.clientSecret` 与 `samlConfig.signingKey` 已打码为 `***`；创建 / 详情 / 更新三个入口同样走这套打码（见 [SSO 凭据脱敏](#sso-凭据脱敏)）。`user` 关系为完整用户实体（含角色、手机号等管理端可见字段），示例只截取常用字段。

**查询参数:**

-   `page`: 页码，0 基，默认 `0`
-   `limit`: 每页条数，默认 `10`
-   `search`: 按 `name` / `providerId` / `domain` / `issuer` 模糊匹配
-   `type`: `oidc` 或 `saml`
-   `enabled`: `true` 或 `false`
-   `sortField`: 排序字段，默认 `createdAt`
-   `sortOrder`: `ASC` / `DESC`（大小写均可），默认 `DESC`

**响应示例:**

```json
{
    "success": true,
    "data": [
        {
            "id": "123456789",
            "type": "oidc",
            "providerId": "corp-idp",
            "name": "Corp IdP",
            "description": "企业统一登录",
            "issuer": "https://idp.example.com",
            "domain": "example.com",
            "organizationId": "",
            "enabled": true,
            "userId": "987654321",
            "metadataUrl": "",
            "clientId": "client-id",
            "clientSecret": "***",
            "redirectUri": "https://auth.example.com/api/auth/sso/callback/corp-idp",
            "scopes": "openid,profile,email",
            "oidcConfig": "{\"clientId\":\"client-id\",\"clientSecret\":\"***\"}",
            "samlConfig": null,
            "additionalConfig": null,
            "createdAt": "2026-01-01T00:00:00.000Z",
            "updatedAt": "2026-01-01T00:00:00.000Z",
            "user": {
                "id": "987654321",
                "name": "管理员",
                "email": "admin@example.com"
            }
        }
    ],
    "total": 1
}
```

#### GET /api/admin/sso/providers/\{id\}

获取单个提供商详情，字段与列表项一致并包含 `user` 关系（完整用户实体）；敏感值同样打码。

**路径参数:**

-   `id`: 提供商记录 ID（不是 `providerId`）

**响应示例:**

```json
{
    "success": true,
    "data": {
        "id": "123456789",
        "providerId": "corp-idp",
        "type": "oidc",
        "enabled": true,
        "clientSecret": "***",
        "oidcConfig": "{\"clientId\":\"client-id\",\"clientSecret\":\"***\"}"
    }
}
```

**错误:**

-   `400`: `id` 缺失或非法；
-   `404`: 提供商不存在。

#### POST /api/admin/sso/providers

创建 SSO 提供商。`type` 为 `oidc` 时必须提供 `oidcConfig`，为 `saml` 时必须提供 `samlConfig`；`providerId` 重复时返回 `409`。

**请求体:**

```json
{
    "type": "oidc",
    "providerId": "corp-idp",
    "name": "Corp IdP",
    "description": "企业统一登录",
    "issuer": "https://idp.example.com",
    "domain": "example.com",
    "organizationId": "",
    "enabled": true,
    "clientId": "client-id",
    "clientSecret": "client-secret",
    "redirectUri": "https://auth.example.com/api/auth/sso/callback/corp-idp",
    "scopes": ["openid", "profile", "email"],
    "oidcConfig": {
        "clientId": "client-id",
        "clientSecret": "client-secret",
        "authorizationUrl": "https://idp.example.com/authorize",
        "tokenUrl": "https://idp.example.com/token",
        "userInfoUrl": "https://idp.example.com/userinfo"
    }
}
```

SAML 示例：

```json
{
    "type": "saml",
    "providerId": "corp-saml",
    "name": "Corp SAML",
    "issuer": "https://idp.example.com",
    "domain": "example.com",
    "samlConfig": {
        "entryPoint": "https://idp.example.com/sso",
        "cert": "-----BEGIN CERTIFICATE-----...",
        "issuer": "caomei-auth"
    }
}
```

**响应示例:**

```json
{
    "success": true,
    "data": {
        "id": "123456789",
        "providerId": "corp-idp",
        "type": "oidc",
        "enabled": true
    },
    "message": "SSO 提供商创建成功"
}
```

> 创建 / 更新响应与列表 / 详情同口径：`clientSecret`、`oidcConfig.clientSecret`、`samlConfig.signingKey` 一律打码为 `***`；其余字段（含 `id` / `providerId` / `type` / `enabled`）照常返回，调用方不应持久化凭据字段（见下方「SSO 凭据脱敏」）。

**错误:**

-   `400`: 参数校验失败或缺少对应 `type` 的配置；
-   `409`: `providerId` 已存在。

#### PUT /api/admin/sso/providers/\{id\}

更新提供商。请求体为创建字段的部分集合（`type` / `providerId` 不支持修改），仅传入需要变更的字段；`oidcConfig` / `samlConfig` / `additionalConfig` 会序列化为 JSON 字符串保存。

**请求体示例:**

```json
{
    "name": "Corp IdP (Renamed)",
    "enabled": false,
    "scopes": ["openid", "profile"]
}
```

**响应示例:**

```json
{
    "success": true,
    "data": {
        "id": "123456789",
        "providerId": "corp-idp",
        "name": "Corp IdP (Renamed)",
        "enabled": false
    },
    "message": "SSO 提供商更新成功"
}
```

**错误:**

-   `400`: `id` 缺失或参数校验失败；
-   `404`: 提供商不存在。

#### DELETE /api/admin/sso/providers/\{id\}

删除提供商。删除不会级联清理 `account` 表中已建立的账号链接；需要彻底清理时按 [SSO 配置排查](#sso-配置排查) 的流程处理。

**响应示例:**

```json
{
    "success": true,
    "message": "SSO 提供商删除成功"
}
```

**错误:**

-   `400`: `id` 缺失或非法；
-   `404`: 提供商不存在。

#### SSO 凭据脱敏

四个端点的响应共用同一脱敏实现 `server/utils/sso-provider-view.ts`，避免出现「读已打码、写回明文」的两套口径：

- **打码字段**：实体 `clientSecret`、`oidcConfig`（JSON 字符串）内的 `clientSecret`、`samlConfig`（JSON 字符串）内的 `signingKey`，统一替换为 `***`。
- **保留字段**：`id` / `providerId` / `type` / `enabled` / `clientId` 等非敏感字段，以及列表 / 详情的 `user` 关系；`oidcConfig` / `samlConfig` 仍以 JSON 字符串返回，前端解析逻辑无需改动。
- **存储不变**：脱敏只作用于响应，实体仍保存完整凭据；完整值只在服务端内部链路读取。
- **失败关闭**：配置不是合法 JSON、或不是对象形态时，整段返回 `***`（不抛错）；前端解析失败会回落到默认值，避免以「容错」名义回显可能夹带的明文。

### SSO 配置排查

#### GET /api/admin/sso/audit

只读接口，用于排查历史遗留的恶意 SSO 提供商（GHSA-785j-54p4-vxw9）。返回所有者缺失或所有者不是管理员的提供商，以及指向这些提供商的账号链接。

**响应示例:**

```json
{
    "success": true,
    "data": {
        "totalProviders": 12,
        "suspiciousProviders": [
            {
                "id": "123456789",
                "providerId": "untrusted-idp",
                "name": "Untrusted IdP",
                "domain": "example.com",
                "issuer": "https://idp.example.com",
                "userId": "987654321",
                "enabled": true,
                "createdAt": "2026-01-01T00:00:00.000Z"
            }
        ],
        "suspiciousAccounts": [
            {
                "id": "555555555",
                "userId": "111111111",
                "providerId": "untrusted-idp",
                "accountId": "attacker-controlled-sub",
                "createdAt": "2026-01-01T00:00:00.000Z"
            }
        ]
    }
}
```

响应中不包含 `clientSecret`、`oidcConfig` 等敏感字段。确认后先通过 `DELETE /api/admin/sso/providers/{id}` 删除可疑提供商，再清理 `account` 表中对应 `providerId` 的链接；删除提供商不会级联删除账号链接。完整清理流程与 `trustEmailVerified` 的使用前提见 [安全规范 - 第三方认证插件端点](../standards/security.md#11-第三方认证插件端点-third-party-auth-plugin-endpoints)。

## 错误处理

所有管理员 API 都遵循统一的错误响应格式：

```json
{
    "error": {
        "code": "PERMISSION_DENIED",
        "message": "您没有权限执行此操作",
        "details": {
            "requiredRole": "admin",
            "userRole": "user"
        }
    }
}
```

### 常见错误代码

-   `UNAUTHORIZED`: 未认证或令牌无效
-   `PERMISSION_DENIED`: 权限不足
-   `USER_NOT_FOUND`: 用户不存在
-   `INVALID_INPUT`: 输入参数无效
-   `OPERATION_FAILED`: 操作失败

## 安全注意事项

1. **权限验证**: 每个 API 调用都会验证用户的管理员权限
2. **操作日志**: 所有管理员操作都会被记录到审计日志中
3. **敏感信息**: 响应中不包含密码等敏感信息
4. **限流**: 管理员 API 有独立的限流设置

## 使用示例

### better-auth 客户端示例

```javascript
import { authClient } from "@/lib/auth-client";

// 获取用户列表
const users = await authClient.admin.listUsers({
    query: {
        limit: 10,
        searchField: "email",
        searchValue: "@example.com",
    },
});

// 禁用用户
await authClient.admin.banUser({
    userId: "user123",
    banReason: "违规行为",
});

// 获取统计信息（自定义管理端点）
const stats = await $fetch("/api/admin/logs/stats");
```

### cURL 示例

```bash
# 获取用户列表
curl "https://auth.example.com/api/auth/admin/list-users?limit=10&searchField=email&searchValue=@example.com" \
  -H "Cookie: better-auth.session_token=<session-token>"

# 创建OAuth应用
curl -X POST https://auth.example.com/api/admin/oauth/applications \
  -H "Cookie: better-auth.session_token=<session-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "client_name": "新应用",
    "redirect_uris": ["https://myapp.com/callback"],
    "scope": "openid profile email"
  }'
```

通过这些管理员 API，您可以完全控制草梅 Auth 系统的用户、应用和设置。如需更多帮助，请查看 [最佳实践](../development/best-practices.md) 或 [故障排除指南](../usage/troubleshooting.md)。

## 注册控制

控制邮箱域名与手机号国家码的注册准入（阶段 6 M12/M13）。白名单非空时仅放行列内，黑名单命中即拒绝；规则变更 30 秒内生效。

### GET /api/admin/registration/rules

列出全部规则（按类型 / 模式 / 值排序）。

### POST /api/admin/registration/rules

新增规则。请求体：

```json
{
    "type": "email-domain",
    "mode": "deny",
    "value": "example.com",
    "enabled": true,
    "note": "内部域名禁止注册"
}
```

-   `type`：`email-domain`（域名，前导点表示后缀匹配，如 `.edu.cn`）或 `phone-country`（E.164 国家码前缀，如 `+86`）
-   `mode`：`allow` / `deny`
-   重复的 `type + mode + value` 返回 409。

### PUT /api/admin/registration/rules/:id

更新 `type` / `mode` / `value` / `enabled` / `note` 的任意子集。

### DELETE /api/admin/registration/rules/:id

删除规则。
