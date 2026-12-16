# Quick start: application onboarding

<!-- zh-source: docs/usage/getting-started.md -->

This guide helps you connect your application to Caomei Auth in 5 minutes (OAuth 2.0 authorization code flow). If you want to self-host Caomei Auth itself, start with the [README](https://github.com/CaoMeiYouRen/caomei-auth#readme) or the [deployment guide](../deployment/).

> [!WARNING]
>
> The following steps are performed on a deployed Caomei Auth instance that already has login methods configured.

## Step 1: Create an application

1. Sign in to the Caomei Auth admin panel
2. Go to the **Application management** page in the admin panel (`/admin/oauth/applications`)
3. Click the "Create application" button
4. Fill in the application details:
    - **Application name**: the name of your application
    - **Application description**: a short description of your application
    - **Redirect URL**: the callback URL after the user authorizes
    - **Authentication method**: choose `none` for front-end / mobile public clients, or `client_secret_basic` for server-side applications that can keep a secret
    - **Grant types**: select `authorization_code` (also select `refresh_token` when you need refresh tokens)
    - **Require PKCE verification**: keep enabled (enforced by the server for public clients)

5. After the application is created, note down the following:
    - `Client ID`: your application identifier
    - `Client Secret`: your application secret (returned only once when the application is created; keep it safe; public clients do not need it)

## Step 2: Complete the authorization code flow

### 1. Redirect users to authorize

Generate the PKCE verifier and redirect the user to the authorization endpoint:

```javascript
const base64url = (bytes) => btoa(String.fromCharCode(...bytes))
  .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

// S256 PKCE: the verifier stays on the client, the challenge is sent to the authorization endpoint
const codeVerifier = base64url(crypto.getRandomValues(new Uint8Array(32)))
const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier))
const codeChallenge = base64url(new Uint8Array(digest))
const state = base64url(crypto.getRandomValues(new Uint8Array(16)))
sessionStorage.setItem('pkce_verifier', codeVerifier)
sessionStorage.setItem('oauth_state', state)

const authUrl = `https://auth.example.com/api/auth/oauth2/authorize?` +
  `client_id=YOUR_CLIENT_ID&` +
  `response_type=code&` +
  `redirect_uri=${encodeURIComponent('YOUR_REDIRECT_URI')}&` +
  `scope=openid profile email&` +
  `state=${state}&` +
  `code_challenge=${codeChallenge}&` +
  `code_challenge_method=S256`;

window.location.href = authUrl;
```

`state` and `code_verifier` must be unpredictable random values; compare and send them back verbatim on the callback. `code_challenge` is the SHA-256 (base64url) of `code_verifier`.

### 2. Handle the authorization callback

After the user authorizes, they are redirected to your redirect URL with an authorization code:

```javascript
// Read the authorization code on your callback page
const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');
const state = urlParams.get('state');

// Verify the state parameter (prevents CSRF attacks)
const savedState = sessionStorage.getItem('oauth_state');
if (!savedState || state !== savedState) {
  throw new Error('Invalid state parameter');
}
```

### 3. Exchange the authorization code for an access token

Use the authorization code and `code_verifier` to exchange for an access token (confidential clients also send `client_secret`, and this step must run on the server):

```javascript
const response = await fetch('https://auth.example.com/api/auth/oauth2/token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: 'YOUR_CLIENT_ID',
    client_secret: 'YOUR_CLIENT_SECRET', // Remove this line for public clients
    code: code,
    redirect_uri: 'YOUR_REDIRECT_URI',
    code_verifier: sessionStorage.getItem('pkce_verifier'),
  }),
});

const tokenData = await response.json();
const accessToken = tokenData.access_token;
```

### 4. Fetch user information

Use the access token to fetch user information:

```javascript
const userResponse = await fetch('https://auth.example.com/api/auth/oauth2/userinfo', {
  headers: {
    'Authorization': `Bearer ${accessToken}`,
  },
});

const userInfo = await userResponse.json();
console.log('User information:', userInfo);
```

## Step 3: Configure environment variables

Configure the following environment variables in your application:

```bash
# OAuth configuration
OAUTH_CLIENT_ID=your_client_id_here
OAUTH_CLIENT_SECRET=your_client_secret_here
OAUTH_REDIRECT_URI=https://yourapp.com/auth/callback

# Caomei Auth service URL
AUTH_BASE_URL=https://auth.example.com
```

Public clients that only hold a `Client ID` (single-page front-end apps and mobile apps) do not need `OAUTH_CLIENT_SECRET`.

## Complete example

For a single-file implementation that does not depend on a framework (sign in, callback, token exchange and fetching user information), see [Application integration: complete HTML example](./app-integration.md#complete-html-example-single-file).

## Next steps

1. [Configure more login methods](/docs/login-config/) (Chinese) - Add social login
2. [User management](./user-management.md#two-factor-authentication) - Review roles, change passwords and security options
3. [API reference](/docs/api/) (Chinese) - Learn about more API features
4. [Best practices](/docs/development/best-practices) (Chinese) - Security and performance tuning

## Running into problems?

If you run into problems during the integration:

-   Read the [FAQ](./faq)
-   Read the [troubleshooting guide](./troubleshooting)
-   Contact technical support
