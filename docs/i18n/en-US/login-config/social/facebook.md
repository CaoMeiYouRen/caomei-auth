# Facebook login configuration guide

<!-- zh-source: docs/login-config/social/facebook.md -->

Facebook reaches users worldwide and is a common third-party login option. This page explains how to complete the Facebook login integration in Caomei Auth.

## Prerequisites

-   A Facebook developer account
-   An application created in [Facebook for Developers](https://developers.facebook.com/)
-   The application is in development or live status

## Configuration steps

### 1. Create or select a Facebook application

1. Sign in to the [Facebook Developer Portal](https://developers.facebook.com/apps/)
2. Click **Create App** to create a new application, or select an existing one
3. Choose the **Consumer** application type and complete the basic information
4. Enable the **Facebook Login** product in the application dashboard

### 2. Configure the OAuth callback URL

1. In the left menu, choose **Facebook Login > Settings**
2. In the **Valid OAuth Redirect URIs** field, add:
    - Local development: `http://localhost:3000/api/auth/callback/facebook`
    - Production: `https://your-domain.com/api/auth/callback/facebook`
3. If you changed the Better Auth base route in the project, update the callback URLs above as well

> ⚠️ **Reminder**: the callback URL must match exactly (including protocol, domain, port and path), otherwise a `redirect_uri_mismatch` error occurs.

### 3. Get the client credentials

On the **App Settings > Basic** page, get the following:

-   **App ID**: maps to `FACEBOOK_CLIENT_ID`
-   **App Secret**: maps to `FACEBOOK_CLIENT_SECRET`

Keep the App Secret safe and do not expose it in front-end code.

### 4. Configure environment variables

Add the following to your project's `.env` file or the deployment platform's environment variables:

```env
# Facebook login configuration
FACEBOOK_CLIENT_ID=your_facebook_client_id
FACEBOOK_CLIENT_SECRET=your_facebook_client_secret

# Optional configuration (comma-separated)
# email,public_profile are included by default; only add extra permissions here
FACEBOOK_SCOPES=pages_read_engagement
FACEBOOK_FIELDS=id,name,email,picture

# Facebook Login for Business (optional)
FACEBOOK_CONFIG_ID=your_facebook_config_id
```

-   `FACEBOOK_SCOPES`: additional requested permissions (better-auth already includes `email,public_profile` by default; this item appends to them rather than replacing them; phase 28 M4 evidence)
-   `FACEBOOK_FIELDS`: additional user fields to retrieve
-   `FACEBOOK_CONFIG_ID`: used for Facebook Login for Business configuration

After updating the environment variables, restart the application for the configuration to take effect.

## Login flow

The front end can trigger Facebook login through better-auth's `signIn.social` method:

```typescript
const data = await authClient.signIn.social({
    provider: "facebook",
});
```

To sign in with an existing Facebook token, pass an ID Token or Access Token:

```typescript
const data = await authClient.signIn.social({
    provider: "facebook",
    idToken: {
        token: idToken,
        accessToken,
    },
});
```

When `idToken` is provided, no redirect happens; this suits use with mobile / client SDKs.

## Frequently asked questions

### App not approved

-   If access is restricted, make sure the application has been submitted for review and received the required permissions
-   In development mode only test users can sign in; add test accounts in the Facebook dashboard

### `redirect_uri_mismatch`

-   Make sure the callback URL matches the Facebook dashboard configuration exactly
-   Local development and production need separately configured addresses

### `Invalid Scopes` or insufficient permissions

-   Check whether `FACEBOOK_SCOPES` is filled in correctly
-   Confirm that the requested permissions have been approved by Facebook

## Security recommendations

-   Use HTTPS as the callback URL in production
-   Rotate `FACEBOOK_CLIENT_SECRET` regularly
-   Do not leak sensitive credentials in client-side code or logs

## Related resources

-   [Facebook Login official documentation](https://developers.facebook.com/docs/facebook-login/)
-   [Permissions Reference](https://developers.facebook.com/docs/permissions/reference)
-   [Better Auth - Facebook Provider](https://www.better-auth.com/docs/social/facebook)
