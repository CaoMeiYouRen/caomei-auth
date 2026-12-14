# 快速开始：应用接入

本指南帮助你在 5 分钟内把应用接入草梅 Auth（OAuth2.0 授权码流程）。若你要自托管草梅 Auth 本身，请先看 [README](https://github.com/CaoMeiYouRen/caomei-auth#readme) 或 [部署指南](../deployment/)。

> [!WARNING]
>
> 以下步骤在一个已部署并完成登录配置的草梅 Auth 实例上操作。

## 第一步：创建应用

1. 登录草梅 Auth 管理后台
2. 进入管理后台的 **应用管理** 页面（`/admin/oauth/applications`）
3. 点击“创建应用”按钮
4. 填写应用信息：
    - **应用名称**：您的应用名称
    - **应用描述**：简要描述您的应用
    - **重定向 URL**：用户授权后的回调 URL
    - **认证方式**：纯前端 / 移动端选 `none`（公开客户端），能保守密钥的服务端应用选 `client_secret_basic`
    - **授权类型**：勾选 `authorization_code`（需要刷新令牌时再勾 `refresh_token`）
    - **要求 PKCE 校验**：保持开启（公开客户端由服务端强制）

5. 创建成功后，记录以下信息：
    - `Client ID`：您的应用标识
    - `Client Secret`：您的应用密钥（仅在创建时返回一次，请妥善保管；公共客户端不需要）

## 第二步：走完授权码流程

### 1. 引导用户授权

生成 PKCE 校验码，并把用户重定向到授权端点：

```javascript
const base64url = (bytes) => btoa(String.fromCharCode(...bytes))
  .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

// S256 PKCE：verifier 留在客户端，challenge 发给授权端点
const codeVerifier = base64url(crypto.getRandomValues(new Uint8Array(32)))
const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier))
const codeChallenge = base64url(new Uint8Array(digest))
const state = base64url(crypto.getRandomValues(new Uint8Array(16)))
sessionStorage.setItem('pkce_verifier', codeVerifier)
sessionStorage.setItem('oauth_state', state)

const authUrl = `https://auth.example.com/api/auth/oauth2/authorize?` +
  `client_id=YOUR_CLIENT_ID&` +
  `response_type=code&` +
  `redirect_uri=${encodeURIComponent('YOUR_REDIRECT_URI')}&` +
  `scope=openid profile email&` +
  `state=${state}&` +
  `code_challenge=${codeChallenge}&` +
  `code_challenge_method=S256`;

window.location.href = authUrl;
```

`state` 与 `code_verifier` 必须是不可预测的随机值，回调时逐字比对 / 回传；`code_challenge` 是 `code_verifier` 的 SHA-256（base64url）。

### 2. 处理授权回调

用户授权后，会跳转到您的回调地址，并携带授权码：

```javascript
// 在您的回调页面中获取授权码
const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');
const state = urlParams.get('state');

// 验证 state 参数（防止 CSRF 攻击）
const savedState = sessionStorage.getItem('oauth_state');
if (!savedState || state !== savedState) {
  throw new Error('Invalid state parameter');
}
```

### 3. 交换访问令牌

使用授权码和 `code_verifier` 换取访问令牌（机密客户端还需带上 `client_secret`，且这一步应在服务端完成）：

```javascript
const response = await fetch('https://auth.example.com/api/auth/oauth2/token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: 'YOUR_CLIENT_ID',
    client_secret: 'YOUR_CLIENT_SECRET', // 公开客户端删除此行
    code: code,
    redirect_uri: 'YOUR_REDIRECT_URI',
    code_verifier: sessionStorage.getItem('pkce_verifier'),
  }),
});

const tokenData = await response.json();
const accessToken = tokenData.access_token;
```

### 4. 获取用户信息

使用访问令牌获取用户信息：

```javascript
const userResponse = await fetch('https://auth.example.com/api/auth/oauth2/userinfo', {
  headers: {
    'Authorization': `Bearer ${accessToken}`,
  },
});

const userInfo = await userResponse.json();
console.log('用户信息:', userInfo);
```

## 第三步：配置环境变量

在您的应用中配置以下环境变量：

```bash
# OAuth 配置
OAUTH_CLIENT_ID=your_client_id_here
OAUTH_CLIENT_SECRET=your_client_secret_here
OAUTH_REDIRECT_URI=https://yourapp.com/auth/callback

# 草梅 Auth 服务地址
AUTH_BASE_URL=https://auth.example.com
```

只持有 `Client ID` 的公共客户端（纯前端 SPA、移动应用）不需要 `OAUTH_CLIENT_SECRET`。

## 完整示例

不依赖框架的单文件实现（登录、回调、换取令牌、拉取用户信息）见 [应用集成：完整 HTML 示例](./app-integration.md#完整-html-示例单文件)。

## 下一步

1. [配置更多登录方式](/docs/login-config/) - 添加社交媒体登录
2. [用户管理](./user-management.md#两步验证) - 查看角色、修改密码与安全选项
3. [查看 API 文档](/docs/api/) - 了解更多 API 功能
4. [最佳实践](/docs/development/best-practices) - 安全和性能优化

## 遇到问题？

如果您在集成过程中遇到问题：

- 查看 [常见问题](./faq)
- 查看 [故障排除指南](./troubleshooting)
- 联系技术支持
