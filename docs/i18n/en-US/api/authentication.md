# Authentication API

<!-- zh-source: docs/api/authentication.md -->

Caomei Auth is built on [better-auth](https://www.better-auth.com/) and provides a complete authentication solution.

## Basic information

-   **API base URL**: `https://auth.example.com/api/auth`
-   **Authentication framework**: [better-auth](https://www.better-auth.com/)
-   **Authentication method**: Session Cookie (better-auth endpoints) / Bearer Token (OIDC userinfo)
-   **Data format**: JSON
-   **Character encoding**: UTF-8

## Official documentation

For the complete authentication API documentation, refer to the better-auth official documentation:

📖 **[better-auth official documentation](https://www.better-auth.com/docs)**

### Core feature documentation links

| Feature          | Official documentation link                                                                      |
| ------------- | --------------------------------------------------------------------------------- |
| User sign-up / sign-in | [Authentication](https://www.better-auth.com/docs/concepts/users-accounts)        |
| Session management      | [Sessions](https://www.better-auth.com/docs/concepts/sessions)                    |
| Email verification      | [Email Verification](https://www.better-auth.com/docs/plugins/email-verification) |
| Username login    | [Username Plugin](https://www.better-auth.com/docs/plugins/username)              |
| Phone number verification    | [Phone Number Plugin](https://www.better-auth.com/docs/plugins/phone-number)      |
| Email OTP      | [Email OTP Plugin](https://www.better-auth.com/docs/plugins/email-otp)            |
| Magic link      | [Magic Link Plugin](https://www.better-auth.com/docs/plugins/magic-link)          |
| Anonymous login      | [Anonymous Plugin](https://www.better-auth.com/docs/plugins/anonymous)            |
| Two-factor authentication    | [Two Factor Plugin](https://www.better-auth.com/docs/plugins/two-factor)          |
| Social login      | [Social Providers](https://www.better-auth.com/docs/concepts/social-providers)    |
| Administrator features    | [Admin Plugin](https://www.better-auth.com/docs/plugins/admin)                    |

## Caomei Auth specific configuration

### Supported login methods

Caomei Auth configures the following login methods:

1. **Email + password**
2. **Username + password**
3. **Phone number + verification code**
4. **Email verification code (OTP)**
5. **Magic link**
6. **Anonymous login**
7. **Social login**:
    - GitHub
    - Google
    - Microsoft
    - Discord
    - Facebook
    - Apple
    - Twitter
    - Weibo
    - QQ
    - WeChat
    - Douyin

### API endpoint examples

All authentication APIs are prefixed with `/api/auth`:

```javascript
// Email sign-up
POST /api/auth/sign-up/email

// Email sign-in
POST /api/auth/sign-in/email

// Username sign-in
POST /api/auth/sign-in/username

// Phone number sign-in
POST /api/auth/phone-number/sign-in

// Get the session
GET /api/auth/get-session

// Sign out
POST /api/auth/sign-out
```

### Client integration

Integrating with the better-auth client library is recommended:

```typescript
import { createAuthClient } from "better-auth/client";

const authClient = createAuthClient({
    baseURL: "https://auth.example.com",
});

// Email sign-up
const { data, error } = await authClient.signUp.email({
    email: "user@example.com",
    password: "password123",
    name: "username",
});

// Email sign-in
const { data, error } = await authClient.signIn.email({
    email: "user@example.com",
    password: "password123",
});

// Get the session
const { data: session } = await authClient.getSession();
```

For detailed client usage, see: [better-auth Client Documentation](https://www.better-auth.com/docs/concepts/client)

## Environment configuration

### Required environment variables

```env
# Authentication secret
AUTH_SECRET=your-secret-key-here

# Database connection
DATABASE_URL=postgresql://user:password@localhost:5432/caomei_auth

# Email service (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Social login (optional)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

```

### Optional environment variables

```env
# SMS service
SMS_PROVIDER=aliyun
ALIYUN_ACCESS_KEY_ID=your-access-key
ALIYUN_ACCESS_KEY_SECRET=your-secret-key

# Redis cache
REDIS_URL=redis://localhost:6379

# Administrator user ID list
ADMIN_USER_IDS=user1,user2,user3
```

## Error handling

better-auth uses standard HTTP status codes and error formats. Common errors:

```json
{
    "message": "Invalid email or password",
    "code": "INVALID_CREDENTIALS"
}
```

For detailed error handling, see: [better-auth Error Handling](https://www.better-auth.com/docs/concepts/error-handling)

## Security features

Caomei Auth enables the following security features:

-   ✅ **Password hashing**: stored encrypted with bcrypt
-   ✅ **Session management**: secure session tokens
-   ✅ **CSRF protection**: built-in CSRF protection
-   ✅ **Rate limiting**: API request frequency limits
-   ✅ **Email verification**: configurable email verification
-   ✅ **Two-factor authentication**: TOTP and backup codes
-   ✅ **Security headers**: sets security-related HTTP headers

## Quick start

1. **Create an authentication client**:

```typescript
import { createAuthClient } from "better-auth/client";

const auth = createAuthClient({
    baseURL: "https://your-auth-domain.com",
});
```

2. **Implement the sign-in flow**:

```typescript
// Sign up a user
const signUp = async () => {
    const { data, error } = await auth.signUp.email({
        email: "user@example.com",
        password: "password123",
        name: "username",
    });

    if (error) {
        console.error("Sign-up failed:", error);
        return;
    }

    console.log("Sign-up succeeded:", data);
};

// Sign in a user
const signIn = async () => {
    const { data, error } = await auth.signIn.email({
        email: "user@example.com",
        password: "password123",
    });

    if (error) {
        console.error("Sign-in failed:", error);
        return;
    }

    console.log("Sign-in succeeded:", data);
};
```

3. **Get user information**:

```typescript
const { data: session } = await auth.getSession();

if (session) {
    console.log("Current user:", session.user);
} else {
    console.log("The user is not signed in");
}
```

## More resources

-   📖 [better-auth complete documentation](https://www.better-auth.com/docs)
-   🎯 [better-auth example projects](https://github.com/better-auth/better-auth/tree/main/examples)
-   🚀 [Quick start guide](../usage/getting-started.md)
-   🛠️ [Best practices](/docs/development/best-practices) (Chinese)
-   🔧 [Troubleshooting](../usage/troubleshooting.md)

If you need to learn about other Caomei Auth APIs (such as administrator features and file uploads), see the corresponding documentation pages.
