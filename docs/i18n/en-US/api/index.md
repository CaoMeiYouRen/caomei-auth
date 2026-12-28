# API documentation

<!-- zh-source: docs/api/index.md -->

The public API of Caomei Auth consists of two parts:

-   **better-auth endpoints**: mounted under `/api/auth/*`, covering login, sign-up, sessions, social login, two-factor authentication, administrator user management and OAuth/OIDC capabilities.
-   **Project custom endpoints**: located under `/api/admin/*`, `/api/security/*`, `/api/oauth/*`, `/api/file/*` and so on, adding business capabilities such as the admin console, security settings and file uploads.

See each subpage for the specific endpoints.

## Basic information

-   **Base URL**: `https://your-domain.com/api`
-   **Authentication**: better-auth Session Cookie (admin and self-service endpoints); OAuth/OIDC resource endpoints use a Bearer access token
-   **Response format**: JSON
-   **Character encoding**: UTF-8

## API overview

### [Authentication API](./authentication)

better-auth endpoints for login, sign-up, verification codes, sessions and social login.

### [OAuth API](./oauth)

OAuth 2.0 / OIDC authorization server endpoints that support third-party application integration.

### [User management API](./users)

Administrator user management endpoints (better-auth admin plugin).

### [Administrator API](./admin)

Project custom admin console endpoints: sign-in events, logs, OAuth applications, SSO and registration rules.

### [File upload API](./file)

Avatar and file upload endpoints.

## General conventions

### Request headers

Session Cookie:

```http
Content-Type: application/json
Cookie: better-auth.session_token=<session-token>
```

OAuth/OIDC resource endpoints:

```http
Content-Type: application/json
Authorization: Bearer <access-token>
```

> Under HTTPS deployment, the better-auth session cookie may carry the `__Secure-` prefix.

### Response format

The response structure is determined by the specific endpoint:

-   better-auth endpoints return structures defined by better-auth (for example `{ user, session }`, `{ users, total }`); errors use `{ code, message }`.
-   Project custom endpoints usually return `{ status, success, message?, data? }`; file uploads return `{ status, success, url }`.

Refer to each endpoint's documentation and the actual response fields; do not assume every endpoint shares the same wrapper layer.

### Minimal API exposure

- `GET /api` does not return the build version by default (`data` is an empty object); it returns `data.version` only when `API_EXPOSE_VERSION=true` is explicitly set.
- `GET /api/social/providers` returns only enabled providers by default; `includeDisabled=true` takes effect only for non-anonymous authenticated sessions (profile page scenario; anonymous plugin sessions count as unauthenticated), and anonymous requests ignore the parameter. Setting `SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED=true` restores the legacy anonymous enumeration behavior (not recommended).

### Status codes

| Status code | Meaning               | Description                     |
| ------ | --------------------- | ------------------------ |
| 200    | OK                    | Request succeeded                 |
| 201    | Created               | Resource created             |
| 400    | Bad Request           | Invalid request parameters             |
| 401    | Unauthorized          | Not signed in or session expired         |
| 403    | Forbidden             | Insufficient permissions                 |
| 404    | Not Found             | Resource does not exist             |
| 409    | Conflict              | Resource conflict (such as email already in use) |
| 429    | Too Many Requests     | Request rate limit exceeded             |
| 500    | Internal Server Error | Internal server error           |

## Authentication mechanisms

### Session Cookie

Browsers and the same-origin admin console use the better-auth session cookie by default:

```http
GET /api/auth/get-session
Cookie: better-auth.session_token=<session-token>
```

### OAuth access token

Third-party applications obtain an access token through OAuth 2.0 and then call OIDC resource endpoints:

```http
GET /api/auth/oauth2/userinfo
Authorization: Bearer <access-token>
```

Regular business endpoints do not validate OAuth access tokens; they still rely on the Session Cookie.

## Rate limits

Rate limiting is implemented jointly by better-auth `rateLimit` and the project's custom `rateLimit` (default window 60 seconds):

-   **Default endpoints**: 60 requests/minute
-   **Sensitive endpoints**: 3 requests/minute, covering sign-in, sign-up, email/phone OTP, magic links, forgot password, reset password, change email, sign-out, two-factor authentication and OAuth2 endpoints
-   **Session query**: `GET /api/auth/get-session` 10 requests/minute
-   **Administrator endpoints**: `/api/auth/admin/*` 10 requests/minute
-   **File uploads**: limited by the global daily quota and per-user daily quota configured through environment variables (see [File upload API](./file))

See `lib/auth.ts` and `server/utils/rate-limit.ts` for the exact rules.

## Error codes

Error codes are determined by the specific endpoint; common forms:

-   better-auth: `{ "code": "INVALID_EMAIL", "message": "..." }`
-   Custom endpoints: `{ "status": 400, "success": false, "message": "...", "data": null }`

Common error codes include:

| Error code                    | Description                         |
| --------------------------- | ---------------------------- |
| `INVALID_EMAIL`             | Invalid email format                 |
| `INVALID_PHONE_NUMBER`      | Invalid phone number format               |
| `INVALID_PASSWORD`          | Wrong password                     |
| `SESSION_EXPIRED`           | Session has expired                   |
| `BANNED_USER`               | User has been banned                 |
| `FIELD_NOT_ALLOWED`         | A field that is not allowed to be updated was submitted       |
| `EMAIL_CAN_NOT_BE_UPDATED`  | Changing the email through this endpoint is not allowed     |
| `PASSWORD_RESET_REQUIRED`   | A forced password reset must be completed first       |
| `ADMIN_DIRECT_EDIT_FORBIDDEN` | Administrators cannot directly change the email or phone number |

## Pagination and sorting

The administrator user list is provided by better-auth `GET /api/auth/admin/list-users`; pagination parameters go in the query string:

```http
GET /api/auth/admin/list-users?limit=20&offset=0&sortBy=createdAt&sortDirection=desc
```

Parameters:

-   `limit`: number of items per page
-   `offset`: number of records to skip
-   `sortBy`: sort field
-   `sortDirection`: `asc` or `desc`

Response structure:

```json
{
    "users": [],
    "total": 100,
    "limit": 20,
    "offset": 0
}
```

## Filtering and search

The same endpoint supports query-string filtering and search:

```http
GET /api/auth/admin/list-users?filterField=role&filterOperator=eq&filterValue=user
GET /api/auth/admin/list-users?searchField=name&searchOperator=contains&searchValue=john
```

-   `searchField`: `email` or `name`
-   `searchOperator`: `contains`, `starts_with`, `ends_with`
-   `filterOperator`: determined by the better-auth where operators

## Webhooks (planned)

Webhooks are not implemented in the current version. Events such as user creation, update and deletion, and sign-in and sign-out are only written to the audit log and the sign-in events table; they are not pushed proactively.

## Client integration

The project has not released an official SDK yet. Recommendations:

-   Browser / Node.js: use the better-auth client (`createAuthClient`).
-   Server: use the `auth.api.*` exported by this repository directly.
-   Other languages: call the standard HTTP endpoints according to this documentation and the official better-auth documentation.

## Developer tools

### API debugging

The following tools are recommended for API debugging:

-   **Postman**: graphical API testing tool
-   **curl**: command-line API testing
-   **HTTPie**: modern command-line HTTP client

### Example requests

```bash
# Email + password sign-in
curl -X POST https://your-domain.com/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password"
  }'

# Get the current session (requires the cookie returned by sign-in)
curl https://your-domain.com/api/auth/get-session \
  -H "Cookie: better-auth.session_token=<session-token>"
```

## Versioning

The API currently does not use a URL version prefix; endpoints live directly under `/api/...`. See `CHANGELOG.md` in the repository root and each endpoint's documentation for compatibility changes and deprecations.

## Best practices

### Client development

1. **Error handling**: handle error cases gracefully
2. **Retry mechanism**: retry temporary failures
3. **Caching strategy**: cache API responses reasonably
4. **Secure storage**: keep session cookies safe and avoid storing them in front-end readable storage

### Performance optimization

1. **Batch requests**: combine requests that can run in parallel
2. **Conditional requests**: use ETag and Last-Modified
3. **Compressed transfer**: enable gzip compression
4. **Connection reuse**: use HTTP connection pooling

## Frequently asked questions

### Q: How do I handle 401 errors?

A: 401 means the user is not signed in or the session has expired; sign in again to obtain a new session cookie.

### Q: What are the API rate limits?

A: Different API types have different limits; see the [Rate limits](#rate-limits) section.

### Q: How do I get OAuth application credentials?

A: Create an application on the OAuth applications page in the admin console to get `client_id` and `client_secret`; regular business endpoints use the session cookie and do not need an API key.

### Q: Is GraphQL supported?

A: The current version only supports the REST API; GraphQL support is planned.

## Changelog

See `CHANGELOG.md` in the repository root.

## Technical support

If you run into problems while using the API:

1. Read the corresponding API documentation
2. Check the error code and response
3. Read the [troubleshooting guide](../usage/troubleshooting)
4. Open an issue on GitHub
