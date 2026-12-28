# Administrator API

<!-- zh-source: docs/api/admin.md -->

> **Find your entry point**: user CRUD → [User management API](#user-management-api); revoke sessions → [Session management API](#session-management-api); statistics and logs → [Statistics and logs API](#statistics-and-logs-api); OAuth applications → [OAuth application management API](#oauth-application-management-api); registration rules → [Registration control](#registration-control).
>
> Prerequisites: an administrator session (see [Permission verification](#permission-verification)); the full reference follows below.

Caomei Auth provides a complete administrator API for managing users, viewing statistics, managing OAuth applications and more. All administrator APIs require administrator permission.

## Basic information

-   **API base URL**: `https://auth.example.com/api`
-   **Authentication method**: Session Cookie (better-auth session)
-   **Permission requirement**: administrator permission
-   **Data format**: JSON
-   **Character encoding**: UTF-8

## Permission verification

All administrator API calls must carry a valid better-auth session cookie:

```http
Cookie: better-auth.session_token=<session-token>
```

Administrator permission is checked by `checkAdmin`; unauthenticated calls return 401, and non-administrators receive 403.

## Parameter validation

Path parameters, query parameters and request bodies in this document are validated by Zod schemas (see the [Zod migration plan](/docs/archive/zod-migration) (Chinese) for the implementation and rules). When parameters are invalid, one of two forms is returned depending on the handler's response style:

-   Throwing 400 (`statusCode` / `statusMessage`), used by query-parameter and path-parameter endpoints;
-   Returning a business response object:

```json
{
    "status": 400,
    "success": false,
    "message": "ID cannot be empty",
    "data": null
}
```

Main rules:

| Parameter | Rule |
| :--- | :--- |
| `{id}` path parameter | non-empty string |
| `page` / `limit` | non-negative integers, string form allowed; decimals, negative numbers and non-numbers return 400 |
| `sortOrder` | `ASC` / `DESC`, case-insensitive, normalized to uppercase |
| `status` (session logs) | `active` / `expired` / `all` |
| `type` (SSO provider) | `oidc` / `saml` / empty string |

## User management API

### Get the user list

#### GET /auth/admin/list-users

Get a list of all users in the system, supporting pagination, search and filtering.

**Query parameters:**

```http
GET /api/auth/admin/list-users?limit=20&offset=0&searchField=email&searchOperator=contains&searchValue=user@example.com&filterField=role&filterOperator=eq&filterValue=admin
```

**Response example:**

```json
{
    "users": [
        {
            "id": "123456789",
            "name": "User Name",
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

### Create a user

#### POST /auth/admin/create-user

Create a new user account.

**Request body:**

```json
{
    "email": "newuser@example.com",
    "password": "securePassword123",
    "name": "New User",
    "username": "newuser",
    "role": "user",
    "emailVerified": true
}
```

**Response example:**

```json
{
    "data": {
        "user": {
            "id": "987654321",
            "email": "newuser@example.com",
            "name": "New User",
            "username": "newuser",
            "role": "user",
            "emailVerified": true,
            "createdAt": "2024-01-01T00:00:00Z"
        }
    }
}
```

### Delete a user

#### POST /auth/admin/remove-user

Delete the specified user account.

**Request body:**

```json
{
    "userId": "123456789"
}
```

**Response example:**

```json
{
    "data": {
        "success": true,
        "message": "User deleted successfully"
    }
}
```

### Ban a user

#### POST /auth/admin/ban-user

Ban the specified user account.

**Request body:**

```json
{
    "userId": "123456789",
    "banReason": "Abusive behavior",
    "banExpires": "2024-12-31T23:59:59Z"
}
```

**Response example:**

```json
{
    "data": {
        "success": true,
        "message": "User has been banned"
    }
}
```

### Unban a user

#### POST /auth/admin/unban-user

Lift the ban status of the user account.

**Request body:**

```json
{
    "userId": "123456789"
}
```

**Response example:**

```json
{
    "data": {
        "success": true,
        "message": "User has been unbanned"
    }
}
```

## Session management API

### Get user sessions

#### GET /api/admin/users/{id}/sessions

The user session list used by the admin console session dialog (phase 25 M1.2 / phase 27 M2.3). It returns only `session.id` and display fields, **does not issue session tokens**, includes only unexpired sessions, and returns at most the latest 50 records.

**Path parameter:**

-   `id`: user ID

**Response fields:**

-   `sessions`: the latest 50 unexpired sessions, serialized uniformly by `toAdminSessionView`;
-   `total`: total number of unexpired sessions for the user;
-   `truncated`: whether the list was truncated by the 50-record limit;
-   `limit`: current response limit (fixed at 50 for front-end hint text reuse).

**Response example:**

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

The original session list endpoint of the better-auth admin plugin; its response includes `token`, and the admin console front end no longer calls it. Use it inside the server only when the token is needed.

**Request body:**

```json
{
    "userId": "123456789"
}
```

### Revoke a user session

#### POST /auth/admin/revoke-user-session

Revoke a single session of the specified user.

**Request body:**

```json
{
    "sessionId": "session_123"
}
```

### Revoke all user sessions

#### POST /auth/admin/revoke-user-sessions

Revoke all sessions of the specified user.

**Request body:**

```json
{
    "userId": "123456789"
}
```

### Revoke a single session by session ID

#### POST /api/admin/sessions/{id}/revoke

Administrators revoke a single session by session ID, so the front end no longer handles `sessionToken` (phase 25 M1.1).

-   The server looks up the session by `id` and reuses the revoke capability of the better-auth admin plugin, preserving the cookie cache and secondaryStorage invalidation semantics;
-   Refuses to revoke the caller's own current session (returns `409` conflict; the front end already disables the button on the caller's own session row);
-   On success writes a `session.revoke` audit entry; the response contains no token.

**Path parameter:**

-   `id`: session ID (`session.id`)

**Response example:**

```json
{
    "status": true
}
```

**Errors:**

-   `400`: invalid parameter;
-   `401` / `403`: not signed in or not an administrator;
-   `404`: session does not exist or has already been revoked;
-   `409`: the target is the caller's own session (conflict; the front-end session dialog disables the button for that row);
-   `500`: the revocation was not confirmed by better-auth.

### Batch revoke sessions for a user

#### POST /api/admin/users/{id}/revoke-sessions

Administrators batch revoke all sessions of the specified user and write a `session.revokeAll` audit entry (phase 12 M4.3 / phase 28 M2.1).

-   When the target is the caller, returns `409` directly to avoid signing the administrator out of everything from the user management page; the front end disables "Revoke all sessions" for the caller, and the server validates independently (the front-end session state may lag with multiple tabs);
-   "Sign out all devices" on the personal security page uses another server path, and its behavior is unchanged.

**Path parameter:**

-   `id`: user ID

**Response example:**

```json
{
    "status": true
}
```

**Errors:**

-   `400`: invalid parameter;
-   `401` / `403`: not signed in or not an administrator;
-   `404`: user does not exist;
-   `409`: the target is the caller (conflict; use the personal security page instead).


## Statistics and logs API

### Get sign-in statistics

#### GET /api/admin/logs/stats

Get sign-in statistics, including active users, sign-in counts and so on.

**Query parameters:**

-   `startDate`: start date (ISO 8601 format)
-   `endDate`: end date (ISO 8601 format)
-   `status`: session status, optional values: `active`, `expired`, `all`
-   `search`: search keyword (username, email, IP address, fuzzy match)
-   `ip`: exact match IP address

> The filters apply to session-type statistics (total sessions, active sessions, today / yesterday / this week / this month, trends);
> total users, active users in the last 7 days and the sign-in method distribution keep the global scope.

**Example request:**

```http
GET /api/admin/logs/stats?status=active&startDate=2026-01-01T00:00:00Z&endDate=2026-01-31T23:59:59Z&ip=203.0.113.10
```

**Response example:**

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

### Get session logs

#### GET /api/admin/logs/sessions

Get detailed session logs with pagination and filtering; the response does not contain session tokens (phase 25 M1.2).

**Query parameters:**

-   `page`: page number, defaults to 1
-   `limit`: items per page, defaults to 20
-   `userId`: filter by user ID
-   `startDate`: start date
-   `endDate`: end date
-   `status`: session status, optional values: `active`, `expired`, `all`
-   `search`: search keyword (username, email, IP address, fuzzy match)
-   `ip`: exact match IP address (can be combined with `search`)

**Example request:**

```http
GET /api/admin/logs/sessions?page=1&limit=20&status=active&ip=203.0.113.10
```

**Response example:**

```json
{
    "data": {
        "sessions": [
            {
                "id": "session_123",
                "userId": "123456789",
                "user": {
                    "id": "123456789",
                    "name": "User Name",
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

## OAuth application management API

> Dynamic client registration (RFC 7591) is disabled; OAuth applications are created uniformly by administrators through this group of endpoints or the admin console.

### Get the application list

#### GET /api/admin/oauth/applications

Get all registered OAuth applications. Requires administrator permission.

**Query parameters:**

-   `page`: page number, defaults to 0
-   `limit`: items per page, defaults to 10
-   `search`: fuzzy search by name, description or clientId
-   `sortField` / `sortOrder`: sort field and direction

> `redirectUriFragmentCount` in the response is the number of legacy callback URLs containing a `#` fragment (phase 25 M2.2). A value greater than 0 means the client can no longer complete authorization; see the [fragment migration guide](/docs/design/governance/2026-12-02-phase25-oauth-fragment-migration) (Chinese) for migration steps.

**Response example:**

```json
{
    "status": 200,
    "success": true,
    "total": 10,
    "data": [
        {
            "id": "app_123",
            "clientId": "client_123",
            "name": "My Application",
            "description": "Application description",
            "redirectURLs": ["https://myapp.com/callback"],
            "scope": "openid profile email",
            "disabled": false,
            "createdAt": "2024-01-01T00:00:00Z",
            "updatedAt": "2024-01-01T00:00:00Z"
        }
    ]
}
```

### Create an OAuth application

#### POST /api/admin/oauth/applications

Create a new OAuth application. Requires administrator permission.

**Request body:**

```json
{
    "client_name": "New Application",
    "description": "Application description",
    "redirect_uris": ["https://newapp.com/callback"],
    "client_uri": "https://newapp.com",
    "scope": "openid profile email",
    "token_endpoint_auth_method": "client_secret_basic",
    "grant_types": ["authorization_code", "refresh_token"],
    "response_types": ["code"]
}
```

**Response example (`client_secret` is returned only once at creation time):**

```json
{
    "status": 201,
    "success": true,
    "message": "Application created successfully",
    "data": {
        "client_id": "client_456",
        "client_secret": "secret_456",
        "client_id_issued_at": 1704067200,
        "client_secret_expires_at": 0,
        "redirect_uris": ["https://newapp.com/callback"],
        "client_name": "New Application",
        "scope": "openid profile email"
    }
}
```

### Update an OAuth application

#### PUT /api/admin/oauth/applications/`{id}`

Update the specified OAuth application. Requires administrator permission.

**Request body:**

```json
{
    "client_name": "Updated application name",
    "description": "Updated description",
    "redirect_uris": ["https://updatedapp.com/callback"],
    "scope": "openid profile email offline_access"
}
```

**Response example (excerpt):**

```json
{
    "status": 200,
    "success": true,
    "message": "Application updated successfully",
    "data": {
        "id": "app_123",
        "clientId": "client_123",
        "name": "Updated application name"
    }
}
```

### Delete an OAuth application

#### DELETE /api/admin/oauth/applications/`{id}`

Delete the specified OAuth application. Requires administrator permission.

**Response example:**

```json
{
    "status": 200,
    "success": true,
    "message": "Deleted successfully",
    "data": null
}
```

## System management API

### Sync administrator role

#### POST /api/admin/sync-admin-role

Set the specified user as an administrator, or remove the administrator role.

**Request body:**

```json
{
    "userId": "123456789",
    "isAdmin": true
}
```

**Response example:**

```json
{
    "data": {
        "success": true,
        "message": "Administrator role synchronized",
        "user": {
            "id": "123456789",
            "email": "admin@example.com",
            "role": "admin"
        }
    }
}
```

### SSO provider management API

> Upstream self-service endpoints such as `/api/auth/sso/register` are disabled through `disabledPaths`; providers can only be maintained by administrators through this group of endpoints. All endpoints require an administrator session; unauthenticated calls return `401`, and non-administrators receive `403`.

> **SSO role mapping (SF-03)**: `SSO_ADMIN_ATTRIBUTE_GRANT` defaults to `disabled` — IdP `department` / `jobTitle` attributes do not grant `admin` automatically and new SSO users default to `member`. The `allowlist` mode requires explicit `SSO_ADMIN_DEPARTMENT_ALLOWLIST` / `SSO_ADMIN_JOB_TITLE_ALLOWLIST` entries (exact match); `legacy` is a migration-only fallback that warns at startup. Deployments relying on attribute grants must review existing administrators manually; see [Security standards](/docs/standards/security) and the [SF-03 contract](/docs/design/governance/2026-12-25-sso-admin-attribute-grant) (Chinese).

#### GET /api/admin/sso/providers

Get a paginated list of SSO providers. `clientSecret`, `oidcConfig.clientSecret` and `samlConfig.signingKey` in the response are masked as `***`; the create / detail / update endpoints use the same masking (see [SSO credential redaction](#sso-credential-redaction)). The `user` relation is the full user entity (including administrator-visible fields such as role and phone number); the example includes only common fields.

**Query parameters:**

-   `page`: page number, 0-based, defaults to `0`
-   `limit`: items per page, defaults to `10`
-   `search`: fuzzy match by `name` / `providerId` / `domain` / `issuer`
-   `type`: `oidc` or `saml`
-   `enabled`: `true` or `false`
-   `sortField`: sort field, defaults to `createdAt`
-   `sortOrder`: `ASC` / `DESC` (either case), defaults to `DESC`

**Response example:**

```json
{
    "success": true,
    "data": [
        {
            "id": "123456789",
            "type": "oidc",
            "providerId": "corp-idp",
            "name": "Corp IdP",
            "description": "Enterprise single sign-on",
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
                "name": "Administrator",
                "email": "admin@example.com"
            }
        }
    ],
    "total": 1
}
```

#### GET /api/admin/sso/providers/\{id\}

Get a single provider's details; the fields match the list item and include the `user` relation (full user entity); sensitive values are masked the same way.

**Path parameter:**

-   `id`: provider record ID (not `providerId`)

**Response example:**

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

**Errors:**

-   `400`: `id` missing or invalid;
-   `404`: provider does not exist.

#### POST /api/admin/sso/providers

Create an SSO provider. When `type` is `oidc`, `oidcConfig` is required; when it is `saml`, `samlConfig` is required; a duplicate `providerId` returns `409`.

**Request body:**

```json
{
    "type": "oidc",
    "providerId": "corp-idp",
    "name": "Corp IdP",
    "description": "Enterprise single sign-on",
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

SAML example:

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

**Response example:**

```json
{
    "success": true,
    "data": {
        "id": "123456789",
        "providerId": "corp-idp",
        "type": "oidc",
        "enabled": true
    },
    "message": "SSO provider created successfully"
}
```

> Create / update responses follow the same rules as list / detail: `clientSecret`, `oidcConfig.clientSecret` and `samlConfig.signingKey` are always masked as `***`; the remaining fields (including `id` / `providerId` / `type` / `enabled`) are returned as usual, and callers should not persist credential fields (see "SSO credential redaction" below).

**Errors:**

-   `400`: parameter validation failed or the configuration for the corresponding `type` is missing;
-   `409`: `providerId` already exists.

#### PUT /api/admin/sso/providers/\{id\}

Update a provider. The request body is a partial subset of the create fields (`type` / `providerId` cannot be changed); pass only the fields to change. `oidcConfig` / `samlConfig` / `additionalConfig` are serialized to JSON strings for storage.

**Request body example:**

```json
{
    "name": "Corp IdP (Renamed)",
    "enabled": false,
    "scopes": ["openid", "profile"]
}
```

**Response example:**

```json
{
    "success": true,
    "data": {
        "id": "123456789",
        "providerId": "corp-idp",
        "name": "Corp IdP (Renamed)",
        "enabled": false
    },
    "message": "SSO provider updated successfully"
}
```

**Errors:**

-   `400`: `id` missing or parameter validation failed;
-   `404`: provider does not exist.

#### DELETE /api/admin/sso/providers/\{id\}

Delete a provider. Deletion does not cascade-clean existing account links in the `account` table; when a thorough cleanup is needed, follow the process in [SSO configuration troubleshooting](#sso-configuration-troubleshooting).

**Response example:**

```json
{
    "success": true,
    "message": "SSO provider deleted successfully"
}
```

**Errors:**

-   `400`: `id` missing or invalid;
-   `404`: provider does not exist.

#### SSO credential redaction

The responses of the four endpoints share the same redaction implementation `server/utils/sso-provider-view.ts`, avoiding two sets of rules ("masked on read, plaintext on write"):

- **Masked fields**: the entity `clientSecret`, `clientSecret` inside `oidcConfig` (JSON string), and `signingKey` inside `samlConfig` (JSON string) are all replaced with `***`.
- **Preserved fields**: non-sensitive fields such as `id` / `providerId` / `type` / `enabled` / `clientId`, and the `user` relation of list / detail; `oidcConfig` / `samlConfig` are still returned as JSON strings, so the front-end parsing logic needs no change.
- **Storage unchanged**: redaction applies only to responses; the entity still stores the full credentials; full values are read only in internal server paths.
- **Fail closed**: when the configuration is not valid JSON or not an object shape, the whole segment returns `***` (without throwing); a front-end parse failure falls back to the default value, avoiding echoing possibly embedded plaintext in the name of "tolerance".

### SSO configuration troubleshooting

#### GET /api/admin/sso/audit

A read-only endpoint for investigating legacy malicious SSO providers (GHSA-785j-54p4-vxw9). It returns providers with a missing owner or a non-administrator owner, and the account links pointing to those providers.

**Response example:**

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

The response contains no sensitive fields such as `clientSecret` or `oidcConfig`. After confirming, first delete the suspicious provider through `DELETE /api/admin/sso/providers/{id}`, then clean the links with that `providerId` in the `account` table; deleting a provider does not cascade-delete account links. See [Security standards - Third-party auth plugin endpoints](/docs/standards/security#11-第三方认证插件端点-third-party-auth-plugin-endpoints) (Chinese) for the complete cleanup process and the prerequisites for using `trustEmailVerified`.

## Error handling

All administrator APIs follow a unified error response format:

```json
{
    "error": {
        "code": "PERMISSION_DENIED",
        "message": "You do not have permission to perform this action",
        "details": {
            "requiredRole": "admin",
            "userRole": "user"
        }
    }
}
```

### Common error codes

-   `UNAUTHORIZED`: not authenticated or invalid token
-   `PERMISSION_DENIED`: insufficient permissions
-   `USER_NOT_FOUND`: user does not exist
-   `INVALID_INPUT`: invalid input parameters
-   `OPERATION_FAILED`: operation failed

## Security notes

1. **Permission verification**: every API call verifies the user's administrator permission
2. **Operation logs**: all administrator operations are recorded in the audit log
3. **Sensitive information**: responses contain no sensitive information such as passwords
4. **Rate limiting**: administrator APIs have separate rate limit settings

## Usage examples

### better-auth client example

```javascript
import { authClient } from "@/lib/auth-client";

// Get the user list
const users = await authClient.admin.listUsers({
    query: {
        limit: 10,
        searchField: "email",
        searchValue: "@example.com",
    },
});

// Ban a user
await authClient.admin.banUser({
    userId: "user123",
    banReason: "Abusive behavior",
});

// Get statistics (custom admin endpoint)
const stats = await $fetch("/api/admin/logs/stats");
```

### cURL example

```bash
# Get the user list
curl "https://auth.example.com/api/auth/admin/list-users?limit=10&searchField=email&searchValue=@example.com" \
  -H "Cookie: better-auth.session_token=<session-token>"

# Create an OAuth application
curl -X POST https://auth.example.com/api/admin/oauth/applications \
  -H "Cookie: better-auth.session_token=<session-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "client_name": "New Application",
    "redirect_uris": ["https://myapp.com/callback"],
    "scope": "openid profile email"
  }'
```

With these administrator APIs, you have full control over users, applications and settings in the Caomei Auth system. For more help, see [Best practices](/docs/development/best-practices) (Chinese) or the [troubleshooting guide](../usage/troubleshooting.md).

## Registration control

Control registration admission by email domain and phone number country code (phase 6 M12/M13). When the allowlist is non-empty only listed entries are admitted; a matching entry in the denylist is rejected; rule changes take effect within 30 seconds.

### GET /api/admin/registration/rules

List all rules (sorted by type / mode / value).

### POST /api/admin/registration/rules

Add a new rule. Request body:

```json
{
    "type": "email-domain",
    "mode": "deny",
    "value": "example.com",
    "enabled": true,
    "note": "Internal domain registration is not allowed"
}
```

-   `type`: `email-domain` (domain; a leading dot means suffix match, such as `.edu.cn`) or `phone-country` (E.164 country code prefix, such as `+86`)
-   `mode`: `allow` / `deny`
-   A duplicate `type + mode + value` returns 409.

### PUT /api/admin/registration/rules/:id

Update any subset of `type` / `mode` / `value` / `enabled` / `note`.

### DELETE /api/admin/registration/rules/:id

Delete a rule.
