# Application integration

<!-- zh-source: docs/usage/app-integration.md -->

> **Find your entry point**: register an application → [Register an application](#register-an-application); run the authorization code flow → [Authorization code flow](#authorization-code-flow); call the API → [Using the API](#using-the-api); run an example → [Complete HTML example (single file)](#complete-html-example-single-file); security and troubleshooting → [Best practices](#best-practices).
>
> Prerequisites: an application created in the admin panel with its Client ID (confidential clients also have a Client Secret); the full reference follows below.

This guide shows you how to integrate Caomei Auth into your application, covering OAuth2.0 configuration, API usage and best practices.

## OAuth2.0 integration

Caomei Auth is built on the better-auth framework and provides a complete OAuth2.0 and OpenID Connect (OIDC) server implementation that supports the standard authorization code flow.

### Register an application

Before you use OAuth2.0, register your application:

#### Registration steps
1. Sign in to the Caomei Auth admin panel
2. Open the "Application management" page (`/admin/oauth/applications`)
3. Click "Create application"
4. Fill in the application details:
   - **Application name**: the name shown to users
   - **Application description**: a short description of the application
   - **Application icon**: upload an icon for the application (optional)
   - **Redirect URI**: the address to redirect to after authorization succeeds; it **must not contain a `#` fragment** (RFC 6749 §3.1.2). Single-page apps should carry their route in the path or query instead
   - **Application type**: web application, mobile application and so on
   - **Scopes**: select the permissions the application needs

#### Get the credentials
After the application is registered, you receive:

- **Client ID**: the unique identifier of the application
- **Client Secret**: the application secret (returned only once when the application is created, so store it securely right away)

### Authorization code flow

This is the most common OAuth2.0 flow and fits web and mobile applications.

#### Step 1: Redirect the user to authorize

Redirect the user to the authorization endpoint:

```
GET /api/auth/oauth2/authorize?response_type=code&client_id={CLIENT_ID}&redirect_uri={REDIRECT_URI}&scope={SCOPE}&state={STATE}
```

**Parameters:**

- `response_type`: always `code`
- `client_id`: your application Client ID
- `redirect_uri`: the callback address after successful authorization
- `scope`: the requested scopes, separated by spaces
- `state`: a random string that prevents CSRF attacks

**Example:**
```
https://auth.example.com/api/auth/oauth2/authorize?response_type=code&client_id=your_client_id&redirect_uri=https://yourapp.com/callback&scope=openid%20profile%20email&state=xyz123
```

#### Step 2: The user approves the authorization

The user sees a consent page that shows:

- The application name and icon
- The list of requested permissions
- Approve and deny buttons

#### Step 3: Receive the authorization code

After the user approves, the system redirects to your callback address:

```
https://yourapp.com/callback?code=AUTH_CODE&state=xyz123
```

#### Step 4: Exchange the code for an access token

Use the authorization code to obtain an access token:

```http
POST /api/auth/oauth2/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&
code=AUTH_CODE&
redirect_uri=https://yourapp.com/callback&
client_id=your_client_id&
client_secret=your_client_secret
```

**Sample response:**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "eyJhbGciOiJSUzI1NiIs...",
  "scope": "openid profile email",
  "id_token": "eyJhbGciOiJSUzI1NiIs..."
}
```

### Refresh the access token

When the access token expires, use the refresh token to obtain a new access token:

```http
POST /api/auth/oauth2/token
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&
refresh_token=your_refresh_token&
client_id=your_client_id&
client_secret=your_client_secret
```

**Note:** Caomei Auth currently supports only the authorization code flow and does not support the client credentials flow.

## Using the API

### Authenticate requests

Call the API with the access token you obtained:

```http
GET /api/auth/oauth2/userinfo
Authorization: Bearer eyJhbGciOiJSUzI1NiIs...
```

### Scopes

Caomei Auth supports the following scopes:

#### Standard OIDC scopes
- `openid`: basic identity information; enables OpenID Connect
- `profile`: basic user profile (name, nickname, avatar and so on)
- `email`: the user's email address
- `offline_access`: offline access, which allows obtaining a refresh token

#### Notes
- The `phone` and `address` scopes are currently not supported
- The scopes determine which types of user information the token can access


### Common API endpoints

#### Get user information
```http
GET /api/auth/oauth2/userinfo
Authorization: Bearer {access_token}
```

**Response:**
```json
{
  "sub": "123456",
  "name": "User Name",
  "nickname": "Nickname",
  "preferred_username": "username",
  "picture": "https://example.com/avatar.jpg",
  "email": "user@example.com",
  "email_verified": true
}
```

#### JWKS endpoint (for verifying JWT tokens)
```http
GET /api/auth/jwks
```

#### OpenID Connect Discovery
```http
GET /.well-known/openid-configuration
```


## Best practices

### Security recommendations

#### 1. Protect the client secret
- Never expose the Client Secret in frontend code
- Store sensitive information in environment variables
- Rotate the client secret regularly

#### 2. Validate the state parameter
- Always use the state parameter to prevent CSRF attacks
- Validate the correctness of the state parameter in the callback

```javascript
// Generate a random state
const state = crypto.randomBytes(16).toString('hex');
sessionStorage.setItem('oauth_state', state);

// Validate the state in the callback
const returnedState = new URLSearchParams(window.location.search).get('state');
if (returnedState !== sessionStorage.getItem('oauth_state')) {
  throw new Error('Invalid state parameter');
}
```

#### 3. Use HTTPS
- All OAuth2.0 traffic must use HTTPS
- Make sure the redirect URI uses HTTPS

#### 4. Principle of least privilege
- Request only the permissions the application actually needs
- Explain clearly to the user what each permission is for

### Error handling

#### Common error codes

| Error code | Description | Solution |
|--------|------|----------|
| `invalid_client` | Invalid client ID or secret | Check that the credentials are correct |
| `invalid_grant` | Invalid authorization code | The authorization code may have expired or already been used |
| `unsupported_grant_type` | Unsupported grant type | Check the grant_type parameter |
| `invalid_scope` | Invalid scope | Check whether the permission was granted |
| `access_denied` | The user denied the authorization | Redirect the user to authorize again |

#### Error handling example

```javascript
try {
  const token = await auth.exchangeCodeForToken(code);
} catch (error) {
  if (error.code === 'invalid_grant') {
    // Redirect the user to authorize again
    window.location.href = auth.getAuthorizationUrl();
  } else {
    console.error('OAuth error:', error.message);
  }
}
```

### Performance optimization

#### 1. Token caching
- Cache the access token locally
- Use the refresh token to renew it automatically
- Retry automatically when the token has expired

```javascript
class TokenManager {
  constructor() {
    this.token = localStorage.getItem('access_token');
    this.refreshToken = localStorage.getItem('refresh_token');
  }

  async getValidToken() {
    if (this.isTokenExpired()) {
      await this.refreshAccessToken();
    }
    return this.token;
  }

  async refreshAccessToken() {
    const newToken = await auth.refreshToken(this.refreshToken);
    this.saveToken(newToken);
    return newToken;
  }
}
```

#### 2. Concurrent requests
- Avoid starting several token refresh requests at the same time
- Implement a request queue

#### 3. User experience
- Show a login state indicator
- Detect an existing session automatically
- Provide clear error messages

## Sample applications

### Single-page application (SPA)

```html
<!DOCTYPE html>
<html>
<head>
    <title>OAuth2.0 Demo</title>
</head>
<body>
    <div id="app">
        <div v-if="!user">
            <button @click="login">Sign in</button>
        </div>
        <div v-else>
            <h2>Welcome, {{ user.displayName }}!</h2>
            <p>Email: {{ user.email }}</p>
            <button @click="logout">Sign out</button>
        </div>
    </div>

    <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
    <script>
        const { createApp } = Vue;

        createApp({
            data() {
                return {
                    user: null,
                    clientId: 'your_client_id',
                    baseURL: 'https://auth.example.com'
                };
            },
            async mounted() {
                await this.checkAuthCallback();
                await this.loadUser();
            },
            methods: {
                async login() {
                    const random = (length) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(length))))
                        .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
                    const state = random(16);
                    const codeVerifier = random(32);
                    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
                    const codeChallenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
                        .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

                    localStorage.setItem('oauth_state', state);
                    localStorage.setItem('pkce_verifier', codeVerifier);

                    const params = new URLSearchParams({
                        response_type: 'code',
                        client_id: this.clientId,
                        redirect_uri: window.location.origin + '/callback',
                        scope: 'openid profile email',
                        state: state,
                        code_challenge: codeChallenge,
                        code_challenge_method: 'S256'
                    });

                    window.location.href = `${this.baseURL}/api/auth/oauth2/authorize?${params}`;
                },

                async checkAuthCallback() {
                    const urlParams = new URLSearchParams(window.location.search);
                    const code = urlParams.get('code');
                    const state = urlParams.get('state');

                    if (code && state) {
                        if (state !== localStorage.getItem('oauth_state')) {
                            throw new Error('Invalid state');
                        }

                        const token = await this.exchangeCodeForToken(code);
                        localStorage.setItem('access_token', token.access_token);

                        // Clean up the URL
                        window.history.replaceState({}, document.title, window.location.pathname);
                    }
                },

                async exchangeCodeForToken(code) {
                    const response = await fetch(`${this.baseURL}/api/auth/oauth2/token`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        body: new URLSearchParams({
                            grant_type: 'authorization_code',
                            code: code,
                            redirect_uri: window.location.origin + '/callback',
                            client_id: this.clientId,
                            code_verifier: localStorage.getItem('pkce_verifier')
                        })
                    });

                    return await response.json();
                },

                async loadUser() {
                    const token = localStorage.getItem('access_token');
                    if (!token) return;

                    try {
                        const response = await fetch(`${this.baseURL}/api/auth/oauth2/userinfo`, {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        });

                        if (response.ok) {
                            this.user = await response.json();
                        }
                    } catch (error) {
                        console.error('Failed to load user:', error);
                    }
                },

                logout() {
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('oauth_state');
                    this.user = null;
                }
            }
        }).mount('#app');
    </script>
</body>
</html>
```

### Complete HTML example (single file)

The following example does not depend on a framework and demonstrates sign-in, callback handling, token exchange and fetching user information. It treats the browser as a public client and does not send `client_secret`; for confidential clients, move the token exchange request to your server.

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Caomei Auth integration example</title>
</head>
<body>
    <div id="app">
        <div id="login-section">
            <h2>Sign in</h2>
            <button onclick="login()">Sign in with Caomei Auth</button>
        </div>

        <div id="user-section" style="display: none;">
            <h2>User information</h2>
            <div id="user-info"></div>
            <button onclick="logout()">Sign out</button>
        </div>
    </div>

    <script>
        const CONFIG = {
            clientId: 'YOUR_CLIENT_ID',
            redirectUri: window.location.origin + '/callback',
            authBaseUrl: 'https://auth.example.com'
        };

        const base64url = (bytes) => btoa(String.fromCharCode(...bytes))
            .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

        // Sign in: generate state and the PKCE verifier / challenge; the authorization endpoint only accepts registered redirect URIs
        async function login() {
            const state = base64url(crypto.getRandomValues(new Uint8Array(16)));
            const codeVerifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
            const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
            const codeChallenge = base64url(new Uint8Array(digest));
            sessionStorage.setItem('oauth_state', state);
            sessionStorage.setItem('pkce_verifier', codeVerifier);

            const authUrl = `${CONFIG.authBaseUrl}/api/auth/oauth2/authorize?` +
                `client_id=${CONFIG.clientId}&` +
                `response_type=code&` +
                `redirect_uri=${encodeURIComponent(CONFIG.redirectUri)}&` +
                `scope=openid profile email&` +
                `state=${state}&` +
                `code_challenge=${codeChallenge}&` +
                `code_challenge_method=S256`;

            window.location.href = authUrl;
        }

        // Handle the callback: verify state, then exchange for tokens
        async function handleCallback() {
            const urlParams = new URLSearchParams(window.location.search);
            const code = urlParams.get('code');
            const state = urlParams.get('state');

            if (!code) return;

            const savedState = sessionStorage.getItem('oauth_state');
            if (!savedState || state !== savedState) {
                alert('Security check failed');
                return;
            }

            try {
                const tokenResponse = await fetch(`${CONFIG.authBaseUrl}/api/auth/oauth2/token`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: new URLSearchParams({
                        grant_type: 'authorization_code',
                        client_id: CONFIG.clientId,
                        code: code,
                        redirect_uri: CONFIG.redirectUri,
                        code_verifier: sessionStorage.getItem('pkce_verifier'),
                    }),
                });

                if (!tokenResponse.ok) {
                    throw new Error(`Token exchange failed: ${tokenResponse.status}`);
                }

                const tokenData = await tokenResponse.json();
                sessionStorage.setItem('access_token', tokenData.access_token);
                window.history.replaceState({}, document.title, window.location.pathname);
            } catch (error) {
                console.error('Sign-in failed:', error);
                alert('Sign-in failed. Please try again.');
            }
        }

        // Fetch user information
        async function loadUserInfo() {
            const accessToken = sessionStorage.getItem('access_token');
            if (!accessToken) return;

            try {
                const userResponse = await fetch(`${CONFIG.authBaseUrl}/api/auth/oauth2/userinfo`, {
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                    },
                });

                if (!userResponse.ok) {
                    throw new Error('Failed to fetch user information');
                }

                const userInfo = await userResponse.json();
                displayUserInfo(userInfo);
            } catch (error) {
                console.error('Failed to fetch user information:', error);
                logout();
            }
        }

        function displayUserInfo(userInfo) {
            document.getElementById('login-section').style.display = 'none';
            document.getElementById('user-section').style.display = 'block';
            document.getElementById('user-info').innerHTML = `
                <p><strong>Username:</strong> ${userInfo.name || userInfo.username}</p>
                <p><strong>Email:</strong> ${userInfo.email}</p>
                <p><strong>Avatar:</strong> <img src="${userInfo.picture}" alt="Avatar" style="width: 50px; height: 50px; border-radius: 50%;"></p>
            `;
        }

        function logout() {
            sessionStorage.removeItem('access_token');
            sessionStorage.removeItem('oauth_state');
            document.getElementById('login-section').style.display = 'block';
            document.getElementById('user-section').style.display = 'none';
        }

        window.addEventListener('load', async () => {
            await handleCallback();

            if (sessionStorage.getItem('access_token')) {
                await loadUserInfo();
            }
        });
    </script>
</body>
</html>
```

### Node.js server

```javascript
const express = require('express');
const axios = require('axios');
const session = require('express-session');

const app = express();

app.use(session({
  secret: 'your-session-secret',
  resave: false,
  saveUninitialized: true
}));

const config = {
  clientId: process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  baseURL: process.env.AUTH_BASE_URL,
  redirectUri: process.env.REDIRECT_URI
};

// Login route
app.get('/login', (req, res) => {
  const state = Math.random().toString(36);
  req.session.oauthState = state;

  const authUrl = `${config.baseURL}/api/auth/oauth2/authorize?` +
    `response_type=code&` +
    `client_id=${config.clientId}&` +
    `redirect_uri=${config.redirectUri}&` +
    `scope=openid%20profile%20email&` +
    `state=${state}`;

  res.redirect(authUrl);
});

// Callback route
app.get('/callback', async (req, res) => {
  const { code, state } = req.query;

  if (state !== req.session.oauthState) {
    return res.status(400).send('Invalid state');
  }

  try {
    const tokenResponse = await axios.post(`${config.baseURL}/api/auth/oauth2/token`, {
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: config.redirectUri,
      client_id: config.clientId,
      client_secret: config.clientSecret
    });

    req.session.accessToken = tokenResponse.data.access_token;
    res.redirect('/profile');
  } catch (error) {
    res.status(500).send('Token exchange failed');
  }
});

// User information route
app.get('/profile', async (req, res) => {
  if (!req.session.accessToken) {
    return res.redirect('/login');
  }

  try {
    const userResponse = await axios.get(`${config.baseURL}/api/auth/oauth2/userinfo`, {
      headers: {
        Authorization: `Bearer ${req.session.accessToken}`
      }
    });

    res.json(userResponse.data);
  } catch (error) {
    res.status(500).send('Failed to fetch user data');
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
```

## Testing and debugging

### Use OAuth2.0 debugging tools

The following tools are recommended for testing an OAuth2.0 integration:

1. **Postman**: build an OAuth2.0 authorization flow
2. **OAuth2.0 Debugger**: an online debugging tool
3. **Built-in Caomei Auth tools**: the testing features in the admin panel

### Common debugging steps

1. Verify that the application configuration is correct
2. Check whether the redirect URI matches
3. Confirm that the scopes were granted
4. Verify the token format and lifetime
5. Test the API calls

## FAQ

### Q: How long is an access token valid?
A: 1 hour (3600 seconds) by default; you can obtain a new access token with the refresh token.

### Q: How do I use OAuth2.0 in a mobile application?
A: Mobile applications should use the authorization code flow with PKCE (S256). PKCE is enforced by the server for public clients and required by default for confidential clients (adjustable in the application settings); `native` clients (which allow http loopback redirect URIs) can currently only be created through the admin API. See [PKCE support](/docs/api/oauth#pkce-支持情况) (Chinese).

### Q: How do I revoke an access token?
A: Caomei Auth has no dedicated token revocation endpoint at the moment, but users can revoke an application's authorization from their profile.

### Q: Which OAuth2.0 grant types are supported?
A: The authorization code flow and the refresh token flow are currently supported.

### Q: What happens when the user denies the authorization?
A: When the user denies the authorization, they are redirected to the redirect URI with an `error=access_denied` parameter.

## Technical support

If you need technical support:

- See the [API documentation](/docs/api/) (Chinese)
- Read the [troubleshooting](./troubleshooting) guide
- Contact the development team
- Open a GitHub issue
