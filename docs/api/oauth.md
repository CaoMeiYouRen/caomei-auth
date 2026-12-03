# OAuth 2.0 / OIDC API

草梅 Auth 提供标准的 OAuth 2.0 和 OpenID Connect (OIDC) API，支持应用管理、授权流程、令牌管理等功能。

## 基础信息

-   **API 基础地址**: `https://auth.example.com/api`
-   **支持协议**: OAuth 2.0、OpenID Connect 1.0
-   **支持流程**: Authorization Code Flow
-   **数据格式**: JSON / application/x-www-form-urlencoded
-   **字符编码**: UTF-8

## 参数校验

应用管理相关接口的路径参数与查询参数由 Zod Schema 校验（规则见 [Zod 迁移计划](../archive/zod-migration.md)）：

-   `GET /api/oauth/client/{client_id}`：`client_id` 必须为非空字符串，缺失或为空返回 400；
-   `GET /api/admin/oauth/applications`：`page` / `limit` 只接受非负整数（字符串形式同样接受），`sortOrder` 只接受 `ASC` / `DESC`；
-   参数不合法时返回 400，`message` 为首条校验错误（如 `ID 不能为空`、`必须是数字`）。

## Discovery 端点

### GET /.well-known/openid-configuration

获取 OpenID Connect 配置信息。

#### 响应示例

```json
{
    "issuer": "https://auth.example.com",
    "authorization_endpoint": "https://auth.example.com/api/auth/oauth2/authorize",
    "token_endpoint": "https://auth.example.com/api/auth/oauth2/token",
    "userinfo_endpoint": "https://auth.example.com/api/auth/oauth2/userinfo",
    "jwks_uri": "https://auth.example.com/api/auth/jwks",
    "response_types_supported": ["code"],
    "grant_types_supported": ["authorization_code", "refresh_token"],
    "subject_types_supported": ["public"],
    "id_token_signing_alg_values_supported": ["RS256"],
    "scopes_supported": ["openid", "profile", "email"],
    "token_endpoint_auth_methods_supported": [
        "client_secret_basic",
        "client_secret_post",
        "none"
    ]
}
```

## OAuth 2.0 核心端点

### 授权端点

#### GET /auth/oauth2/authorize

启动 OAuth 2.0 授权流程，重定向用户到授权页面。

##### 授权请求参数

| 授权参数                | 类型   | 必需 | 描述                                |
| ----------------------- | ------ | ---- | ----------------------------------- |
| `client_id`             | string | 是   | 客户端 ID                           |
| `response_type`         | string | 是   | 响应类型，固定为 `code`             |
| `redirect_uri`          | string | 是   | 重定向 URI，必须与注册时的 URI 匹配 |
| `scope`                 | string | 否   | 请求的权限范围，多个用空格分隔      |
| `state`                 | string | 推荐 | 状态参数，用于防止 CSRF 攻击        |
| `code_challenge`        | string | 视客户端 | PKCE 挑战码（客户端开启 `requirePKCE` 时必需） |
| `code_challenge_method` | string | 视客户端 | PKCE 挑战方法，`S256`（与上一行同开同关） |

##### PKCE 支持情况

- 管理端创建 / 编辑应用时可勾选「要求 PKCE」：新建机密客户端默认开启（与 better-auth 1.7 的安全默认一致），管理员可显式关闭以兼容旧接入方；公开客户端（`token_endpoint_auth_method: none`）与申请 `offline_access` 的请求由上游无条件强制 PKCE，不受该开关影响。
- 存量客户端不回溯改写：库里已有的 `requirePKCE` 值保持不变，只有在编辑时显式提交才会改变。
- 提供方未要求 PKCE 时仍可携带 `code_challenge`（`S256`），由上游按标准校验。

##### 本地联调（http 回环回调）

better-auth 1.7.20 拒绝对 `web` 类型客户端使用 `http` 回环回调（`http://127.0.0.1:*` / `http://localhost:*`），请求直接返回 `invalid_request`；生产环境的 `https` 回调不受影响。本地联调的可行方式：

- 以 `native` 类型客户端 + PKCE 走授权码流程（上游对 native 放开 http 回环）；
- 或使用非回环的 `https` 域名（如本机反代 + 受信证书）作为回调地址。具体配置示例见 [本地 HTTPS 联调](../deployment/local-https.md)。

`allowInsecureRedirectUri`（开发环境放宽回环限制）属于部署侧安全取舍，本项目默认不开启；是否在开发环境启用待维护者评估后另行决定，本文档不做推荐。

##### 示例请求

```
GET /api/auth/oauth2/authorize?client_id=your_client_id&response_type=code&redirect_uri=https://yourapp.com/callback&scope=openid%20profile%20email&state=random_state_string
```

##### 成功响应

用户授权后，将重定向到指定的 `redirect_uri`：

```
https://yourapp.com/callback?code=authorization_code&state=random_state_string
```

### 令牌端点

#### POST /auth/oauth2/token

使用授权码交换访问令牌。

##### 令牌请求参数 (application/x-www-form-urlencoded)

| 令牌参数        | 类型   | 必需 | 描述                                              |
| --------------- | ------ | ---- | ------------------------------------------------- |
| `grant_type`    | string | 是   | 授权类型，`authorization_code` 或 `refresh_token` |
| `client_id`     | string | 是   | OAuth 客户端 ID                                   |
| `client_secret` | string | 否\* | 客户端密钥（依赖认证方式）                        |
| `code`          | string | 否\* | 授权码（授权码流程时必需）                        |
| `redirect_uri`  | string | 否\* | 重定向 URI（授权码流程时必需）                    |
| `refresh_token` | string | 否\* | 刷新令牌（刷新令牌流程时必需）                    |

\*根据授权类型和客户端认证方式，某些参数为必需。

##### 授权码流程示例

```bash
curl -X POST https://auth.example.com/api/auth/oauth2/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "client_id=your_client_id" \
  -d "client_secret=your_client_secret" \
  -d "code=authorization_code" \
  -d "redirect_uri=https://yourapp.com/callback"
```

##### 刷新令牌流程示例

```bash
curl -X POST https://auth.example.com/api/auth/oauth2/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=refresh_token" \
  -d "client_id=your_client_id" \
  -d "client_secret=your_client_secret" \
  -d "refresh_token=your_refresh_token"
```

##### 响应示例

**成功响应 (200 OK)**

```json
{
    "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer",
    "expires_in": 3600,
    "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "scope": "openid profile email",
    "id_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 用户信息端点

#### GET /auth/oauth2/userinfo

使用访问令牌获取用户信息。

##### 请求头

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

##### 响应示例

**成功响应 (200 OK)**

```json
{
    "sub": "123456",
    "name": "用户名",
    "given_name": "名",
    "family_name": "姓",
    "nickname": "昵称",
    "preferred_username": "username",
    "profile": "https://example.com/profile",
    "picture": "https://example.com/avatar.jpg",
    "website": "https://example.com",
    "email": "user@example.com",
    "email_verified": true,
    "gender": "male",
    "birthdate": "1990-01-01",
    "zoneinfo": "Asia/Shanghai",
    "locale": "zh-CN",
    "updated_at": 1672531200
}
```

### JWKS 端点

#### GET /auth/jwks

获取用于验证 JWT 令牌的公钥集合。

##### 响应示例

```json
{
    "keys": [
        {
            "kty": "RSA",
            "use": "sig",
            "key_ops": ["verify"],
            "alg": "RS256",
            "kid": "key_id_1",
            "n": "base64_encoded_modulus",
            "e": "AQAB"
        }
    ]
}
```

## 动态客户端注册（已关闭）

本项目**不开放** RFC 7591 动态客户端注册，`/api/auth/oauth2/register` 对所有人返回 `403 access_denied`，
Discovery 元数据中也不再包含 `registration_endpoint`。

OAuth 应用统一由管理员在管理后台创建：

-   管理后台：**应用管理 → 创建应用**
-   管理 API：`POST /api/admin/oauth/applications`（字段与响应见 [管理 API 文档](./admin.md#创建-oauth-应用)）

创建后可获得 `client_id` 与 `client_secret`，后续授权流程与普通 OAuth 客户端一致。
**`client_secret` 仅在创建时返回一次**，之后无法再次查看，请立即保存。

`redirect_uris` 中的地址必须能被 `new URL` 解析、不是 `javascript:` / `data:` 等可执行协议，且**不得包含 `#` 片段**（RFC 6749 §3.1.2；GitHub 也自 2027-02-01 起拒绝带 fragment 的回调地址）。native 应用的自定义 scheme（如 `com.example.app:/callback`）可以注册。

历史注册的带 `#` 地址不会被自动改写：授权端点会因 `redirect_uri` 无法匹配已注册值而拒绝（`invalid_redirect`），这类客户端实际已无法完成授权；管理员下一次编辑应用时也必须先删除该地址才能保存。建议盘点 `oauth_client.redirect_uris` 中仍含 `#` 的应用，清理数据并通知客户端改用不带 fragment 的回调地址。

已通过动态客户端注册创建的历史客户端仍保留在 `oauth_client` 表中并可继续使用，本次仅关闭新增入口。

> 安全说明：该端点过去只校验登录态，管理员门禁又可能被点段路径绕过（GHSA-2r7m-492j-p8xm），
> 因此改为彻底关闭，并在 `server/middleware/2-auth.ts` 保留基于归一化路径的管理员校验作为纵深防御。

## 应用管理 API

### 获取应用列表

#### GET /api/admin/oauth/applications

获取所有 OAuth 应用。需要管理员权限。

##### 响应示例

```json
{
    "status": 200,
    "success": true,
    "total": 1,
    "data": [
        {
            "id": "app_123",
            "clientId": "client_123",
            "name": "我的应用",
            "description": "应用描述",
            "redirectURLs": ["https://myapp.com/callback"],
            "clientUri": "https://myapp.com",
            "logoUri": "https://myapp.com/logo.png",
            "scope": "openid profile email",
            "disabled": false,
            "createdAt": "2024-01-01T00:00:00Z",
            "updatedAt": "2024-01-01T00:00:00Z"
        }
    ]
}
```

### 获取应用详情

#### GET /api/oauth/client/\{client_id\}

获取指定应用的公开信息（不包含敏感信息）。

##### 响应示例

```json
{
    "status": 200,
    "success": true,
    "data": {
        "id": "app_123",
        "clientId": "client_123",
        "name": "我的应用",
        "description": "应用描述",
        "clientUri": "https://myapp.com",
        "logoUri": "https://myapp.com/logo.png",
        "scope": "openid profile email",
        "tosUri": "https://myapp.com/terms",
        "policyUri": "https://myapp.com/privacy",
        "type": "web"
    }
}
```

### 更新应用

#### PUT /api/admin/oauth/applications/`{id}`

更新指定的 OAuth 应用信息。需要管理员权限。

##### 请求参数

```json
{
    "client_name": "更新的应用名称",
    "description": "更新的描述",
    "redirect_uris": ["https://myapp.com/new-callback"],
    "client_uri": "https://myapp.com",
    "logo_uri": "https://myapp.com/new-logo.png",
    "scope": "openid profile email",
    "disabled": false
}
```

### 删除应用

#### DELETE /api/admin/oauth/applications/`{id}`

删除指定的 OAuth 应用。需要管理员权限。

##### 响应示例

```json
{
    "status": 200,
    "success": true,
    "message": "删除成功",
    "data": null
}
```

## 用户授权管理

### 获取已授权应用

#### GET /api/oauth/consents

获取当前用户授权的所有应用列表。

##### 响应示例

```json
{
    "status": 200,
    "success": true,
    "data": [
        {
            "id": "consent_123",
            "clientId": "client_123",
            "consentedAt": "2024-01-01T00:00:00Z",
            "scopes": ["openid", "profile", "email"],
            "application": {
                "name": "我的应用",
                "description": "应用描述",
                "logoUri": "https://myapp.com/logo.png",
                "clientUri": "https://myapp.com",
                "tosUri": "https://myapp.com/terms",
                "policyUri": "https://myapp.com/privacy"
            }
        }
    ]
}
```

### 撤销应用授权

#### POST /api/oauth/revoke-consent

撤销对指定应用的授权。

##### 请求参数

```json
{
    "clientId": "client_123"
}
```

##### 响应示例

```json
{
    "status": 200,
    "success": true,
    "message": "成功撤销授权",
    "data": null
}
```

## 支持的权限范围 (Scopes)

| 权限范围         | 描述                               |
| ---------------- | ---------------------------------- |
| `openid`         | 基本身份信息，启用 OpenID Connect  |
| `profile`        | 用户基本资料（姓名、昵称、头像等） |
| `email`          | 用户邮箱地址                       |
| `phone`          | 用户手机号码（当前不支持）         |
| `address`        | 用户地址信息（当前不支持）         |
| `offline_access` | 离线访问权限，可获取刷新令牌       |

## 错误响应

### 授权错误

授权端点的错误会通过重定向返回：

```
https://yourapp.com/callback?error=invalid_request&error_description=Invalid%20client_id&state=random_state_string
```

### API 错误

API 端点的错误以 JSON 格式返回：

```json
{
    "error": "invalid_client",
    "error_description": "Client authentication failed"
}
```

### 常见错误代码

| 错误类型                    | 描述                   |
| --------------------------- | ---------------------- |
| `invalid_request`           | 请求参数无效           |
| `unauthorized_client`       | 客户端未被授权         |
| `access_denied`             | 用户拒绝授权，或端点已被关闭 |
| `unsupported_response_type` | 不支持的响应类型       |
| `invalid_scope`             | 无效的权限范围         |
| `server_error`              | 服务器内部错误         |
| `temporarily_unavailable`   | 服务暂时不可用         |
| `invalid_client`            | 客户端认证失败         |
| `invalid_grant`             | 无效的授权码或刷新令牌 |
| `unsupported_grant_type`    | 不支持的授权类型       |

## 最佳实践

### 安全建议

1. **使用 HTTPS**: 所有生产环境必须使用 HTTPS
2. **状态参数**: 始终使用 `state` 参数防止 CSRF 攻击
3. **短期令牌**: 访问令牌应设置较短的有效期
4. **安全存储**: 客户端密钥和刷新令牌需要安全存储
5. **权限最小化**: 只请求必要的权限范围

### 性能优化

1. **令牌缓存**: 缓存访问令牌直到过期
2. **并发限制**: 避免同时发起多个令牌请求
3. **错误重试**: 实现适当的错误重试机制

## 示例集成代码

### 完整的授权流程 (JavaScript)

```javascript
class OAuthClient {
    constructor(clientId, clientSecret, redirectUri, baseUrl) {
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.redirectUri = redirectUri;
        this.baseUrl = baseUrl;
    }

    // 生成授权URL
    getAuthorizationUrl(scopes = ["openid", "profile", "email"], state = null) {
        const params = new URLSearchParams({
            client_id: this.clientId,
            response_type: "code",
            redirect_uri: this.redirectUri,
            scope: scopes.join(" "),
            state: state || this.generateRandomString(32),
        });

        return `${this.baseUrl}/api/auth/oauth2/authorize?${params.toString()}`;
    }

    // 交换访问令牌
    async exchangeCodeForTokens(code, state) {
        const response = await fetch(`${this.baseUrl}/api/auth/oauth2/token`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                grant_type: "authorization_code",
                client_id: this.clientId,
                client_secret: this.clientSecret,
                code: code,
                redirect_uri: this.redirectUri,
            }),
        });

        if (!response.ok) {
            throw new Error(`Token exchange failed: ${response.statusText}`);
        }

        return await response.json();
    }

    // 刷新令牌
    async refreshTokens(refreshToken) {
        const response = await fetch(`${this.baseUrl}/api/auth/oauth2/token`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                grant_type: "refresh_token",
                client_id: this.clientId,
                client_secret: this.clientSecret,
                refresh_token: refreshToken,
            }),
        });

        if (!response.ok) {
            throw new Error(`Token refresh failed: ${response.statusText}`);
        }

        return await response.json();
    }

    // 获取用户信息
    async getUserInfo(accessToken) {
        const response = await fetch(
            `${this.baseUrl}/api/auth/oauth2/userinfo`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error(`Get user info failed: ${response.statusText}`);
        }

        return await response.json();
    }

    // 生成随机字符串
    generateRandomString(length) {
        const chars =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let result = "";
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
}

// 使用示例
const client = new OAuthClient(
    "your_client_id",
    "your_client_secret",
    "https://yourapp.com/callback",
    "https://auth.example.com"
);

// 1. 重定向到授权页面
const authUrl = client.getAuthorizationUrl();
window.location.href = authUrl;

// 2. 在回调页面处理授权码
const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get("code");
const state = urlParams.get("state");

if (code) {
    try {
        // 交换令牌
        const tokens = await client.exchangeCodeForTokens(code, state);
        console.log("Access Token:", tokens.access_token);

        // 获取用户信息
        const userInfo = await client.getUserInfo(tokens.access_token);
        console.log("User Info:", userInfo);

        // 保存令牌（注意安全存储）
        localStorage.setItem("access_token", tokens.access_token);
        localStorage.setItem("refresh_token", tokens.refresh_token);
    } catch (error) {
        console.error("OAuth flow failed:", error);
    }
}
```
