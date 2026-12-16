# WeChat login configuration guide

<!-- zh-source: docs/login-config/social/wechat.md -->

WeChat is the largest social platform and payment tool in China, with over 1 billion active users, and an essential login method for Chinese applications.

> [!CAUTION]
>
> Due to an issue with the better-auth OAuth plugin, third-party login through WeChat currently does not work; see [#7](https://github.com/CaoMeiYouRen/caomei-auth/issues/7).

## Prerequisites

- A WeChat account
- A developer account registered on the WeChat Open Platform
- Developer verification completed (enterprise verification)

## Configuration steps

### 1. Register a WeChat Open Platform account

1. Open the [WeChat Open Platform](https://open.weixin.qq.com/)
2. Click **Register** to create a developer account
3. Complete enterprise verification:
   - **Verification type**: enterprise verification (individuals cannot apply for WeChat login)
   - **Verification fee**: 300 CNY/year
   - **Required materials**: business license, corporate bank account and so on
4. Wait for verification review (usually 3-7 business days)

### 2. Create a website application

After verification is approved:

1. Sign in to the WeChat Open Platform management console
2. Choose **Management Center** > **Website applications** > **Create website application**
3. Fill in the application details:
   - **Application name**: `Caomei Auth`
   - **Application description**: describe the application features in detail
   - **Application website**: `https://yourdomain.com`
   - **Application icon**: upload an application icon (120x120px)
   - **Authorization callback domain**: `yourdomain.com` (without protocol or path)

### 3. Application review

After submitting the application:

1. The WeChat team reviews the application (usually 7-15 business days)
2. Additional materials may be requested during review
3. After approval, you receive the AppID and AppSecret

### 4. Get the application credentials

After approval, get the following on the application details page:

- **AppID**: the unique identifier of the application
- **AppSecret**: the application secret

### 5. Configure environment variables

Add the following to your project's `.env` file:

```env
# WeChat login configuration
WECHAT_CLIENT_ID=your_wechat_appid
WECHAT_CLIENT_SECRET=your_wechat_appsecret
```

### 6. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

WeChat login can retrieve the following user information:

### Basic information (snsapi_base)
- User OpenID
- User UnionID (if the account is bound to the Open Platform)

### User information (snsapi_userinfo)
- Nickname
- Avatar
- Gender
- Country, province and city
- Language
- Subscription status

## OpenID vs UnionID

### OpenID
- **Description**: the unique identifier of the user within a single application
- **Characteristics**: each application gets a different OpenID
- **Usage**: suitable for single-application scenarios

### UnionID
- **Description**: the unified identifier of the user across all applications of the same developer
- **Conditions**:
  - The application is bound to the WeChat Open Platform
  - The user follows the official account associated with the application
- **Usage**: suitable for multi-application ecosystems

## Test login

1. Open the sign-in page
2. Click the WeChat login button
3. Scan the QR code with WeChat
4. Confirm authorization in WeChat
5. After signing in successfully, you are redirected back to the application

## QR code login flow

```javascript
// WeChat login flow
1. The user clicks the WeChat login button
2. The page redirects to the WeChat authorization page
3. A QR code is shown; the user scans it with WeChat
4. The user confirms authorization in WeChat
5. WeChat calls back to the specified address
6. The application gets the code and exchanges it for an access_token
7. The access_token is used to get user information
```

## Mobile adaptation

### Opening inside WeChat

If the web page is opened inside WeChat, you can use in-WeChat web authorization:

```javascript
// Check whether the page is opened in WeChat
function isWeiXin() {
  return /MicroMessenger/i.test(navigator.userAgent);
}

// In-WeChat web authorization
if (isWeiXin()) {
  // Use in-WeChat web authorization
  window.location.href = wechatAuthUrl;
} else {
  // Use QR code login
  showQRCode();
}
```

### Mobile optimization

```vue
<template>
  <div class="wechat-login">
    <!-- Mobile prompt -->
    <div v-if="isMobile" class="mobile-tip">
      <p>Please open this page in WeChat to sign in</p>
      <button @click="openInWechat">Open in WeChat</button>
    </div>

    <!-- Show QR code on desktop -->
    <div v-else class="qr-code">
      <img :src="qrCodeUrl" alt="WeChat login QR code" />
      <p>Scan with WeChat to sign in</p>
    </div>
  </div>
</template>
```

## Frequently asked questions

### 1. redirect_uri parameter error

**Cause**: the callback domain is configured incorrectly

**Solution**:
- Check the authorization callback domain configured on the WeChat Open Platform
- Make sure the domain is correct and has an ICP filing
- Do not include the protocol (http/https) or port

### 2. invalid_client

**Cause**: wrong AppID or AppSecret

**Solution**:
- Check the environment variable configuration
- Confirm that the AppID and AppSecret are correct
- Note the difference between website application and official account credentials

### 3. 40029 error

**Cause**: invalid code; the authorization code is invalid

**Solution**:
- The code can only be used once and cannot be reused
- The code is valid for 10 minutes
- Check whether the code was obtained correctly

### 4. 40125 error

**Cause**: invalid appsecret; wrong AppSecret

**Solution**:
- Check whether the AppSecret is correct
- Regenerate the AppSecret
- Keep it confidential and do not leak it

## User data example

```javascript
// WeChat user information structure
{
  openid: "o6_bmjrPTlm6_2sgVt7hMZOPfL2M",
  unionid: "o6_bmasdasdsad6_2sgVt7hMZOPfL",
  nickname: "user nickname",
  sex: 1, // 1: male, 2: female, 0: unknown
  language: "zh_CN",
  city: "Beijing",
  province: "Beijing",
  country: "China",
  headimgurl: "http://thirdwx.qlogo.cn/...",
  privilege: [], // user privilege information
  subscribe: 1, // whether the user follows the official account
  subscribe_time: 1382694957,
  remark: "", // remark set by the official account operator for the follower
  groupid: 0, // group ID of the user
  tagid_list: [] // list of tag IDs assigned to the user
}
```

## Brand usage guidelines

Requirements for the WeChat sign-in button:

- **Color**: use the official WeChat green `#07C160`
- **Icon**: use the official WeChat icon
- **Text**: "WeChat login" or "Sign in with WeChat"
- **QR code**: use the official WeChat QR code style

### Design guidelines

```scss
// WeChat sign-in button style
.wechat-login-btn {
  background-color: #07C160;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 12px 24px;
  font-size: 16px;

  &:hover {
    background-color: #06AD56;
  }

  .icon {
    margin-right: 8px;
    width: 20px;
    height: 20px;
  }
}
```

## Advanced features

### Get detailed user information

```javascript
// Get detailed user information (requires the snsapi_userinfo permission)
const userInfo = await wechatAPI.getUserInfo(accessToken, openid);
```

### Check token validity

```javascript
// Check whether the access token is valid
const isValid = await wechatAPI.checkToken(accessToken, openid);
```

### Refresh the access token

```javascript
// Refresh the access token
const newToken = await wechatAPI.refreshToken(refreshToken);
```

## Security notes

### Token security

1. **Server-side storage**: access tokens should be stored on the server
2. **Regular refresh**: refresh them regularly with a Refresh Token
3. **Expiry handling**: handle token expiry properly

### User privacy

1. **Minimal permissions**: request only the necessary user information
2. **Data encryption**: store sensitive information encrypted
3. **User control**: provide options to delete and modify data

## Development and debugging

### Test environment

WeChat provides a test environment:

1. **Developer tools**: WeChat Developer Tools
2. **Test accounts**: apply for test accounts
3. **Local debugging**: use a tunneling tool

### Debugging tips

```javascript
// Development environment debugging
if (process.env.NODE_ENV === 'development') {
  console.log('WeChat authorization code:', code);
  console.log('User information:', userInfo);
}

// Error handling
try {
  const userInfo = await wechatAPI.getUserInfo(accessToken, openid);
} catch (error) {
  console.error('Failed to get WeChat user information:', error);
  // Handle the error logic
}
```

## Related links

- [WeChat Open Platform](https://open.weixin.qq.com/)
- [Website application WeChat login development guide](https://developers.weixin.qq.com/doc/oplatform/Website_App/WeChat_Login/Wechat_Login.html)
- [WeChat login capabilities](https://developers.weixin.qq.com/doc/oplatform/Website_App/WeChat_Login/WeChat_Login.html)
- [Error code reference](https://developers.weixin.qq.com/doc/oplatform/Return_codes/Return_code_descriptions_new.html)
