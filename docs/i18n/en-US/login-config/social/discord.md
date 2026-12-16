# Discord login configuration guide

<!-- zh-source: docs/login-config/social/discord.md -->

Discord is a popular gaming and community chat platform, suitable for gaming and community applications.

## Prerequisites

- A Discord account
- An application created in the Discord Developer Portal

## Configuration steps

### 1. Open the Discord Developer Portal

1. Open the [Discord Developer Portal](https://discord.com/developers/applications)
2. Sign in with your Discord account

### 2. Create a new application

1. Click the **New Application** button
2. Enter the application name: `Caomei Auth`
3. Read and agree to the Developer Terms of Service
4. Click **Create**

### 3. Configure application information

On the **General Information** page:

1. Upload an application icon (optional)
2. Add an application description
3. Set application tags (optional)

### 4. Configure OAuth2 settings

1. In the left menu, choose **OAuth2** > **General**
2. Add the redirect URI in the **Redirects** section:
   - Production: `https://yourdomain.com/api/auth/callback/discord`
   - Development: `http://localhost:3000/api/auth/callback/discord`
3. Click **Save Changes**

### 5. Get the client credentials

On the **OAuth2** > **General** page, get:

- **Client ID**: the application client ID
- **Client Secret**: click **Reset Secret** to generate a new secret

### 6. Configure environment variables

Add the following to your project's `.env` file:

```env
# Discord login configuration
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
```

### 7. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

Discord login retrieves the following user information by default:

- User ID and username
- User avatar
- Email address (if the user chooses to share it)
- Discord tag (such as User#1234)

## Available scopes

```javascript
// Scopes you can request
const scopes = [
    'identify',          // Basic user information
    'email',            // Email address
    'guilds',           // Servers the user is in
    'guilds.join',      // Add the user to a server
    'connections',      // The user's third-party connections
    'bot'              // Add a bot to a server
];
```

## Test login

1. Open the sign-in page
2. Click the Discord sign-in button
3. Sign in and authorize on the Discord authorization page
4. After signing in successfully, you are redirected back to the application

## Frequently asked questions

### 1. Invalid OAuth2 redirect_uri

**Cause**: the redirect URI does not match

**Solution**:
- Check the redirect URI configuration in the Discord Developer Portal
- Make sure the URI matches exactly

### 2. Invalid client credentials

**Cause**: wrong client ID or secret

**Solution**:
- Check whether the environment variables are set correctly
- Regenerate the client secret

## Brand guidelines

Recommendations for the Discord sign-in button:

- **Color**: use the official Discord color `#5865F2`
- **Icon**: use the official Discord icon
- **Text**: "Sign in with Discord" or "Continue with Discord"

## Related links

- [Discord Developer Portal](https://discord.com/developers/applications)
- [Discord OAuth2 documentation](https://discord.com/developers/docs/topics/oauth2)
