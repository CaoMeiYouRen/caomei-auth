# Weibo login configuration guide

<!-- zh-source: docs/login-config/social/weibo.md -->

Weibo is a mainstream social media platform in China, suitable for applications aimed at Chinese users.

## Prerequisites

- A Weibo account
- An application created on the Weibo Open Platform
- Developer verification completed

## Configuration steps

### 1. Register as a Weibo developer

1. Open the [Weibo Open Platform](https://open.weibo.com/)
2. Sign in with your Weibo account
3. Complete developer identity verification (individual or enterprise)
4. Wait for review approval

### 2. Create an application

1. Sign in to the Weibo Open Platform
2. Click **Management Center** > **My Applications**
3. Click **Get started** or **Create application**
4. Choose the application type: **Website**
5. Fill in the application details:
   - **Application name**: `Caomei Auth`
   - **Application category**: choose a suitable category
   - **Application description**: describe the application features in detail
   - **Application URL**: `https://yourdomain.com`
   - **Application filing**: fill in if you have filing information

### 3. Configure application settings

After creating the application:

1. On the application management page, choose **Application info** > **Basic information**
2. In the **Authorization settings** section:
   - **Authorization callback page**: `https://yourdomain.com/api/auth/callback/weibo`
   - **Deauthorization callback page**: `https://yourdomain.com/api/auth/revoke/weibo` (optional)
3. In the **Application permissions** section, request the required permissions:
   - **Basic permissions**: get basic user information
   - **Email permission**: get the user's email (requires a separate application)
   - **Advanced permissions**: request as needed

### 4. Get the application credentials

On the **Application info** > **Basic information** page, get:

- **App Key**: the unique identifier of the application
- **App Secret**: the application secret

### 5. Configure environment variables

Add the following to your project's `.env` file:

```env
# Weibo login configuration
WEIBO_CLIENT_ID=your_weibo_app_key
WEIBO_CLIENT_SECRET=your_weibo_app_secret
WEIBO_SCOPES=email
```

### 6. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

Weibo login can retrieve the following user information:

### Basic permissions
- User ID (uid)
- User nickname
- User avatar
- Gender
- Location
- Bio
- Following / follower counts
- Weibo count

### Extended permissions
- Email address (requires a separate application)

## Permission application process

### Applying for email permission

1. Choose **Permission application** on the application management page
2. Apply for **Get user email permission**
3. Describe the reason and usage scenario
4. Submit and wait for review

### Applying for advanced permissions

For some advanced permissions (such as posting Weibo and direct messages):

1. Provide a detailed usage description
2. Application screenshots may be required
3. Review takes longer (1-4 weeks)

## Test login

1. Open the sign-in page
2. Click the Weibo sign-in button
3. Sign in and authorize on the Weibo authorization page
4. After signing in successfully, you are redirected back to the application

## Going live

### Development environment

A newly created application is in the development environment by default:

- Only the developer can authorize and sign in
- Test accounts can be added
- Features are limited

### Production environment

After applying to go live:

1. Click **Apply to go live** on the application management page
2. Fill in the go-live application form
3. Provide application screenshots and a detailed description
4. Wait for review approval
5. After approval, all users can use the application

## Frequently asked questions

### 1. redirect_uri_mismatch

**Cause**: the callback URL does not match

**Solution**:
- Check the callback URL configured on the Weibo Open Platform
- Make sure the URL matches exactly, including the protocol

### 2. invalid_client

**Cause**: wrong App Key or App Secret

**Solution**:
- Check the environment variable configuration
- Confirm that the application credentials are correct

### 3. unauthorized_client

**Cause**: the application has not passed review or is restricted

**Solution**:
- Check the application status
- Confirm that the application is live
- Contact Weibo customer service

### 4. insufficient_scope

**Cause**: insufficient permissions

**Solution**:
- Check the requested scopes
- Request the required permissions
- Wait for the permission review to pass

## Custom configuration

### Specifying scopes

```javascript
// Request specific scopes
await authClient.signIn.social({
  provider: 'weibo',
  scope: 'email,follow_app_official_microblog'
});
```

### Common scopes

```env
# Basic permissions (default)
WEIBO_SCOPES="follow_app_official_microblog"

# Separate multiple permissions with commas
WEIBO_SCOPES=email,follow_app_official_microblog
```

Permission notes:
- `email`: get the user's email address
- `follow_app_official_microblog`: follow the developer's official Weibo account

## User data example

```javascript
// Weibo user information structure
{
  id: "1234567890",
  screen_name: "user nickname",
  name: "real name",
  location: "Beijing",
  description: "bio",
  profile_image_url: "avatar URL",
  gender: "m", // m: male, f: female, n: unknown
  followers_count: 1000,
  friends_count: 500,
  statuses_count: 2000,
  verified: true, // whether the user is verified
  email: "user@example.com" // requires email permission
}
```

## API limits

### Call frequency

- User authorization endpoints: 150 calls/hour
- Regular endpoints: 150 calls/hour per user
- Advanced endpoints: 300-1000 calls/hour per user

### Raising limits

1. Complete developer verification
2. Have the application reviewed and go live
3. Apply to upgrade the API call quota
4. Consider a paid plan

## Brand guidelines

Recommendations for the Weibo sign-in button:

- **Color**: use the official Weibo orange `#FF8140`
- **Icon**: use the official Weibo icon
- **Text**: "Sign in with Weibo" or "Weibo login"
- **Button style**: follow Weibo brand guidelines

## Security notes

### Data protection

1. **Encrypt sensitive information**: store sensitive user information encrypted
2. **Periodic cleanup**: regularly clean up unnecessary user data
3. **Minimal permissions**: request only the necessary permissions

### Compliance requirements

1. **Real-name verification**: some features may require user real-name verification
2. **Content moderation**: features involving content publishing require content moderation
3. **Data security**: comply with the Cybersecurity Law and other relevant regulations

## Related links

- [Weibo Open Platform](https://open.weibo.com/)
- [Weibo API documentation](https://open.weibo.com/wiki/API)
- [Developer Service Agreement](https://open.weibo.com/wiki/开发者服务协议)
- [Weibo login button guidelines](https://open.weibo.com/wiki/授权机制说明)
