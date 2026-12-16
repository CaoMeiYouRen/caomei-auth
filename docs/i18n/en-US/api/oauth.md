# OAuth 2.0 / OIDC API

<!-- zh-source: docs/api/oauth.md -->

Caomei Auth provides standard OAuth 2.0 and OpenID Connect (OIDC) APIs, supporting application management, authorization flows, token management and more.

## Basic information

-   **API base URL**: `https://auth.example.com/api`
-   **Supported protocols**: OAuth 2.0, OpenID Connect 1.0
-   **Supported flow**: Authorization Code Flow
-   **Data format**: JSON / application/x-www-form-urlencoded
-   **Character encoding**: UTF-8

## Parameter validation

Path and query parameters of application management endpoints are validated by Zod schemas (see the [Zod migration plan](/docs/archive/zod-migration) (Chinese) for the rules):

-   `GET /api/oauth/client/{client_id}`: `client_id` must be a non-empty string; a missing or empty value returns 400;
-   `GET /api/admin/oauth/applications`: `page` / `limit` only accept non-negative integers (strings are also accepted), `sortOrder` only accepts `ASC` / `DESC`;
-   Invalid parameters return 400, and `message` is the first validation error (such as `ID 不能为空`, `必须是数字`).

## Discovery endpoint

### GET /.well-known/openid-configuration

Get the OpenID Connect configuration information.

#### Response example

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

## OAuth 2.0 core endpoints

### Authorization endpoint

#### GET /auth/oauth2/authorize

Start the OAuth 2.0 authorization flow and redirect the user to the authorization page.

##### Authorization request parameters

| Authorization parameter                | Type   | Required | Description                                |
| ----------------------- | ------ | ---- | ----------------------------------- |
| `client_id`             | string | Yes   | Client ID                           |
| `response_type`         | string | Yes   | Response type, fixed to `code`             |
| `redirect_uri`          | string | Yes   | Redirect URI; must match the URI registered at registration time |
| `scope`                 | string | No   | Requested scopes, separated by spaces      |
| `state`                 | string | Recommended | State parameter, used to prevent CSRF attacks        |
| `code_challenge`        | string | Depends on client | PKCE challenge (required when the client enables `requirePKCE`) |
| `code_challenge_method` | string | Depends on client | PKCE challenge method, `S256` (enabled together with the previous row) |

##### PKCE support

- Admin console creation / editing of applications allows checking "Require PKCE": new confidential clients have it enabled by default (matching better-auth 1.7 security defaults), and administrators can explicitly disable it for compatibility with legacy integrations; public clients (`token_endpoint_auth_method: none`) and requests for `offline_access` are unconditionally enforced by upstream to use PKCE and are not affected by this switch.
- Existing clients are not rewritten retroactively: the existing `requirePKCE` values in the database stay unchanged and only change when explicitly submitted during an edit.
- When the provider does not require PKCE, `code_challenge` (`S256`) can still be sent and is validated by upstream according to the standard.

##### Local debugging (http loopback callback)

better-auth 1.7.20 rejects `http` loopback callbacks (`http://127.0.0.1:*` / `http://localhost:*`) for `web` clients; the request returns `invalid_request` directly. Production `https` callbacks are unaffected. Feasible ways to debug locally:

- Use a `native` client + PKCE with the authorization code flow (upstream allows http loopback for native);
- Or use a non-loopback `https` domain (such as a local reverse proxy + trusted certificate) as the callback URL. See [Local HTTPS debugging](../deployment/local-https.md) for a configuration example.

`allowInsecureRedirectUri` (relaxing the loopback restriction in the development environment) is a deployment-side security trade-off and is disabled by default in this project; whether to enable it in development is left to the maintainer after evaluation and this document makes no recommendation.

##### Example request

```
GET /api/auth/oauth2/authorize?client_id=your_client_id&response_type=code&redirect_uri=https://yourapp.com/callback&scope=openid%20profile%20email&state=random_state_string
```

##### Success response

After the user authorizes, they are redirected to the specified `redirect_uri`:

```
https://yourapp.com/callback?code=authorization_code&state=random_state_string
```

### Token endpoint

#### POST /auth/oauth2/token

Exchange an authorization code for an access token.

##### Token request parameters (application/x-www-form-urlencoded)

| Token parameter        | Type   | Required | Description                                              |
| --------------- | ------ | ---- | ------------------------------------------------- |
| `grant_type`    | string | Yes   | Grant type, `authorization_code` or `refresh_token` |
| `client_id`     | string | Yes   | OAuth client ID                                   |
| `client_secret` | string | No\* | Client secret (depends on the authentication method)                        |
| `code`          | string | No\* | Authorization code (required for the authorization code flow)                        |
| `redirect_uri`  | string | No\* | Redirect URI (required for the authorization code flow)                        |
| `refresh_token` | string | No\* | Refresh token (required for the refresh token flow)                        |

\*Depending on the grant type and the client authentication method, some parameters are required.

##### Authorization code flow example

```bash
curl -X POST https://auth.example.com/api/auth/oauth2/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "client_id=your_client_id" \
  -d "client_secret=your_client_secret" \
  -d "code=authorization_code" \
  -d "redirect_uri=https://yourapp.com/callback"
```

##### Refresh token flow example

```bash
curl -X POST https://auth.example.com/api/auth/oauth2/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=refresh_token" \
  -d "client_id=your_client_id" \
  -d "client_secret=your_client_secret" \
  -d "refresh_token=your_refresh_token"
```

##### Response example

**Success response (200 OK)**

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

### Userinfo endpoint

#### GET /auth/oauth2/userinfo

Get user information with the access token.

##### Request headers

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

##### Response example

**Success response (200 OK)**

```json
{
    "sub": "123456",
    "name": "User Name",
    "given_name": "Given Name",
    "family_name": "Family Name",
    "nickname": "Nickname",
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

### JWKS endpoint

#### GET /auth/jwks

Get the public key set used to verify JWT tokens.

##### Response example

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

## Dynamic client registration (disabled)

This project does **not** open RFC 7591 dynamic client registration: `/api/auth/oauth2/register` returns `403 access_denied` to everyone, and the Discovery metadata no longer includes `registration_endpoint`.

OAuth applications are created uniformly by administrators in the admin console:

-   Admin console: **Application management → Create application**
-   Admin API: `POST /api/admin/oauth/applications` (see [Administrator API documentation](/docs/api/admin#创建-oauth-应用) (Chinese) for fields and responses)

After creation you receive `client_id` and `client_secret`, and the subsequent authorization flow works like any regular OAuth client.
**`client_secret` is returned only once at creation time** and cannot be viewed again afterwards; save it immediately.

Addresses in `redirect_uris` must be parseable by `new URL`, must not use executable protocols such as `javascript:` / `data:`, and **must not contain a `#` fragment** (RFC 6749 §3.1.2; GitHub also rejects callback URLs with fragments starting 2027-02-01). Custom schemes registered by native applications (such as `com.example.app:/callback`) are allowed.

Historically registered addresses with `#` are not rewritten automatically: the authorization endpoint rejects them (`invalid_redirect`) because `redirect_uri` cannot match the registered value, so such clients can no longer complete authorization; administrators must also delete the address before saving the next edit of the application. It is recommended to audit applications in `oauth_client.redirect_uris` that still contain `#`, clean up the data and notify clients to switch to callback URLs without fragments.

Historical clients created through dynamic client registration remain in the `oauth_client` table and can continue to be used; this change only closes the creation entry point.

> Security note: this endpoint used to check only the login state, and the administrator gate could be bypassed via dot-segment paths (GHSA-2r7m-492j-p8xm),
> so it is now completely disabled, and normalized-path administrator checks are kept in `server/middleware/2-auth.ts` as defense in depth.

## Application management API

### Get the application list

#### GET /api/admin/oauth/applications

Get all OAuth applications. Requires administrator permission.

##### Response example

```json
{
    "status": 200,
    "success": true,
    "total": 1,
    "data": [
        {
            "id": "app_123",
            "clientId": "client_123",
            "name": "My Application",
            "description": "Application description",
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

### Get application details

#### GET /api/oauth/client/\{client_id\}

Get the public information of the specified application (no sensitive information included).

##### Response example

```json
{
    "status": 200,
    "success": true,
    "data": {
        "id": "app_123",
        "clientId": "client_123",
        "name": "My Application",
        "description": "Application description",
        "clientUri": "https://myapp.com",
        "logoUri": "https://myapp.com/logo.png",
        "scope": "openid profile email",
        "tosUri": "https://myapp.com/terms",
        "policyUri": "https://myapp.com/privacy",
        "type": "web"
    }
}
```

### Update an application

#### PUT /api/admin/oauth/applications/`{id}`

Update the specified OAuth application information. Requires administrator permission.

##### Request parameters

```json
{
    "client_name": "Updated application name",
    "description": "Updated description",
    "redirect_uris": ["https://myapp.com/new-callback"],
    "client_uri": "https://myapp.com",
    "logo_uri": "https://myapp.com/new-logo.png",
    "scope": "openid profile email",
    "disabled": false
}
```

### Delete an application

#### DELETE /api/admin/oauth/applications/`{id}`

Delete the specified OAuth application. Requires administrator permission.

##### Response example

```json
{
    "status": 200,
    "success": true,
    "message": "Deleted successfully",
    "data": null
}
```

## User consent management

### Get authorized applications

#### GET /api/oauth/consents

Get the list of all applications authorized by the current user.

##### Response example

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
                "name": "My Application",
                "description": "Application description",
                "logoUri": "https://myapp.com/logo.png",
                "clientUri": "https://myapp.com",
                "tosUri": "https://myapp.com/terms",
                "policyUri": "https://myapp.com/privacy"
            }
        }
    ]
}
```

### Revoke application authorization

#### POST /api/oauth/revoke-consent

Revoke authorization for the specified application.

##### Request parameters

```json
{
    "clientId": "client_123"
}
```

##### Response example

```json
{
    "status": 200,
    "success": true,
    "message": "Authorization revoked successfully",
    "data": null
}
```

## Supported scopes

| Scope         | Description                               |
| ---------------- | ---------------------------------- |
| `openid`         | Basic identity information; enables OpenID Connect  |
| `profile`        | Basic user profile (name, nickname, avatar and so on) |
| `email`          | User email address                       |
| `phone`          | User phone number (currently not supported)         |
| `address`        | User address information (currently not supported)         |
| `offline_access` | Offline access permission, allows obtaining a refresh token       |

## Error responses

### Authorization errors

Errors from the authorization endpoint are returned through a redirect:

```
https://yourapp.com/callback?error=invalid_request&error_description=Invalid%20client_id&state=random_state_string
```

### API errors

Errors from API endpoints are returned in JSON format:

```json
{
    "error": "invalid_client",
    "error_description": "Client authentication failed"
}
```

### Common error codes

| Error type                    | Description                   |
| --------------------------- | ---------------------- |
| `invalid_request`           | Invalid request parameters           |
| `unauthorized_client`       | Client is not authorized         |
| `access_denied`             | The user denied authorization, or the endpoint is disabled |
| `unsupported_response_type` | Unsupported response type       |
| `invalid_scope`             | Invalid scope         |
| `server_error`              | Internal server error         |
| `temporarily_unavailable`   | Service temporarily unavailable         |
| `invalid_client`            | Client authentication failed         |
| `invalid_grant`             | Invalid authorization code or refresh token |
| `unsupported_grant_type`    | Unsupported grant type       |

## Best practices

### Security recommendations

1. **Use HTTPS**: all production environments must use HTTPS
2. **State parameter**: always use the `state` parameter to prevent CSRF attacks
3. **Short-lived tokens**: access tokens should have a short validity period
4. **Secure storage**: client secrets and refresh tokens need secure storage
5. **Minimal permissions**: request only the necessary scopes

### Performance optimization

1. **Token caching**: cache the access token until it expires
2. **Concurrency limits**: avoid sending multiple token requests at the same time
3. **Error retry**: implement a proper error retry mechanism

## Example integration code

### Complete authorization flow (JavaScript)

```javascript
class OAuthClient {
    constructor(clientId, clientSecret, redirectUri, baseUrl) {
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.redirectUri = redirectUri;
        this.baseUrl = baseUrl;
    }

    // Generate the authorization URL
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

    // Exchange the code for tokens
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

    // Refresh tokens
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

    // Get user information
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

    // Generate a random string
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

// Usage example
const client = new OAuthClient(
    "your_client_id",
    "your_client_secret",
    "https://yourapp.com/callback",
    "https://auth.example.com"
);

// 1. Redirect to the authorization page
const authUrl = client.getAuthorizationUrl();
window.location.href = authUrl;

// 2. Handle the authorization code on the callback page
const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get("code");
const state = urlParams.get("state");

if (code) {
    try {
        // Exchange tokens
        const tokens = await client.exchangeCodeForTokens(code, state);
        console.log("Access Token:", tokens.access_token);

        // Get user information
        const userInfo = await client.getUserInfo(tokens.access_token);
        console.log("User Info:", userInfo);

        // Save tokens (use secure storage)
        localStorage.setItem("access_token", tokens.access_token);
        localStorage.setItem("refresh_token", tokens.refresh_token);
    } catch (error) {
        console.error("OAuth flow failed:", error);
    }
}
```
