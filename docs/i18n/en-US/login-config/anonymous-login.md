# Anonymous login configuration guide

<!-- zh-source: docs/login-config/anonymous-login.md -->

Anonymous login lets users try application features without signing up, providing the lowest-friction way to get started.

## What is anonymous login

Anonymous login is a special authentication method: users do not need to provide:

- username
- password
- email address
- phone number
- third-party social account

The system automatically creates a temporary account for the anonymous user, who can start using the application immediately.

## When to use it

Anonymous login suits the following scenarios:

### 1. Product trials
- Let users quickly try the core features of the product
- Lower the sign-up barrier
- Improve conversion

### 2. Temporary use
- Temporary visitors who need short-term access
- Scenarios where user data does not need to be kept
- Quick prototype validation

### 3. User onboarding
- New-user onboarding flows
- Feature demos and tutorials
- A/B tests

## Configuration steps

### 1. Enable anonymous login

Add the following to your project's `.env` file:

```env
# Enable anonymous login
ANONYMOUS_LOGIN_ENABLED=true

# Domain used to generate anonymous user email addresses (optional)
ANONYMOUS_EMAIL_DOMAIN_NAME='anonymous.com'

# Domain used to generate temporary email addresses (optional)
TEMP_EMAIL_DOMAIN_NAME='example.com'
```

### 2. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

### 3. Verify the configuration

Open the sign-in page; the anonymous login button should be visible.

## How to use it

### Front-end usage

```vue
<template>
    <div class="anonymous-login">
        <button @click="anonymousLogin" class="btn-anonymous">
            <i class="mdi mdi-lock"></i>
            One-click anonymous login
        </button>
    </div>
</template>

<script setup>
import { authClient } from "@/lib/auth-client";

const anonymousLogin = async () => {
    try {
        await authClient.signIn.anonymous();
        // Login succeeded, redirect to the home page
        await navigateTo("/");
    } catch (error) {
        console.error("Anonymous login failed:", error);
    }
};
</script>
```

### Programmatic call

```javascript
// Anonymous login
await authClient.signIn.anonymous();

// Check whether the current user is anonymous
const { data: session } = await authClient.useSession();
if (session?.user?.isAnonymous) {
    console.log("The current user is anonymous");
}
```

## Anonymous user characteristics

### Automatically generated information

The system automatically generates the following for anonymous users:

- **User ID**: a unique ID generated with the Snowflake algorithm
- **Username**: format `匿名用户_{random_id}`
- **Email**: format `{random_id}@anonymous.com`
- **Avatar**: the default avatar or a randomly generated avatar
- **Created at**: the current timestamp

### Permissions and restrictions

Anonymous users usually have the following restrictions:

- Cannot modify personal information
- Some advanced features may be restricted
- Data may be cleaned up periodically
- The account cannot be recovered if the session is lost

## Account conversion

### Upgrading an anonymous user

An anonymous user can be converted into a regular user:

```javascript
// Link an email to become a regular user
await authClient.linkEmail({
    email: "user@example.com",
    password: "newpassword",
});

// Link a social account to become a regular user
await authClient.linkSocial({
    provider: "github",
});
```

## Security considerations

### Data protection

1. **Sensitive data**: avoid storing sensitive information in anonymous user accounts
2. **Data isolation**: keep anonymous user data isolated from regular users
3. **Periodic cleanup**: regularly clean up inactive anonymous accounts

### Abuse prevention

1. **IP limits**: limit how many anonymous accounts a single IP can create
2. **Time limits**: limit the lifetime of anonymous accounts
3. **Feature limits**: restrict certain actions for anonymous users

## Environment variable configuration

```env
# Whether to enable anonymous login
ANONYMOUS_LOGIN_ENABLED=true

# Anonymous user email domain
ANONYMOUS_EMAIL_DOMAIN_NAME='anonymous.com'

# Temporary email domain
TEMP_EMAIL_DOMAIN_NAME='example.com'
```

## Frequently asked questions

### 1. The anonymous login button does not appear

**Cause**: the environment variables are not configured correctly

**Solution**:
```env
# Make sure the environment variable is set correctly
ANONYMOUS_LOGIN_ENABLED=true
```

### 2. Anonymous users cannot access certain features

**Cause**: the feature requires the permissions of an authenticated user

**Solution**:
- Check the permission control logic
- Adjust the permission settings for anonymous users
- Guide the user to sign up for full permissions

### 3. Anonymous user data is lost

**Cause**: the session expired or the browser data was cleared

**Solution**:
- Extend the session lifetime
- Provide data export
- Guide the user to sign up in time
