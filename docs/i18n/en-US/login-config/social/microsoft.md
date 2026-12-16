# Microsoft login configuration guide

<!-- zh-source: docs/login-config/social/microsoft.md -->

Microsoft login is suitable for enterprise users and users of the Microsoft ecosystem, supporting both personal Microsoft accounts and work/school accounts.

## Prerequisites

- A Microsoft account
- An application registered in the Azure Portal

## Configuration steps

### 1. Open the Azure Portal

1. Open the [Azure Portal](https://portal.azure.com/)
2. Sign in with your Microsoft account
3. If you do not have an Azure subscription, you can create a free account

### 2. Register an application

1. Type "Azure Active Directory" in the Azure Portal search bar
2. Choose the **Azure Active Directory** service
3. In the left menu, choose **App registrations**
4. Click **New registration**

### 3. Configure the app registration

Fill in the application details:

- **Name**: `Caomei Auth`
- **Supported account types**: choose the option that fits your needs
    - **Accounts in this organizational directory only**: single tenant only
    - **Accounts in any organizational directory**: multi-tenant (work/school accounts only)
    - **Accounts in any organizational directory and personal Microsoft accounts**: multi-tenant + personal accounts (recommended)
    - **Personal Microsoft accounts only**: personal accounts only
- **Redirect URI**:
    - Choose **Web** as the type
    - URI: `https://yourdomain.com/api/auth/callback/microsoft`

Click **Register** to create the application.

### 4. Configure authentication

1. On the app registration page, choose **Authentication**
2. In the **Redirect URIs** section:
    - Production: `https://yourdomain.com/api/auth/callback/microsoft`
    - Local development: `http://localhost:3000/api/auth/callback/microsoft`
3. In the **Implicit grant and hybrid flows** section:
    - Check **ID tokens** (used for implicit flow)
4. Confirm the correct choice in the **Supported account types** section
5. Click **Save**

### 5. Create a client secret

1. In the left menu, choose **Certificates & secrets**
2. Click **New client secret**
3. Add a description: `Caomei Auth client secret`
4. Choose an expiration (a longer period is recommended, such as 24 months)
5. Click **Add**
6. **Important**: copy the secret value immediately; it cannot be viewed again after leaving the page

### 6. Get the application information

On the **Overview** page, get the following:

- **Application (client) ID**: this is your Client ID
- **Directory (tenant) ID**: the tenant ID (optional, for single-tenant applications)

### 7. Configure environment variables

Add the following to your project's `.env` file:

```env
# Microsoft login configuration
MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret
```

### 8. Restart the application

After saving the environment variables, restart the application for the configuration to take effect.

## Scopes

Microsoft login retrieves the following user information by default:

- Basic personal information (name, avatar and so on)
- Email address
- User ID
- Tenant information (for work/school accounts)

## Test login

1. Open the sign-in page
2. Click the Microsoft sign-in button
3. Choose the account type (personal or work/school)
4. Sign in and authorize on the Microsoft authorization page
5. After signing in successfully, you are redirected back to the application

## Account types

### Personal Microsoft accounts

- Outlook.com, Hotmail.com and Live.com mailboxes
- Xbox Live accounts
- Skype accounts

### Work or school accounts

- Azure AD organizational accounts
- Office 365 enterprise accounts
- Educational institution accounts

## Advanced configuration

### Configure API permissions

If you need to access the Microsoft Graph API:

1. On the app registration page, choose **API permissions**
2. Click **Add a permission**
3. Choose **Microsoft Graph**
4. Choose the permission type:
    - **Delegated permissions**: on behalf of the signed-in user
    - **Application permissions**: permissions of the application itself
5. Add the required permissions, such as:
    - `User.Read`: read basic user profile
    - `Mail.Read`: read user mail
    - `Calendars.Read`: read user calendars

### Tenant-specific configuration

For single-tenant applications, you can specify the tenant ID:

```env
MICROSOFT_TENANT_ID=your_tenant_id
```

## Frequently asked questions

### 1. AADSTS50011: redirect URI mismatch

**Cause**: the redirect URI is configured incorrectly

**Solution**:
- Check the redirect URI configured in the Azure Portal
- Make sure the URI matches exactly, including protocol and port
- Use `http://localhost:3000` for local development

### 2. AADSTS65001: user or administrator has not consented

**Cause**: the user has not authorized or the application requires administrator consent

**Solution**:
- Check whether the requested permissions require administrator consent
- Contact the Azure AD administrator to grant authorization
- Reduce unnecessary permission requests

### 3. AADSTS70001: application not found

**Cause**: wrong Client ID or the application was deleted

**Solution**:
- Check the `MICROSOFT_CLIENT_ID` environment variable
- Confirm that the application exists in the Azure Portal
- Check whether the tenant ID is correct

### 4. Client secret expired

**Cause**: the client secret has expired

**Solution**:
- Create a new client secret in the Azure Portal
- Update the secret value in the environment variables
- Delete the expired secret

## Brand guidelines

Recommendations for the Microsoft sign-in button:

- **Color**: use the official Microsoft blue `#0078d4`
- **Icon**: use the official Microsoft icon
- **Text**: "Sign in with Microsoft" or "Continue with Microsoft"
- **Button style**: follow Microsoft design guidelines

## Enterprise features

### Conditional Access

Microsoft supports Conditional Access policies:

- Location-based access control
- Device compliance requirements
- Multi-factor authentication
- Risk assessment

### Single sign-on (SSO)

Configuring SSO can:

- Reduce the number of times users sign in
- Improve the user experience
- Integrate enterprise identity management

## Monitoring and analytics

### Sign-in reports

In the Azure Portal you can view:

- Sign-in frequency statistics
- User geographic distribution
- Device and application usage
- Anomalous sign-in detection

### API usage

Monitor Microsoft Graph API usage:

- Request frequency and latency
- Error rates and types
- Quota usage

## Cost considerations

### Free tier

The Azure AD free tier includes:

- Basic directory services
- User and group management
- Basic reports
- OAuth 2.0 authentication

### Paid features

Premium features include:

- Conditional Access
- Advanced threat detection
- Privileged identity management
- Detailed audit logs

## Related links

- [Microsoft identity platform documentation](https://docs.microsoft.com/en-us/azure/active-directory/develop/)
- [Azure Portal](https://portal.azure.com/)
- [Microsoft Graph API](https://docs.microsoft.com/en-us/graph/)
- [Azure AD pricing](https://azure.microsoft.com/en-us/pricing/details/active-directory/)
