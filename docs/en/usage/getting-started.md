# Quick start

<!-- zh-source: docs/usage/getting-started.md -->

This guide helps you complete the basic Caomei Auth integration in 5 minutes.

> [!WARNING]
>
> You must use this feature in your self-hosted project

## Step 1: Create an application

1. Sign in to the Caomei Auth admin panel
2. Go to the **Application management** page in the admin panel (`/admin/oauth/applications`)
3. Click the "Create application" button
4. Fill in the application details:
   - **Application name**: the name of your application
   - **Application description**: a short description of your application
   - **Redirect URI**: the URL to redirect to after the user authorizes
   - **Application type**: choose the type that fits your application

5. After the application is created, note down the following:
   - `Client ID`: your application identifier
   - `Client Secret`: your application secret (returned only once when the application is created; keep it safe)

## Step 2: Integrate the authentication flow

### Web application integration

#### 1. Redirect users to sign in

Redirect the user to the authorization endpoint:

```javascript
const authUrl = `https://auth.example.com/api/auth/oauth2/authorize?` +
  `client_id=YOUR_CLIENT_ID&` +
  `response_type=code&` +
  `redirect_uri=YOUR_REDIRECT_URI&` +
  `scope=openid profile email&` +
  `state=RANDOM_STATE_STRING`;

window.location.href = authUrl;
```

#### 2. Handle the authorization callback

After the user authorizes, they are redirected to your redirect URI with an authorization code:

```javascript
// Read the authorization code on your callback page
const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');
const state = urlParams.get('state');

// Verify the state parameter (prevents CSRF attacks)
if (state !== EXPECTED_STATE) {
  throw new Error('Invalid state parameter');
}
```

#### 3. Exchange the code for an access token

Exchange the authorization code for an access token:

```javascript
const response = await fetch('https://auth.example.com/api/auth/oauth2/token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: 'YOUR_CLIENT_ID',
    client_secret: 'YOUR_CLIENT_SECRET',
    code: code,
    redirect_uri: 'YOUR_REDIRECT_URI',
  }),
});

const tokenData = await response.json();
const accessToken = tokenData.access_token;
```

#### 4. Fetch user information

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

## Complete example

Here is a complete JavaScript example:

```html
<!DOCTYPE html>
<html>
<head>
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
            clientSecret: 'YOUR_CLIENT_SECRET',
            redirectUri: window.location.origin + '/callback',
            authBaseUrl: 'https://auth.example.com'
        };

        // Sign-in function
        function login() {
            const state = Math.random().toString(36).substring(2);
            localStorage.setItem('oauth_state', state);

            const authUrl = `${CONFIG.authBaseUrl}/api/auth/oauth2/authorize?` +
                `client_id=${CONFIG.clientId}&` +
                `response_type=code&` +
                `redirect_uri=${encodeURIComponent(CONFIG.redirectUri)}&` +
                `scope=openid profile email&` +
                `state=${state}`;

            window.location.href = authUrl;
        }

        // Handle the callback
        async function handleCallback() {
            const urlParams = new URLSearchParams(window.location.search);
            const code = urlParams.get('code');
            const state = urlParams.get('state');

            if (!code) return;

            // Verify state
            const savedState = localStorage.getItem('oauth_state');
            if (state !== savedState) {
                alert('Security check failed');
                return;
            }

            try {
                // Exchange the token
                const tokenResponse = await fetch(`${CONFIG.authBaseUrl}/api/auth/oauth2/token`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: new URLSearchParams({
                        grant_type: 'authorization_code',
                        client_id: CONFIG.clientId,
                        client_secret: CONFIG.clientSecret,
                        code: code,
                        redirect_uri: CONFIG.redirectUri,
                    }),
                });

                const tokenData = await tokenResponse.json();
                const accessToken = tokenData.access_token;

                // Save the token
                localStorage.setItem('access_token', accessToken);

                // Fetch user information
                await loadUserInfo();

                // Clean up the URL
                window.history.replaceState({}, document.title, window.location.pathname);

            } catch (error) {
                console.error('Sign-in failed:', error);
                alert('Sign-in failed. Please try again.');
            }
        }

        // Load user information
        async function loadUserInfo() {
            const accessToken = localStorage.getItem('access_token');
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

        // Display user information
        function displayUserInfo(userInfo) {
            document.getElementById('login-section').style.display = 'none';
            document.getElementById('user-section').style.display = 'block';
            document.getElementById('user-info').innerHTML = `
                <p><strong>Username:</strong> ${userInfo.name || userInfo.username}</p>
                <p><strong>Email:</strong> ${userInfo.email}</p>
                <p><strong>Avatar:</strong> <img src="${userInfo.picture}" alt="Avatar" style="width: 50px; height: 50px; border-radius: 50%;"></p>
            `;
        }

        // Sign out
        function logout() {
            localStorage.removeItem('access_token');
            localStorage.removeItem('oauth_state');
            document.getElementById('login-section').style.display = 'block';
            document.getElementById('user-section').style.display = 'none';
        }

        // Check the sign-in state when the page loads
        window.addEventListener('load', async () => {
            // Handle the OAuth callback
            await handleCallback();

            // Check whether the user is already signed in
            const accessToken = localStorage.getItem('access_token');
            if (accessToken) {
                await loadUserInfo();
            }
        });
    </script>
</body>
</html>
```

## Next steps

Congratulations! You have completed the basic integration. Next you can:

1. [Configure more sign-in methods](/docs/login-config/) (Chinese) - Add social login
2. [Manage user accounts and security settings](/docs/usage/user-management) (Chinese) - Review roles, password changes and security options
3. [Read the API documentation](/docs/api) (Chinese) - Learn about more API features
4. [Best practices](/docs/development/best-practices) (Chinese) - Security and performance tuning

## Running into problems?

If you run into problems during the integration:

-   Read the [FAQ](/docs/usage/faq) (Chinese)
-   Read the [troubleshooting guide](/docs/usage/troubleshooting) (Chinese)
-   Contact technical support
