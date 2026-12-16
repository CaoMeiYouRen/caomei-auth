# Douyin login configuration guide

<!-- zh-source: docs/login-config/social/douyin.md -->

Douyin is a short-video platform owned by ByteDance, with a large user base both in China and overseas, suitable for content and entertainment applications.

> [!CAUTION]
>
> Due to an issue with the better-auth OAuth plugin, third-party login through Douyin currently does not work; see [#8](https://github.com/CaoMeiYouRen/caomei-auth/issues/8).

## Prerequisites

-   A Douyin account
-   Registration on the Douyin Open Platform
-   Developer verification completed

## Configuration steps

### 1. Register a Douyin developer account

1. Open the [Douyin Open Platform](https://developer.open-douyin.com/)
2. Choose the **Website application** access method
3. Register a developer account with a phone number or email address
4. Complete identity verification (individual or enterprise)

### 2. Create a website application

1. Sign in to the developer platform
2. Choose **Application management** > **Create application**
3. Choose the application type: **Website application**
4. Fill in the application details:
    - **Application name**: `Caomei Auth`
    - **Application description**: describe the application features in detail
    - **Application icon**: upload an application icon
    - **Application category**: choose a suitable application category
    - **Website URL**: `https://yourdomain.com`

### 3. Configure login permissions

1. On the application details page, choose **Development** > **API permissions**
2. Apply for the **Login** permission:
    - **user_info**: get public user information
    - **login**: user login authorization
3. Fill in the reason for the permission request
4. Submit the application and wait for review

### 4. Set the callback URL

1. Configure in **Development settings**:
    - **Authorization callback domain**: `yourdomain.com`
    - **Server domain**: `yourdomain.com`
2. Save the configuration

### 5. Get the application credentials

On the application details page, get:

-   **Client Key**: the client key of the application
-   **Client Secret**: the server secret of the application

### 6. Configure environment variables

Add the following to your project's `.env` file:

```env
# Douyin login configuration
DOUYIN_CLIENT_ID=your_douyin_client_key
DOUYIN_CLIENT_SECRET=your_douyin_client_secret
```

### 7. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

Douyin login can retrieve the following user information:

### Basic permissions

-   The unique user identifier (open_id)
-   User nickname
-   User avatar
-   User gender
-   User region

### Extended permissions

-   User Douyin ID
-   Follower count
-   Following count
-   Like count
-   Works count

## Authorization scope notes

```javascript
// Scopes you can apply for
const scopes = [
    "user_info", // Get basic user information
    "video.list", // Get the user's video list
    "video.data", // Get video data
    "fans.list", // Get the follower list
    "following.list", // Get the following list
    "item.comment", // Video comment management
    "data.external", // Open data service
];
```

## Test login

1. Open the sign-in page
2. Click the Douyin login button
3. Scan the QR code with the Douyin app on the Douyin authorization page
4. Confirm authorization in the Douyin app
5. After signing in successfully, you are redirected back to the application

## Login flow

### Web authorization flow

```javascript
// 1. Redirect to the Douyin authorization page
const authUrl = `https://open.douyin.com/platform/oauth/connect/?client_key=${clientKey}&response_type=code&scope=user_info&redirect_uri=${redirectUri}`;

// 2. Get the code after the user authorizes
const code = new URLSearchParams(window.location.search).get("code");

// 3. Exchange the code for an access_token
const tokenResponse = await fetch(
    "https://open.douyin.com/oauth/access_token/",
    {
        method: "POST",
        body: JSON.stringify({
            client_key: clientKey,
            client_secret: clientSecret,
            code: code,
            grant_type: "authorization_code",
        }),
    }
);

// 4. Use the access_token to get user information
const userResponse = await fetch("https://open.douyin.com/oauth/userinfo/", {
    method: "POST",
    body: JSON.stringify({
        access_token: accessToken,
        open_id: openId,
    }),
});
```

## Frequently asked questions

### 1. redirect_uri_mismatch

**Cause**: the callback domain is configured incorrectly

**Solution**:

-   Check the callback domain configured in the developer platform
-   Make sure the domain matches exactly
-   Do not include the protocol or port

### 2. invalid_client_key

**Cause**: wrong Client Key

**Solution**:

-   Check the Client Key in the environment variables
-   Confirm that the application status is normal
-   Regenerate the key

### 3. Insufficient scope permissions

**Cause**: the requested permissions were not approved

**Solution**:

-   Check the permission application status
-   Provide additional permission application materials
-   Wait for review approval

### 4. access_token expired

**Cause**: the access token has expired

**Solution**:

-   Implement a token refresh mechanism
-   Use refresh_token to obtain a new access_token
-   Handle expiry properly

## User data example

```javascript
// Douyin user information structure
{
  error_code: 0,
  description: "success",
  data: {
    open_id: "69c3b896-6b4c-40dc-9f32-...",
    union_id: "69c3b896-6b4c-40dc-9f32-...",
    nickname: "user nickname",
    avatar: "https://p3.pstatp.com/...",
    avatar_larger: "https://p3.pstatp.com/...",
    gender: 1, // 0: unknown, 1: male, 2: female
    city: "Beijing",
    province: "Beijing",
    country: "China",
    e_account_role: "personal" // personal: individual, business: enterprise
  }
}
```

## API call limits

### Frequency limits

-   **User information endpoints**: 100 calls/minute
-   **Data endpoints**: determined by the permission level
-   **Content management endpoints**: 50 calls/minute

### Permission levels

1. **Basic permissions**: free, with call limits
2. **Advanced permissions**: subject to review, higher limits
3. **Commercial permissions**: paid service, no limits

## Mobile adaptation

### H5 page optimization

```vue
<template>
    <div class="douyin-login">
        <!-- Mobile optimization -->
        <div v-if="isMobile" class="mobile-login">
            <button @click="loginWithDouyin" class="douyin-btn">
                <img src="/icons/douyin.svg" alt="Douyin" />
                Douyin login
            </button>
            <p class="tip">You will be redirected to the Douyin app to authorize</p>
        </div>

        <!-- Show QR code on desktop -->
        <div v-else class="qr-login">
            <div class="qr-code">
                <img :src="qrCodeUrl" alt="Douyin login QR code" />
            </div>
            <p>Scan with the Douyin app to sign in</p>
        </div>
    </div>
</template>
```

### Embedded pages in the app

If the page is opened inside the Douyin app:

```javascript
// Check whether the page is opened inside the Douyin app
function isDouyinApp() {
    return /aweme/i.test(navigator.userAgent);
}

// Use JSBridge inside Douyin
if (isDouyinApp()) {
    // Use the JSBridge provided by Douyin to authorize
    tt.login({
        success: (res) => {
            // Handle sign-in success
        },
        fail: (err) => {
            // Handle sign-in failure
        },
    });
}
```

## Data security

### Token management

```javascript
// Secure token storage
class DouyinAuth {
    constructor() {
        this.accessToken = null;
        this.refreshToken = null;
        this.expiresAt = null;
    }

    // Check whether the token is valid
    isTokenValid() {
        return this.accessToken && Date.now() < this.expiresAt;
    }

    // Refresh the token
    async refreshAccessToken() {
        if (!this.refreshToken) {
            throw new Error("No refresh token available");
        }

        const response = await this.callRefreshAPI(this.refreshToken);
        this.setTokens(response.access_token, response.refresh_token);
    }
}
```

### User privacy protection

1. **Least privilege principle**: request only the necessary permissions
2. **Data encryption**: store sensitive information encrypted
3. **Periodic cleanup**: clean up expired user data
4. **User control**: provide a data deletion option

## Commercial features

### Data analytics

With data permissions granted, you can get:

-   User profile data
-   Content preference analysis
-   Interaction behavior data
-   Distribution effect analysis

### Content management

Supported content operations:

-   Get the user's video list
-   Video data statistics
-   Comment management
-   Content moderation

## Brand usage guidelines

Recommendations for the Douyin sign-in button:

-   **Color**: use the official Douyin red `#FE2C55`
-   **Icon**: use the official Douyin music note icon
-   **Text**: "Douyin login" or "Sign in with Douyin"
-   **Motion**: you can add a bouncing music note animation

### Brand assets

```scss
// Douyin sign-in button style
.douyin-login-btn {
    background: linear-gradient(45deg, #fe2c55, #ff4b7a);
    color: white;
    border: none;
    border-radius: 8px;
    padding: 12px 24px;
    font-size: 16px;
    position: relative;
    overflow: hidden;

    &::before {
        content: "♪";
        position: absolute;
        right: 10px;
        animation: bounce 2s infinite;
    }

    &:hover {
        background: linear-gradient(45deg, #e02346, #ff4b7a);
    }
}

@keyframes bounce {
    0%,
    20%,
    50%,
    80%,
    100% {
        transform: translateY(0);
    }
    40% {
        transform: translateY(-5px);
    }
    60% {
        transform: translateY(-3px);
    }
}
```

## Related links

-   [Douyin Open Platform](https://developer.open-douyin.com/)
-   [Douyin Open Platform documentation](https://developer.open-douyin.com/docs/resource/zh-CN/dop/develop/openapi/account-permission/get-account-open-info)
-   [Permission application guide](https://developer.open-douyin.com/docs/resource/zh-CN/dop/develop/permission/list)
-   [API reference](https://developer.open-douyin.com/docs/resource/zh-CN/dop/develop/openapi/list)
