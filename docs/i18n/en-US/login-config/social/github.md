# GitHub login configuration guide

<!-- zh-source: docs/login-config/social/github.md -->

GitHub is the preferred social login provider for developers, with simple configuration and a large user base.

## Prerequisites

- A GitHub account
- A GitHub OAuth App to create

## Configuration steps

### 1. Create a GitHub OAuth App

1. Sign in to [GitHub](https://github.com)
2. Click your avatar in the top-right corner and choose **Settings**
3. Choose **Developer settings** in the left menu
4. Choose **OAuth Apps**
5. Click the **New OAuth App** button

### 2. Fill in the application details

On the create application page, fill in the following:

- **Application name**: `Caomei Auth` (or your application name)
- **Homepage URL**: `https://yourdomain.com` (your application home page)
- **Application description**: application description (optional)
- **Authorization callback URL**: `https://yourdomain.com/api/auth/callback/github`

> **For local development**: use `http://localhost:3000/api/auth/callback/github` as the callback URL

### 3. Get the client credentials

After creating the application, you receive:

- **Client ID**: the public application identifier
- **Client Secret**: the confidential application secret (click Generate a new client secret to create one)

### 4. Configure environment variables

Add the following to your project's `.env` file:

```env
# GitHub login configuration
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

### 5. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

GitHub login retrieves the following user information by default:

- Basic personal information (username, avatar and so on)
- Email address (if public)
- User ID

## Test login

1. Open the sign-in page
2. Click the GitHub sign-in button
3. Click **Authorize** on the GitHub authorization page
4. After signing in successfully, you are redirected back to the application

## Security notes

### Production

1. **Use HTTPS**: GitHub requires HTTPS in production
2. **Protect the secret**: store the Client Secret securely and never commit it to the repository
3. **Callback URL**: make sure the callback URL matches exactly to avoid redirect attacks

### Development

1. **Local callback**: you can use `http://localhost:3000` during development
2. **Multiple environments**: create separate OAuth Apps for different environments

## Frequently asked questions

### 1. redirect_uri_mismatch error

**Cause**: the callback URL does not match

**Solution**:
- Check the callback URL configured in the GitHub OAuth App
- Make sure the URL matches exactly (including protocol, domain, port and path)

### 2. invalid_client_id error

**Cause**: wrong or missing Client ID

**Solution**:
- Check whether the `GITHUB_CLIENT_ID` environment variable is correct
- Make sure there are no extra spaces or special characters

### 3. invalid_client_secret error

**Cause**: wrong Client Secret

**Solution**:
- Check whether the `GITHUB_CLIENT_SECRET` environment variable is correct
- Regenerate the Client Secret in the GitHub OAuth App settings

### 4. Cannot get the email address

**Cause**: the user set their email to private

**Solution**:
- GitHub users can make their email public in settings
- The application should handle missing emails by generating a temporary email automatically

## GitHub OAuth App management

### View application statistics

On the GitHub OAuth App settings page you can view:
- The number of authorized users
- The list of authorized users
- API usage statistics

### Revoke user authorization

Users can revoke authorization for the application in GitHub settings:

1. Go to GitHub **Settings**
2. Choose **Applications**
3. Find the application under **Authorized OAuth Apps**
4. Click **Revoke** to revoke authorization

### Update application settings

You can update the following in the GitHub OAuth App settings at any time:
- Application name and description
- Homepage URL
- Callback URL
- Regenerate the Client Secret

## Brand guidelines

Recommendations for the GitHub sign-in button:

- **Color**: use the official GitHub black `#24292e`
- **Icon**: use the official GitHub icon
- **Text**: "Continue with GitHub" or "Sign in with GitHub"
- **Style**: follow GitHub's brand guidelines

## Advanced configuration

### Requesting additional scopes

If you need access to the user's repositories, organizations and so on, you can request additional scopes:

```javascript
// Specify additional scopes in the front-end request
await authClient.signIn.social({
    provider: "github",
    scope: "user:email repo",
});
```

Common scopes:
- `user:email`: access the private email address
- `read:user`: read the user profile
- `repo`: access public and private repositories
- `read:org`: read organization information

### Webhook configuration

GitHub OAuth Apps support Webhooks to receive notifications about authorization changes:

1. Add a Webhook URL in the OAuth App settings
2. Configure the event types to receive
3. Handle Webhook request verification and events

## Related links

- [GitHub OAuth App documentation](https://docs.github.com/en/developers/apps/building-oauth-apps)
- [GitHub API documentation](https://docs.github.com/en/rest)
- [GitHub OAuth scopes](https://docs.github.com/en/developers/apps/building-oauth-apps/scopes-for-oauth-apps)
