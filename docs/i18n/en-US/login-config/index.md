# Login configuration

<!-- zh-source: docs/login-config/index.md -->

Caomei Auth supports multiple login methods; you can enable and configure different login options as needed.

## Supported login methods

### Basic login methods

#### [Email login configuration](/docs/login-config/email-login) (Chinese)

-   Email + password login
-   Email verification code login
-   Email service configuration

#### [SMS login configuration](/docs/login-config/sms-login) (Chinese)

-   Phone number + password login
-   SMS verification code login
-   SMS service configuration

#### [Anonymous login configuration](./anonymous-login)

-   Temporary account login
-   Guest mode access

### Social login methods

#### International social media

-   [GitHub](/docs/login-config/social/github) (Chinese) - a developer-friendly login method
-   [Google](/docs/login-config/social/google) (Chinese) - the most widely used social login
-   [Microsoft](/docs/login-config/social/microsoft) (Chinese) - enterprise application integration
-   [Discord](/docs/login-config/social/discord) (Chinese) - gaming and community applications
-   [Facebook](/docs/login-config/social/facebook) (Chinese) - a social platform with global reach
-   [Apple](/docs/login-config/social/apple) (Chinese) - iOS ecosystem integration
-   [Twitter](/docs/login-config/social/twitter) (Chinese) - social media integration

#### Regional social media

-   [Weibo](/docs/login-config/social/weibo) (Chinese) - a leading social platform in China
-   [QQ](/docs/login-config/social/qq) (Chinese) - Tencent ecosystem integration
-   [WeChat](/docs/login-config/social/wechat) (Chinese) - WeChat ecosystem integration
-   [Douyin](/docs/login-config/social/douyin) (Chinese) - ByteDance ecosystem

## Configuration priority

The configuration and display of login methods follow these rules:

### Basic login methods

-   **Username + password login** - always enabled, no configuration required
-   **Email + password login** - always enabled, no configuration required
-   **Phone number + password login** - controlled by the `NUXT_PUBLIC_PHONE_ENABLED` or `PHONE_CHANNEL` environment variable

### Verification code login methods

-   **Email verification code login** - requires an email service (SMTP)
-   **SMS verification code login** - requires an SMS service and phone number support enabled

### Social login methods

-   **Built-in social login** (GitHub, Google, Microsoft and so on) - controlled by the corresponding `CLIENT_ID` environment variable
-   **Custom social login** (WeChat, QQ, Weibo and so on) - controlled by the corresponding `CLIENT_ID` environment variable
-   **Anonymous login** - controlled by the `ANONYMOUS_LOGIN_ENABLED` environment variable

### Priority rules

1. **Environment variable control** - whether a login option is shown mainly depends on whether the corresponding environment variable is present
2. **Feature dependencies** - some login methods depend on specific service configurations (such as email and SMS services)
3. **Enabled by default** - username and email password login are enabled by default and need no extra configuration

## Environment variable overview

### Basic configuration

```env
# Email login
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# SMS login
NUXT_PUBLIC_PHONE_ENABLED=true
PHONE_CHANNEL=spug
SPUG_TEMPLATE_ID=your-template-id

# Anonymous login
ANONYMOUS_LOGIN_ENABLED=true
```

### Social login configuration

```env
# GitHub
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Google
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Facebook
FACEBOOK_CLIENT_ID=your-facebook-client-id
FACEBOOK_CLIENT_SECRET=your-facebook-client-secret

# Microsoft
MICROSOFT_CLIENT_ID=your-microsoft-client-id
MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret

# More social login configuration...
```

## Security considerations

### Client secret security

-   Never expose the client secret in client-side code
-   Rotate the client secret regularly
-   Store sensitive information in environment variables

### Redirect URI configuration

-   Make sure the redirect URI uses HTTPS
-   Restrict redirect URI domains with an allowlist
-   Avoid wildcard redirect URIs

### Permission scope control

-   Request only the user permissions that are necessary
-   Clearly explain to the user what each permission is used for
-   Support incremental authorization of permissions

## Test configuration

### Development environment testing

```bash
# Start the development server
pnpm dev

# Test email sending
curl -X POST http://localhost:3000/api/auth/email-otp/send-verification-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "type": "sign-in"}'

# Test SMS sending
curl -X POST http://localhost:3000/api/auth/phone-number/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+86138****8888"}'
```

### Social login testing

1. Configure the client ID and secret of the test application
2. Set the correct redirect URI
3. Open the sign-in page in a browser to test

## Frequently asked questions

### Email sending fails

-   Check the SMTP server configuration
-   Verify the email password or app password
-   Confirm the security settings of your email provider

### SMS sending fails

-   Verify the SMS provider's API configuration
-   Check whether the SMS template has been approved
-   Confirm the phone number format is correct

### Social login fails

-   Check whether the client ID and secret are correct
-   Verify the redirect URI configuration
-   Confirm whether the application has passed review

## Best practices

### 1. Combine multiple login methods

Enable several login methods at the same time so users can choose:

-   Email login (basic)
-   Social login (convenient)
-   Verification code login (secure)

### 2. Progressive configuration

Configure login methods in the following order:

1. Configure email login first
2. Then add mainstream social login (GitHub, Google)
3. Finally add other login methods based on your user base

### 3. User experience optimization

-   Provide clear descriptions of the login options
-   Support linking and unlinking login methods
-   Guide new users through onboarding

## Next steps

Choose the login method you want to configure and open its detailed guide:

-   If this is your first configuration, start with [Email login configuration](/docs/login-config/email-login) (Chinese)
-   For a quick integration, see [Social login configuration](/docs/login-config/social/github) (Chinese)
-   To support users in China, configure [WeChat](/docs/login-config/social/wechat) (Chinese) or [QQ](/docs/login-config/social/qq) (Chinese) login
