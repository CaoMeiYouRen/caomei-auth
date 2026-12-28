# API 文档

草梅 Auth 的对外 API 由两部分组成：

-   **better-auth 端点**：挂载在 `/api/auth/*`，覆盖登录、注册、会话、社交登录、两步验证、管理员用户管理与 OAuth/OIDC 等能力。
-   **项目自定义端点**：位于 `/api/admin/*`、`/api/security/*`、`/api/oauth/*`、`/api/file/*` 等，补充管理后台、安全设置与文件上传等业务能力。

具体端点见各子页面。

## 基础信息

-   **基础 URL**: `https://your-domain.com/api`
-   **认证方式**: better-auth Session Cookie（管理端与自助接口）；OAuth/OIDC 资源端点使用 Bearer access token
-   **响应格式**: JSON
-   **字符编码**: UTF-8

## API 概览

### [认证 API](./authentication)

登录、注册、验证码、会话与社交登录等 better-auth 端点。

### [OAuth API](./oauth)

OAuth 2.0 / OIDC 授权服务器端点，支持第三方应用接入。

### [用户管理 API](./users)

管理员用户管理端点（better-auth admin 插件）。

### [管理员 API](./admin)

项目自定义的管理后台端点：登录事件、日志、OAuth 应用、SSO 与注册规则。

### [文件上传 API](./file)

头像与文件上传端点。

## 通用规范

### 请求头

Session Cookie：

```http
Content-Type: application/json
Cookie: better-auth.session_token=<session-token>
```

OAuth/OIDC 资源端点：

```http
Content-Type: application/json
Authorization: Bearer <access-token>
```

> HTTPS 部署下，better-auth 会话 Cookie 可能带 `__Secure-` 前缀。

### 响应格式

响应结构由具体端点决定：

-   better-auth 端点返回 better-auth 定义的结构（例如 `{ user, session }`、`{ users, total }`），错误使用 `{ code, message }`。
-   项目自定义端点通常返回 `{ status, success, message?, data? }`；文件上传返回 `{ status, success, url }`。

请以各端点文档与实际响应的字段为准，不要假设所有接口共享同一层包装。

### 接口暴露面最小化

- `GET /api` 默认不返回构建版本号（`data` 为空对象）；仅当显式设置 `API_EXPOSE_VERSION=true` 时返回 `data.version`。
- `GET /api/social/providers` 默认只返回已启用渠道；`includeDisabled=true` 仅对非匿名有效登录会话生效（个人中心场景；匿名插件会话视为未登录），匿名请求会忽略该参数；显式设置 `SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED=true` 可恢复匿名枚举旧行为（不推荐）。

### 状态码

| 状态码 | 含义                  | 说明                     |
| ------ | --------------------- | ------------------------ |
| 200    | OK                    | 请求成功                 |
| 201    | Created               | 资源创建成功             |
| 400    | Bad Request           | 请求参数错误             |
| 401    | Unauthorized          | 未登录或会话失效         |
| 403    | Forbidden             | 权限不足                 |
| 404    | Not Found             | 资源不存在               |
| 409    | Conflict              | 资源冲突（如邮箱已占用） |
| 429    | Too Many Requests     | 请求频率超限             |
| 500    | Internal Server Error | 服务器内部错误           |

## 认证机制

### Session Cookie

浏览器与同源管理端默认使用 better-auth 会话 Cookie：

```http
GET /api/auth/get-session
Cookie: better-auth.session_token=<session-token>
```

### OAuth 访问令牌

第三方应用通过 OAuth 2.0 获取访问令牌后，调用 OIDC 资源端点：

```http
GET /api/auth/oauth2/userinfo
Authorization: Bearer <access-token>
```

普通业务接口不校验 OAuth 访问令牌，仍以 Session Cookie 为准。

## 限流规则

限流由 better-auth `rateLimit` 与项目自定义 `rateLimit` 共同实现（窗口默认 60 秒）：

-   **默认端点**: 60 次/分钟
-   **敏感端点**: 3 次/分钟，覆盖登录、注册、邮箱/手机 OTP、魔术链接、忘记密码、重置密码、改邮箱、登出、两步验证与 OAuth2 端点
-   **会话查询**: `GET /api/auth/get-session` 10 次/分钟
-   **管理员端点**: `/api/auth/admin/*` 10 次/分钟
-   **文件上传**: 按环境变量配置的全局每日配额与单用户每日配额限制（见 [文件上传 API](./file)）

具体规则见 `lib/auth.ts` 与 `server/utils/rate-limit.ts`。

## 错误代码

错误码由具体端点决定，常见形式：

-   better-auth: `{ "code": "INVALID_EMAIL", "message": "..." }`
-   自定义端点: `{ "status": 400, "success": false, "message": "...", "data": null }`

常见错误码包括：

| 错误代码                    | 说明                         |
| --------------------------- | ---------------------------- |
| `INVALID_EMAIL`             | 邮箱格式错误                 |
| `INVALID_PHONE_NUMBER`      | 手机号格式错误               |
| `INVALID_PASSWORD`          | 密码错误                     |
| `SESSION_EXPIRED`           | 会话已过期                   |
| `BANNED_USER`               | 用户已被禁用                 |
| `FIELD_NOT_ALLOWED`         | 提交了不允许更新的字段       |
| `EMAIL_CAN_NOT_BE_UPDATED`  | 不允许通过该端点修改邮箱     |
| `PASSWORD_RESET_REQUIRED`   | 需要先完成强制密码重置       |
| `ADMIN_DIRECT_EDIT_FORBIDDEN` | 管理员不能直接修改邮箱或手机号 |

## 分页和排序

管理员用户列表由 better-auth `GET /api/auth/admin/list-users` 提供，分页参数放在查询字符串中：

```http
GET /api/auth/admin/list-users?limit=20&offset=0&sortBy=createdAt&sortDirection=desc
```

参数说明：

-   `limit`: 每页数量
-   `offset`: 跳过的记录数
-   `sortBy`: 排序字段
-   `sortDirection`: `asc` 或 `desc`

响应结构：

```json
{
    "users": [],
    "total": 100,
    "limit": 20,
    "offset": 0
}
```

## 过滤和搜索

同一端点支持查询字符串过滤与搜索：

```http
GET /api/auth/admin/list-users?filterField=role&filterOperator=eq&filterValue=user
GET /api/auth/admin/list-users?searchField=name&searchOperator=contains&searchValue=john
```

-   `searchField`: `email` 或 `name`
-   `searchOperator`: `contains`、`starts_with`、`ends_with`
-   `filterOperator`: 由 better-auth 的 where 操作符决定

## Webhook（计划中）

当前版本尚未实现 Webhook。用户创建、更新、删除与登录、登出等事件只写入审计日志与登录事件表，不会主动推送。

## 客户端接入

项目暂未发布官方 SDK。推荐：

-   浏览器 / Node.js：使用 better-auth 客户端（`createAuthClient`）。
-   服务端：直接使用本仓库导出的 `auth.api.*`。
-   其他语言：按本文档与 better-auth 官方文档调用标准 HTTP 端点。

## 开发工具

### API 调试

推荐使用以下工具进行 API 调试：

-   **Postman**: 图形化 API 测试工具
-   **curl**: 命令行 API 测试
-   **HTTPie**: 现代化命令行 HTTP 客户端

### 示例请求

```bash
# 邮箱 + 密码登录
curl -X POST https://your-domain.com/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password"
  }'

# 获取当前会话（需要携带登录返回的 Cookie）
curl https://your-domain.com/api/auth/get-session \
  -H "Cookie: better-auth.session_token=<session-token>"
```

## 版本控制

当前 API 未启用 URL 版本前缀，端点直接位于 `/api/...`。兼容性变更与废弃说明以仓库根目录的 `CHANGELOG.md` 与各端点文档为准。

## 最佳实践

### 客户端开发

1. **错误处理**: 优雅处理各种错误情况
2. **重试机制**: 对临时失败进行重试
3. **缓存策略**: 合理缓存 API 响应
4. **安全存储**: 妥善保存会话 Cookie，避免写入前端可读存储

### 性能优化

1. **批量请求**: 合并可并行的请求
2. **条件请求**: 使用 ETag 和 Last-Modified
3. **压缩传输**: 启用 gzip 压缩
4. **连接复用**: 使用 HTTP 连接池

## 常见问题

### Q: 如何处理 401 错误？

A: 401 表示未登录或会话失效，需要重新登录获取新的会话 Cookie。

### Q: API 调用频率限制是多少？

A: 不同类型的 API 有不同的限制，详见 [限流规则](#限流规则) 部分。

### Q: 如何获取 OAuth 应用凭据？

A: 在管理后台的 OAuth 应用页面创建应用，获取 `client_id` 与 `client_secret`；普通业务接口使用会话 Cookie，不需要 API 密钥。

### Q: 是否支持 GraphQL？

A: 当前版本只支持 REST API，GraphQL 支持在计划中。

## 更新日志

详见仓库根目录的 `CHANGELOG.md`。

## 技术支持

如果在使用 API 时遇到问题：

1. 查看相应的 API 文档
2. 检查错误代码和响应
3. 查看 [故障排除指南](/docs/usage/troubleshooting)
4. 在 GitHub 提交 Issue
