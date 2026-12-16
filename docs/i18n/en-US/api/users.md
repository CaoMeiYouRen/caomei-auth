# User management API

<!-- zh-source: docs/api/users.md -->

Caomei Auth provides a complete user management API supporting user information queries, updates, permission management and more.

## Basic information

-   **API base URL**: `https://auth.example.com/api`
-   **Authentication method**: Session Cookie (better-auth session)
-   **Permission requirement**: administrator permission
-   **Data format**: JSON
-   **Character encoding**: UTF-8

## Endpoint overview

| Endpoint                               | Method | Description             | Permission requirement |
| ---------------------------------- | ---- | ---------------- | -------- |
| `/auth/admin/list-users`           | GET  | Get the user list     | Administrator   |
| `/auth/admin/create-user`          | POST | Create a user         | Administrator   |
| `/auth/admin/remove-user`          | POST | Delete a user         | Administrator   |
| `/auth/admin/ban-user`             | POST | Ban a user         | Administrator   |
| `/auth/admin/unban-user`           | POST | Unban a user         | Administrator   |
| `/auth/admin/list-user-sessions`   | POST | Get user sessions     | Administrator   |
| `/auth/admin/revoke-user-session`  | POST | Revoke a user session     | Administrator   |
| `/auth/admin/revoke-user-sessions` | POST | Revoke all user sessions | Administrator   |
| `/admin/sync-admin-role`           | POST | Sync administrator role   | Administrator   |

## Get the user list

### GET /auth/admin/list-users

Get a list of all users in the system, supporting pagination, search and filtering.

#### Query parameters

```http
GET /api/auth/admin/list-users?limit=20&offset=0&searchField=email&searchOperator=contains&searchValue=user@example.com&filterField=role&filterOperator=eq&filterValue=admin
```

#### Parameter description

| Parameter             | Type   | Required | Description                                       |
| ---------------- | ------ | ---- | ------------------------------------------ |
| `limit`          | number | No   | Number of users returned per page                         |
| `offset`         | number | No   | Number of users to skip, used for pagination                   |
| `searchField`    | string | No   | Search field, supports `email` and `name`             |
| `searchOperator` | string | No   | Search operator, supports `contains`, `starts_with`, `ends_with` |
| `searchValue`    | string | No   | Search value                                     |
| `filterField`    | string | No   | Filter field                                   |
| `filterOperator` | string | No   | Filter operator, supports `eq` and other where operators      |
| `filterValue`    | any    | No   | Filter value                                     |
| `sortBy`         | string | No   | Sort field                                   |
| `sortDirection`  | string | No   | Sort direction, `asc` or `desc`                  |

#### Response example

**Success response (200 OK)**

```json
{
    "users": [
        {
            "id": "123456",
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

## Create a user

### POST /auth/admin/create-user

Create a new user account.

#### Request parameters

```json
{
    "name": "New User",
    "email": "newuser@example.com",
    "password": "password123",
    "role": "user"
}
```

#### Parameter description

| Parameter       | Type   | Required | Description                                |
| ---------- | ------ | ---- | ----------------------------------- |
| `name`     | string | Yes   | User display name                        |
| `email`    | string | Yes   | User email address                        |
| `password` | string | Yes   | User password (6-64 characters)                 |
| `role`     | string | No   | User role, defaults to `user`, `admin` is optional |

#### Response example

**Success response (201 Created)**

```json
{
    "data": {
        "user": {
            "id": "123456",
            "name": "New User",
            "email": "newuser@example.com",
            "role": "user",
            "banned": false,
            "emailVerified": false,
            "createdAt": "2024-01-01T00:00:00Z"
        }
    }
}
```

## Delete a user

### POST /auth/admin/remove-user

Delete the specified user account. This operation cannot be undone.

#### Request parameters

```json
{
    "userId": "123456"
}
```

#### Parameter description

| Parameter     | Type   | Required | Description            |
| -------- | ------ | ---- | --------------- |
| `userId` | string | Yes   | ID of the user to delete |

#### Response example

**Success response (200 OK)**

```json
{
    "data": {
        "success": true
    }
}
```

## Ban a user

### POST /auth/admin/ban-user

Ban the specified user account; the user cannot sign in after being banned.

#### Request parameters

```json
{
    "userId": "123456",
    "banReason": "Violated terms of service",
    "banExpiresIn": 86400
}
```

#### Parameter description

| Parameter           | Type   | Required | Description                           |
| -------------- | ------ | ---- | ------------------------------ |
| `userId`       | string | Yes   | ID of the user to ban                |
| `banReason`    | string | No   | Reason for the ban                       |
| `banExpiresIn` | number | No   | Ban duration (seconds); permanent if omitted |

#### Response example

**Success response (200 OK)**

```json
{
    "data": {
        "success": true
    }
}
```

## Unban a user

### POST /auth/admin/unban-user

Lift the user's ban status.

#### Request parameters

```json
{
    "userId": "123456"
}
```

#### Response example

**Success response (200 OK)**

```json
{
    "data": {
        "success": true
    }
}
```

## Get user sessions

### POST /auth/admin/list-user-sessions

Get all active sessions of the specified user.

#### Request parameters

```json
{
    "userId": "123456"
}
```

#### Response example

**Success response (200 OK)**

```json
{
    "data": {
        "sessions": [
            {
                "id": "session_123",
                "token": "session_token_xxx",
                "ipAddress": "192.168.1.1",
                "userAgent": "Mozilla/5.0...",
                "createdAt": "2024-01-01T00:00:00Z",
                "expiresAt": "2024-01-02T00:00:00Z",
                "active": true
            }
        ]
    }
}
```

## Revoke a user session

### POST /auth/admin/revoke-user-session

Revoke the specified user session.

> This is the original better-auth admin plugin endpoint; its input is `sessionToken`, intended only for internal server use or direct administrator access. The admin console now uses `POST /api/admin/sessions/{id}/revoke` instead (by session ID, no longer exposing the token; see [Administrator API](./admin#revoke-a-single-session-by-session-id)).

#### Request parameters

```json
{
    "sessionToken": "session_token_xxx"
}
```

#### Response example

**Success response (200 OK)**

```json
{
    "data": {
        "success": true
    }
}
```

## Revoke all user sessions

### POST /auth/admin/revoke-user-sessions

Revoke all sessions of the specified user; the user must sign in again.

#### Request parameters

```json
{
    "userId": "123456"
}
```

#### Response example

**Success response (200 OK)**

```json
{
    "data": {
        "success": true
    }
}
```

## Administrator role sync

### POST /admin/sync-admin-role

Synchronize a user's administrator role, supporting automatic synchronization, manual addition or removal of administrator permission.

#### Request parameters

```json
{
    "userId": "123456",
    "action": "sync"
}
```

#### Parameter description

| Parameter     | Type   | Required | Description                              |
| -------- | ------ | ---- | --------------------------------- |
| `userId` | string | Yes   | User ID                           |
| `action` | string | Yes   | Operation type: `sync`, `add`, `remove` |

#### Operation types

-   **sync**: automatic sync, adds the administrator role based on the `ADMIN_USER_IDS` environment variable
-   **add**: manually add the administrator role
-   **remove**: manually remove the administrator role (you cannot remove your own permission)

#### Response example

**Success response (200 OK)**

```json
{
    "success": true,
    "message": "Administrator role synchronized successfully",
    "data": {
        "userId": "123456",
        "action": "sync"
    }
}
```

## Error codes

| Status code | Error type              | Description                     |
| ------ | --------------------- | ------------------------ |
| 400    | Bad Request           | Invalid request parameters             |
| 401    | Unauthorized          | Not signed in or invalid token         |
| 403    | Forbidden             | Insufficient permissions; administrator permission required |
| 404    | Not Found             | User does not exist               |
| 409    | Conflict              | User already exists (email conflict)   |
| 500    | Internal Server Error | Internal server error           |

## Security notes

1. **Permission verification**: all user management endpoints require administrator permission
2. **Operation restrictions**: administrators cannot delete or ban their own account
3. **Sensitive information**: sensitive information such as user passwords is never returned in responses
4. **Audit logs**: all management operations are recorded in the system logs

## Example code

### JavaScript

```javascript
// Get the user list
async function getUsers(query = {}) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null) params.set(key, String(value));
    });
    const response = await fetch(
        `https://auth.example.com/api/auth/admin/list-users?${params}`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    return await response.json();
}

// Create a user
async function createUser(userData) {
    const response = await fetch(
        "https://auth.example.com/api/auth/admin/create-user",
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(userData),
        }
    );

    return await response.json();
}

// Ban a user
async function banUser(userId, banReason, banExpiresIn) {
    const response = await fetch(
        "https://auth.example.com/api/auth/admin/ban-user",
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                userId,
                banReason,
                banExpiresIn,
            }),
        }
    );

    return await response.json();
}
```

### Python

```python
import requests

class AuthUserAPI:
    def __init__(self, base_url, session_token):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.cookies.set('better-auth.session_token', session_token)

    def get_users(self, **query):
        url = f'{self.base_url}/api/auth/admin/list-users'
        response = self.session.get(url, params=query)
        return response.json()

    def create_user(self, name, email, password, role='user'):
        url = f'{self.base_url}/api/auth/admin/create-user'
        data = {
            'name': name,
            'email': email,
            'password': password,
            'role': role
        }
        response = self.session.post(url, json=data)
        return response.json()

    def ban_user(self, user_id, ban_reason=None, ban_expires_in=None):
        url = f'{self.base_url}/api/auth/admin/ban-user'
        data = {'userId': user_id}
        if ban_reason:
            data['banReason'] = ban_reason
        if ban_expires_in:
            data['banExpiresIn'] = ban_expires_in
        response = self.session.post(url, json=data)
        return response.json()
```
