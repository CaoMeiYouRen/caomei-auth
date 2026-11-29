# 本地 HTTPS 联调（OAuth web 客户端）

> **适用场景：仅本地开发。** 本页给出的配置只用于在开发机上调试 OAuth 授权码流程，不得用于生产环境。

## 为什么需要

better-auth 1.7.20 拒绝对 `web` 类型客户端使用 `http` 回环回调（`http://127.0.0.1:*` / `http://localhost:*`），请求会直接返回 `invalid_request`；生产环境的 `https` 回调不受影响。因此本地联调有两条可行路径：

1. **native 客户端 + PKCE**：上游对 native 类型放开 http 回环，配置最少（见 [OAuth API 文档](../api/oauth.md)）。
2. **本地 https 域名**：用受信证书把开发机映射成一个 https 域名，继续用 `web` 类型客户端（本页）。

项目默认不开启 `allowInsecureRedirectUri`（见 [安全规范 §5.2](../standards/security.md)），所以「本地 https 域名」是不降低安全口径的做法。

## 方案一：Caddy 反向代理（推荐）

Caddy 会自动签发并信任本地证书（`caddy trust`），不需要手工生成证书。

```caddyfile
# Caddyfile —— 仅本地开发使用
auth.localhost {
    reverse_proxy 127.0.0.1:3000
}
```

```bash
caddy trust          # 把 Caddy 本地根证书装进系统信任库（一次即可）
caddy run            # 前台运行，默认读取同目录 Caddyfile
```

然后在管理端把应用的 Redirect URI 配成 `https://auth.localhost/callback`（具体路径按你的联调页面），并用 `https://auth.localhost` 访问应用。

## 方案二：自签证书 + 反向代理

适合无法使用 Caddy 的环境（如内网机器）。

```bash
# 1. 生成自签证书（含 SAN，避免浏览器整站报错）
openssl req -x509 -newkey rsa:2048 -sha256 -days 365 -nodes \
  -keyout local-key.pem -out local-cert.pem \
  -subj "/CN=auth.local" \
  -addext "subjectAltName=DNS:auth.local"

# 2. 信任证书（各系统命令不同；macOS 示例）
sudo security add-trusted-cert -d -r trustRoot \
  -k /Library/Keychains/System.keychain local-cert.pem
```

把 `auth.local` 指到本机（`/etc/hosts`），再用 Nginx 或 Caddy 以该证书反代到 `127.0.0.1:3000`；采用本方案时，下文表格里的 `NUXT_PUBLIC_AUTH_BASE_URL` 与 Redirect URI 都要写成 `https://auth.local`（与方案一的主机名保持一致，二选一，不要混用）。

## 需要同步修改的配置

| 位置 | 项 | 说明 |
| :--- | :--- | :--- |
| 环境变量 | `NUXT_PUBLIC_AUTH_BASE_URL` | 改为 `https://auth.localhost`，否则 OAuth 发现文档与回调拼出的地址仍是 http（应用只读取该变量；`NUXT_PUBLIC_SITE_URL` 仅视觉测试使用，运行期不消费） |
| 管理端 | 应用的 Redirect URI | 必须与上面改后的地址一致，否则 `redirect_uri` 校验失败 |
| 浏览器 | 信任本地证书 | 未信任时授权页的 fetch / 回调都会被拦截 |

## 与 `allowInsecureRedirectUri` 的关系

`allowInsecureRedirectUri` 可以让 `web` 客户端在本地直接使用 `http` 回环地址，但它是**部署级开关**：一旦随配置进入生产，会让所有客户端都能用不安全的回调地址。项目因此默认关闭，是否在开发环境启用需维护者单独评估后决定（见 [安全规范 §5.2](../standards/security.md) 的 OAuth 条目）。

## 排查

- **`invalid_request` 且回调是 http 回环**：说明仍在用 `web` 客户端 + http 回环，按本页改用 https 域名或 native 客户端。
- **证书不受信**：先确认 `caddy trust` 或系统信任库已包含该证书；无痕窗口可避免缓存旧证书。
- **回调 404**：检查 `NUXT_PUBLIC_AUTH_BASE_URL` 与 Redirect URI 是否都改成了同一个 https 域名（`auth.localhost` 与 `auth.local` 不要混用）。
