# Twitter login configuration guide

<!-- zh-source: docs/login-config/social/twitter.md -->

Twitter login suits social media and content sharing applications and provides rich user social information.

## Prerequisites

- A Twitter account
- An application created in the Twitter Developer Portal
- A developer account may need to be requested

## Configuration steps

### 1. Apply for a Twitter developer account

1. Open the [Twitter Developer Portal](https://developer.twitter.com/)
2. Click **Apply for a developer account**
3. Choose the account purpose (personal use, company and so on)
4. Describe your intended use in detail
5. Wait for review (usually several days to several weeks)

### 2. Create a new application

After the application is approved:

1. Sign in to the [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. Click **Create App** or **+ Create App**
3. Fill in the application details:
   - **App Name**: `Caomei Auth`
   - **App Description**: application description
   - **Website URL**: `https://yourdomain.com`
   - **Tell us how this app will be used**: describe the application purpose in detail

### 3. Configure application settings

After creating the application:

1. Open the application details page
2. Click **App Settings** or the gear icon
3. In the **Authentication settings** section:
   - Check **Enable 3-legged OAuth**
   - Add under **Callback URLs**:
     - Production: `https://yourdomain.com/api/auth/callback/twitter`
     - Development: `http://localhost:3000/api/auth/callback/twitter`
   - Fill in **Website URL**: `https://yourdomain.com`
   - Fill in **Terms of Service URL**: `https://yourdomain.com/terms`
   - Fill in **Privacy Policy URL**: `https://yourdomain.com/privacy`
4. Click **Save**

### 4. Get the API keys

1. On the application details page, choose the **Keys and Tokens** tab
2. In the **Consumer Keys** section, get:
   - **API Key** (Consumer Key)
   - **API Secret** (Consumer Secret)
3. You can regenerate the keys if needed

### 5. Configure environment variables

Add the following to your project's `.env` file:

```env
# Twitter login configuration
TWITTER_CLIENT_ID=your_twitter_api_key
TWITTER_CLIENT_SECRET=your_twitter_api_secret
```

### 6. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

The Twitter provider in better-auth requests `users.read` / `users.email` / `tweet.read` / `offline.access` by default; this project does not declare additional scopes (phase 28 M4 evidence: the plural `scopes` field is ignored at runtime, while the singular `scope` field is the one that takes effect). Therefore `users.email` can be used directly to get the email address, with no extra environment variable needed.

Twitter login can retrieve the following user information:

- User ID and username
- Display name
- User avatar
- Bio
- Follower count
- Tweet count
- Account creation time

## API version notes

### Twitter API v1.1

Traditional OAuth 1.0a authentication:

- Requires a Consumer Key and Consumer Secret
- Complex signature mechanism
- Relatively stable but limited in features

### Twitter API v2

The new OAuth 2.0 authentication:

- Supports PKCE
- Simpler implementation
- Finer-grained permission control

## Test login

1. Open the sign-in page
2. Click the Twitter sign-in button
3. Sign in and authorize on the Twitter authorization page
4. After signing in successfully, you are redirected back to the application

## Frequently asked questions

### 1. Callback URL mismatch

**Cause**: the callback URL does not match

**Solution**:
- Check the callback URL settings in the Twitter Developer Portal
- Make sure the URL matches exactly

### 2. Invalid consumer key

**Cause**: wrong API key

**Solution**:
- Check whether the environment variables are set correctly
- Confirm that the API key has not expired or been revoked

### 3. App suspended

**Cause**: the application has been suspended

**Solution**:
- Check whether the Twitter developer policy has been violated
- Contact Twitter support
- Make sure the application complies with the terms of use

### 4. Rate limit exceeded

**Cause**: API call frequency exceeds the limit

**Solution**:
- Implement a proper caching mechanism
- Reduce the API call frequency
- Consider upgrading to a higher API access level

## Advanced features

### Requesting tweet permissions

If you need to post tweets on behalf of the user:

```javascript
// Request write permission
const authUrl = await authClient.getAuthorizationUrl('twitter', {
  scope: 'read write'
});
```

### Accessing user tweets

Read the user's tweets and timeline:

```javascript
// Get user tweets
const tweets = await twitterAPI.getUserTweets(userId);
```

### Webhook integration

Set up Webhooks to receive user activity:

1. Configure the Webhook URL in the Twitter Developer Portal
2. Handle various events (follows, tweets and so on)
3. Verify the Webhook signature

## Access levels

### Essential Access

The free level includes:

- Basic user information
- Limited API calls
- Basic features

### Elevated Access

Requires an application and includes:

- Higher API limits
- More feature permissions
- Historical data access

### Academic Research

For academic research only:

- Large amounts of historical data
- Special research APIs
- Requires verification by an academic institution

## Brand guidelines

Requirements for the Twitter sign-in button:

- **Color**: use the official Twitter blue `#1DA1F2`
- **Icon**: use the Twitter bird icon
- **Text**: "Sign in with Twitter" or "Continue with Twitter"
- **Button style**: follow Twitter brand guidelines

## Compliance considerations

### Data usage policy

Follow Twitter's data usage policy:

- Do not store tweet content for more than 30 days
- Respect user deletion requests
- Do not use it for large-scale data mining

### User privacy

Protect user privacy:

- Clearly explain how the data is used
- Provide a data deletion option
- Comply with regulations such as GDPR

## Monitoring and analytics

### API usage statistics

View in the Twitter Developer Portal:

- API call counts
- Success and error rates
- Rate limit usage

### User analytics

Analyze user data:

- Sign-in frequency
- User geographic distribution
- Account activity

## Related links

- [Twitter Developer Portal](https://developer.twitter.com/)
- [Twitter API documentation](https://developer.twitter.com/en/docs)
- [Twitter developer policy](https://developer.twitter.com/en/developer-terms)
- [Twitter brand guidelines](https://about.twitter.com/en/who-we-are/brand-toolkit)
