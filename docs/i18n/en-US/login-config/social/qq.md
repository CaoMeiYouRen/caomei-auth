# QQ login configuration guide

<!-- zh-source: docs/login-config/social/qq.md -->

QQ is an instant messaging application owned by Tencent with a huge user base in China, suitable for applications aimed at Chinese users.

## Prerequisites

- A QQ account
- An application created on the QQ Connect platform
- Developer verification completed

## Configuration steps

### 1. Register as a QQ Connect developer

1. Open the [QQ Connect Open Platform](https://connect.qq.com/)
2. Click **Developer registration**
3. Sign in with your QQ account
4. Complete developer verification:
   - **Individual developer**: ID verification is required
   - **Enterprise developer**: business license and other enterprise qualifications are required

### 2. Create an application

After verification is approved:

1. Sign in to the QQ Connect Management Center
2. Click **Application management** > **Create application**
3. Choose the application type: **Website application**
4. Fill in the application details:
   - **Application name**: `Caomei Auth`
   - **Application description**: describe the application features and purpose in detail
   - **Application URL**: `https://yourdomain.com`
   - **Application filing number**: fill in if you have an ICP filing number
   - **Callback URL**: `https://yourdomain.com/api/auth/callback/qq`

### 3. Application review

After submitting the application:

1. Wait for Tencent review (usually 1-7 business days)
2. Additional materials may be requested during review
3. After approval, the application status becomes "approved"

### 4. Get the application credentials

After approval, get the following on the application details page:

- **APP ID**: the unique identifier of the application
- **APP Key**: the application secret

### 5. Configure environment variables

Add the following to your project's `.env` file:

```env
# QQ login configuration
QQ_CLIENT_ID=your_qq_app_id
QQ_CLIENT_SECRET=your_qq_app_key
QQ_USE_UNIONID=false
```

### 6. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Permissions

QQ login can retrieve the following user information:

### Basic information
- QQ number (encrypted)
- Nickname
- Avatar
- Gender
- Province and city
- Age range

### Extended information
- Personal description
- Verification information
- VIP information
- Yellow Diamond information

## OpenID vs UnionID

### OpenID
- **Description**: the user's unique identifier within the current application
- **Characteristics**: each application gets a different OpenID
- **Usage**: suitable for a single application

### UnionID
- **Description**: the unified identifier of the user across all applications of the same developer
- **Characteristics**: different applications of the same developer get the same UnionID
- **Usage**: suitable for multi-application ecosystems

### Configure UnionID

```env
# Enable UnionID (permissions must be requested)
QQ_USE_UNIONID=true
```

## Test login

1. Open the sign-in page
2. Click the QQ sign-in button
3. Sign in and authorize on the QQ authorization page
4. After signing in successfully, you are redirected back to the application

## Going live process

### Development stage

Newly created applications are in development status by default:

- Only the developer can sign in for testing
- Collaborator accounts can be added
- Features and call volumes are limited

### Go-live application

1. Click **Apply to go live** on the application management page
2. Fill in the go-live application information:
   - Description of application features
   - Expected user scale
   - Business model description
3. Provide application screenshots and a demo
4. Wait for review (usually 1-2 weeks)

### After going live

- All QQ users can use the application
- API call limits are relaxed
- You can apply for more advanced permissions

## Frequently asked questions

### 1. redirect_uri_mismatch

**Cause**: the callback URL does not match

**Solution**:
- Check the callback URL configured on the QQ Connect platform
- Make sure the URL matches exactly
- Note the HTTP/HTTPS protocol difference

### 2. invalid_client

**Cause**: wrong APP ID or APP Key

**Solution**:
- Check the environment variable configuration
- Confirm that the application credentials are correct
- Note the difference between APP ID and APP Key

### 3. unauthorized_client

**Cause**: the application has not passed review or its status is abnormal

**Solution**:
- Check the application review status
- Confirm that the application is officially live
- Contact QQ Connect customer service

### 4. access_denied

**Cause**: the user denied authorization or permissions are insufficient

**Solution**:
- Check the requested scopes
- Improve the authorization page explanation
- Make sure the permission request is reasonable

## User data example

```javascript
// QQ user information structure
{
  openid: "B624064BA47...", // unique identifier of the user for this application
  unionid: "UID_8C8A48...", // unified identifier of the user across all developer applications (optional)
  nickname: "user nickname",
  figureurl: "avatar URL (30x30)",
  figureurl_1: "avatar URL (50x50)",
  figureurl_2: "avatar URL (100x100)",
  figureurl_qq: "QQ avatar URL (40x40)",
  figureurl_qq_1: "QQ avatar URL (100x100)",
  figureurl_qq_2: "QQ avatar URL (original size)",
  gender: "male", // gender
  province: "Beijing", // province
  city: "Beijing", // city
  year: "1990", // birth year
  constellation: "Aquarius", // constellation
  ret: 0 // return code, 0 means success
}
```

## API limits and quotas

### Call frequency limits

- **Development application**: 1000 calls/hour
- **Live application**: 10000 calls/hour
- **Special permissions**: higher limits (requires an application)

### User count limits

- **Development application**: 100 test users
- **Live application**: unlimited
- **Enterprise application**: determined by agreement

## Advanced features

### Get friend list

Requires the `get_user_friends` permission:

```javascript
// Get friend list (requires special permission)
const friends = await qqAPI.getFriends(accessToken, openid);
```

### Share to Qzone

Integrate the Qzone sharing feature:

```javascript
// Share to Qzone
await qqAPI.shareToQzone({
  title: 'Share title',
  summary: 'Share summary',
  url: 'https://yourdomain.com',
  images: ['image URL']
});
```

## Mobile integration

### QQ SDK

If you have a mobile application, you can integrate the QQ SDK:

- **Android**: QQ login SDK for Android
- **iOS**: QQ login SDK for iOS
- **Unified account**: use UnionID to unify accounts

### Cross-platform consistency

Make sure the web and mobile apps:

- Use the same APP ID
- Obtain the same UnionID
- Provide a consistent user experience

## Brand usage guidelines

Requirements for the QQ sign-in button:

- **Color**: use the official Tencent QQ blue `#1296DB`
- **Icon**: use the official QQ icon
- **Text**: "QQ login" or "Sign in with QQ"
- **Button style**: follow QQ brand guidelines

### Official asset downloads

On the QQ Connect platform you can download:

- QQ sign-in button assets
- QQ icon assets
- Usage guidelines document

## Security notes

### Data protection

1. **Encrypt openid**: store openid encrypted
2. **Access token security**: keep access_token safe
3. **HTTPS transport**: make sure data transmission is secure

### Compliance requirements

1. **User privacy**: clearly inform users how their data is used
2. **Data minimization**: retrieve only the necessary user information
3. **Data retention**: establish a reasonable data retention policy

## Troubleshooting

### Debugging tools

QQ Connect provides debugging tools:

1. **API debugging tool**: test API calls
2. **Error code lookup**: view detailed error information
3. **Log viewer**: view application call logs

### Common error codes

- `100000`: request succeeded
- `100001`: request parameter error
- `100002`: request frequency too high
- `100003`: insufficient permissions
- `100004`: signature error

## Related links

- [QQ Connect Open Platform](https://connect.qq.com/)
- [QQ login developer documentation](https://wiki.connect.qq.com/qq%e7%99%bb%e5%bd%95)
- [API reference](https://wiki.connect.qq.com/api%e5%88%97%e8%a1%a8)
- [Error code reference](https://wiki.connect.qq.com/%e5%85%ac%e5%85%b1%e8%bf%94%e5%9b%9e%e7%a0%81%e8%af%b4%e6%98%8e)
