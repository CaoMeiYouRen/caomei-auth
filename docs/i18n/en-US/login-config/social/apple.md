# Apple login configuration guide

<!-- zh-source: docs/login-config/social/apple.md -->

Apple login provides a privacy-friendly login method for iOS ecosystem users and supports hiding the real email address.

## Prerequisites

- An Apple Developer account (paid subscription required)
- An App ID and Service to create in the Apple Developer Portal

## Configuration steps

### 1. Open the Apple Developer Portal

1. Open the [Apple Developer Portal](https://developer.apple.com/account/)
2. Sign in with your Apple Developer account

### 2. Create an App ID

1. Choose **Certificates, Identifiers & Profiles** in the left menu
2. Choose **Identifiers**
3. Click the **+** button to create a new identifier
4. Choose **App IDs** and click **Continue**
5. Choose the **App** type and click **Continue**
6. Fill in the details:
   - **Description**: `Caomei Auth`
   - **Bundle ID**: `com.yourcompany.caomeiauth`
7. In **Capabilities**, check **Sign In with Apple**
8. Click **Continue** then **Register**

### 3. Create a Services ID

1. Click the **+** button on the **Identifiers** page
2. Choose **Services IDs** and click **Continue**
3. Fill in the details:
   - **Description**: `Caomei Auth Web Service`
   - **Identifier**: `com.yourcompany.caomeiauth.service`
4. Check **Sign In with Apple**
5. Click **Configure**
6. On the configuration page:
   - **Primary App ID**: choose the App ID created earlier
   - **Website URLs**: add your domain
   - **Return URLs**: add `https://yourdomain.com/api/auth/callback/apple`
7. Click **Save**, then **Continue**, then **Register**

### 4. Create a private key

1. Choose **Keys** in the left menu
2. Click the **+** button
3. Fill in **Key Name**: `Caomei Auth Apple Key`
4. Check **Sign in with Apple**
5. Click **Configure**
6. Choose the Primary App ID created earlier
7. Click **Save**, then **Continue**
8. Click **Register**
9. **Important**: download the private key file (.p8); it can only be downloaded once

### 5. Get the required information

Collect the following:

- **Client ID**: the Identifier of the Services ID
- **Team ID**: found in the top-right corner of the Apple Developer Portal
- **Key ID**: the ID of the private key
- **Private Key**: the contents of the downloaded .p8 file

### 6. Configure environment variables

Add the following to your project's `.env` file:

```env
# Apple login configuration
APPLE_CLIENT_ID=com.yourcompany.caomeiauth.service
APPLE_CLIENT_SECRET=your_generated_jwt_token
APPLE_APP_BUNDLE_IDENTIFIER=com.yourcompany.caomeiauth
```

Note: `APPLE_CLIENT_SECRET` must be a JWT token generated with the private key.

### 7. Generate the client secret

Apple uses a JWT as the client secret, which must be generated with the private key:

```javascript
// Example: generate the Apple client secret
import jwt from 'jsonwebtoken';
import fs from 'fs';

const privateKey = fs.readFileSync('path/to/AuthKey_XXXXXXXXXX.p8', 'utf8');

const clientSecret = jwt.sign(
  {
    iss: 'YOUR_TEAM_ID',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (86400 * 180), // 6 months
    aud: 'https://appleid.apple.com',
    sub: 'com.yourcompany.caomeiauth.service',
  },
  privateKey,
  {
    algorithm: 'ES256',
    header: {
      kid: 'YOUR_KEY_ID',
    },
  }
);
```

### 8. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

Apple login retrieves the following user information:

- Unique user identifier
- Email address (may be a proxy email address)
- Name (on first sign-in)
- Real user status

## Privacy protection features

### Hide My Email

Apple can generate a proxy email address for the user:

- Format: `xxxxx@privaterelay.appleid.com`
- Forwarded automatically to the user's real email address
- The user can disable it at any time

### Real user detection

Apple provides a real user status:

- `unsupported`: not supported
- `unknown`: unknown
- `likelyReal`: likely a real user

## Test login

1. Open the sign-in page
2. Click the Apple sign-in button
3. Sign in on the Apple authorization page
4. Choose whether to share the email address
5. After signing in successfully, you are redirected back to the application

## Frequently asked questions

### 1. Invalid client

**Cause**: the Services ID is configured incorrectly

**Solution**:
- Check whether the Services ID is configured correctly
- Confirm that the Return URLs are set correctly

### 2. Invalid client secret

**Cause**: the JWT token was generated incorrectly

**Solution**:
- Check whether the private key file is correct
- Verify the Team ID and Key ID
- Confirm that the JWT token has not expired

### 3. Domain not verified

**Cause**: the domain is not verified

**Solution**:
- Add the correct domain in the Services ID configuration
- Make sure the domain is reachable

## Mobile integration

### iOS applications

If you also have an iOS application, you need to:

1. Integrate Sign in with Apple in the iOS application
2. Use the same Team ID and Bundle Identifier
3. Share the user identity

### Cross-platform consistency

Make sure the web and iOS applications:

- Use the same user identifier
- Provide a consistent user experience
- Keep data in sync

## Brand guidelines

Requirements for the Apple sign-in button:

- **Button style**: use the official Apple design
- **Color**: black or white theme
- **Text**: "Sign in with Apple" or "Continue with Apple"
- **Icon**: use the official Apple icon

## Review requirements

### App Store review

If your iOS application supports third-party login, it must also offer Sign in with Apple.

### User experience requirements

- The Sign in with Apple button must be prominent
- Users must not be forced to choose Sign in with Apple
- Respect the user's privacy choices

## Related links

- [Apple Developer Portal](https://developer.apple.com/account/)
- [Sign in with Apple documentation](https://developer.apple.com/documentation/sign_in_with_apple)
- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple/overview/)
