# Google login configuration guide

<!-- zh-source: docs/login-config/social/google.md -->

Google has the largest user base in the world and is one of the most important social login providers.

## Prerequisites

- A Google account
- A project and OAuth 2.0 client created in the Google Cloud Console

## Configuration steps

### 1. Create a Google Cloud project

1. Open the [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Click the project selector at the top
4. Click **New Project**
5. Enter a project name (such as `caomei-auth`)
6. Choose an organization (if any)
7. Click **Create**

### 2. Enable the Google+ API

1. Select your project in the Google Cloud Console
2. In the left menu, choose **APIs & Services** > **Library**
3. Search for "Google+ API" or "People API"
4. Open it and click **Enable**

### 3. Configure the OAuth consent screen

1. In the left menu, choose **APIs & Services** > **OAuth consent screen**
2. Choose the user type:
    - **Internal**: only for users within a Google Workspace organization
    - **External**: available to all Google users
3. Fill in the application details:
    - **App name**: `Caomei Auth`
    - **User support email**: your email address
    - **App logo**: optional, upload an application icon
    - **Application home page link**: `https://yourdomain.com`
    - **Application privacy policy link**: `https://yourdomain.com/privacy`
    - **Application terms of service link**: `https://yourdomain.com/terms`
    - **Authorized domains**: add your domain (such as `yourdomain.com`)
4. In the **Scopes** section, add the following scopes:
    - `../auth/userinfo.email`
    - `../auth/userinfo.profile`
    - `openid`
5. Save and continue

### 4. Create an OAuth 2.0 Client ID

1. In the left menu, choose **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Choose the application type: **Web application**
4. Enter a name: `Caomei Auth Web client`
5. Configure the redirect URI:
    - **Authorized redirect URIs**: `https://yourdomain.com/api/auth/callback/google`
    - For local development, add: `http://localhost:3000/api/auth/callback/google`
6. Click **Create**

### 5. Get the client credentials

After creation succeeds, you receive:

- **Client ID**: ends with `.apps.googleusercontent.com`
- **Client secret**: a randomly generated string

### 6. Configure environment variables

Add the following to your project's `.env` file:

```env
# Google login configuration
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 7. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

Google login retrieves the following user information by default:

- Basic personal information (name, avatar and so on)
- Email address
- User ID
- Profile information

## Test login

1. Open the sign-in page
2. Click the Google sign-in button
3. Choose an account on the Google authorization page and click **Allow**
4. After signing in successfully, you are redirected back to the application

## Publishing to production

### Verification status

Google OAuth applications have the following statuses:

1. **Testing**: only users added to the test user list can sign in
2. **Published**: any Google user can sign in

### Publishing process

1. Make sure the OAuth consent screen information is complete
2. Click **Publish app** on the **OAuth consent screen** page
3. If the application needs sensitive scopes, Google review may be required
4. After approval, the application is available to all users

### Adding test users

Before publishing, you can add test users:

1. On the **OAuth consent screen** page
2. Scroll to the **Test users** section
3. Click **Add users**
4. Enter the Google email address of the test user

## Security notes

### Production

1. **Domain verification**: make sure the correct authorized domains are added in the Google Cloud Console
2. **HTTPS requirement**: HTTPS is required in production
3. **Protect the secret**: store the Client Secret securely
4. **Rotate regularly**: rotate the client secret regularly

### Monitoring and logging

1. Monitor API usage in the Google Cloud Console
2. Review sign-in statistics and error logs
3. Set quotas and limits

## Frequently asked questions

### 1. redirect_uri_mismatch error

**Cause**: the redirect URI does not match

**Solution**:
- Check the redirect URI configured in the Google Cloud Console
- Make sure the URI matches exactly (including protocol, domain, port and path)
- Make sure to use `http://localhost:3000` for local development

### 2. invalid_client_id error

**Cause**: wrong Client ID or the API is not enabled

**Solution**:
- Check whether the `GOOGLE_CLIENT_ID` environment variable is correct
- Make sure the Google+ API or People API is enabled
- Check whether the correct project is selected

### 3. access_denied error

**Cause**: the user denied authorization or the application is not published

**Solution**:
- Make sure the application is published or the user is in the test user list
- Check whether the OAuth consent screen configuration is complete
- Make sure the requested scopes are correct

### 4. The application requires verification

**Cause**: the application requested sensitive scopes and needs Google review

**Solution**:
- Remove unnecessary scope requests
- Submit the application to Google for review
- Use test users while review is pending

## Google brand guidelines

Requirements for the Google sign-in button:

- **Color**: use the official Google blue `#4285f4`
- **Icon**: use the Google "G" icon
- **Text**: "Sign in with Google" or "Continue with Google"
- **Button style**: follow the Google sign-in button design guidelines

## Advanced configuration

### Requesting additional scopes

If you need to access the user's Gmail, Drive and other services, you can request additional scopes:

```javascript
// Request additional scopes
await authClient.signIn.social({
    provider: "google",
    scope: "openid profile email https://www.googleapis.com/auth/drive.readonly",
});
```

Common scopes:
- `https://www.googleapis.com/auth/drive.readonly`: read-only access to Google Drive
- `https://www.googleapis.com/auth/gmail.readonly`: read-only access to Gmail
- `https://www.googleapis.com/auth/calendar.readonly`: read-only access to Google Calendar

### Getting a refresh token

If you need long-term access to user data, you need to request a refresh token:

```javascript
await authClient.signIn.social({
    provider: "google",
    accessType: "offline", // Request a refresh token
    prompt: "consent", // Force the consent screen to appear
});
```

## API quotas and limits

### Default quotas

Google APIs have default request quotas:
- 10,000 requests per day
- 100 requests per 100 seconds
- 50 requests per 100 seconds per user

### Increasing quotas

If you need higher quotas:
1. Request a quota increase in the Google Cloud Console
2. Or enable billing on the account for higher quotas

## Related links

- [Google OAuth 2.0 documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Google sign-in button guidelines](https://developers.google.com/identity/branding-guidelines)
- [Google API scopes](https://developers.google.com/identity/protocols/oauth2/scopes)
