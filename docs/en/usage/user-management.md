# User management

<!-- zh-source: docs/usage/user-management.md -->

This documentation guides you through the user management features of the Caomei Auth platform, including profile management, password settings, security options and more.

## Profile management

### View your personal information

1. After signing in, click the avatar or username in the top right corner
2. Choose "Personal center" or go directly to the `/profile` page
3. On the personal center page you can view:
    - Basic information (username, email, phone number and more)
    - Account creation time
    - Last sign-in time
    - Avatar information

### Edit your profile

On the personal center page you can change the following information:

#### Basic information

-   **Nickname**: the name shown on the platform
-   **Email**: used for notifications and password recovery
-   **Phone number**: used for SMS verification and password recovery
-   **Avatar**: upload a custom avatar image

#### Steps

1. On the personal center page click "Edit profile"
2. Change the fields that need updating
3. If you change the email or phone number, you must verify it
4. Click "Save" to finish the change

### Link social accounts

You can link multiple social media accounts to make signing in more convenient:

#### Supported social platforms

-   GitHub
-   Google
-   Microsoft
-   Discord
-   Apple
-   Twitter
-   Weibo
-   QQ

#### Steps

1. Find the "Social account linking" section on the personal center page
2. Click the icon of the platform you want to link
3. You are redirected to that platform to authorize
4. After authorization succeeds, you are returned automatically and the link is complete

## Password management

### Change your password

#### From the personal center

1. On the personal center page click "Security settings"
2. Find the "Change password" section
3. Enter your current password
4. Enter a new password (at least 8 characters, including letters and digits)
5. Confirm the new password
6. Click "Update password"

#### Password requirements

-   At least 8 characters
-   At least one lowercase letter
-   At least one uppercase letter
-   At least one digit
-   At least one special character (such as !@#$%^&\*)

The system supports four password strength levels:

-   **Weak**: at least 6 characters
-   **Medium**: at least 8 characters, including letters and digits
-   **Strong**: at least 8 characters, including uppercase and lowercase letters, digits and special characters (recommended)
-   **Very strong**: at least 12 characters, including multiple uppercase and lowercase letters, digits and special characters

### Forgot your password

If you forget your password, you can reset it in the following ways:

#### Email reset

1. On the sign-in page click "Forgot password"
2. Enter the email you registered with
3. Click "Send verification code" and check the 6-digit code in the email (valid for 5 minutes, up to 3 attempts)
4. Enter the code and the new password on the page and submit

> The **link** option in password reset emails has been retired (2026-11-15); verification codes are now the only path. If you later need cross-device reset, see [backlog §2.11](/docs/plan/backlog) (Chinese).

#### Phone number reset

1. On the forgot password page choose "Reset by phone number"
2. Enter the linked phone number
3. Click "Send verification code"
4. Enter the SMS verification code you receive
5. After verification succeeds, set a new password

## Account security settings

### Sign-in logs

Review your account's sign-in history to spot anomalous sign-ins early:

1. Go to the `/security` page
2. In the "Sign-in logs" section review:
    - Sign-in time
    - Sign-in IP address
    - Sign-in device information
    - Sign-in geographic location
    - Sign-in method

### Device management

Manage signed-in devices to protect your account:

#### View the device list

-   Device name and type
-   Operating system information
-   Browser information
-   Last active time
-   Current device marker

#### Device actions

-   **Current device**: shown as "Current device"
-   **Other devices**: you can "sign them out"
-   **Suspicious devices**: we recommend signing them out immediately and changing your password

### Two-factor authentication

Two-factor authentication is supported:

-   TOTP apps (such as Google Authenticator)
-   SMS verification codes
-   Email verification codes
-   Hardware security keys (planned)

## Account settings

### Privacy settings

#### Profile visibility

-   Whether the nickname is shown publicly
-   Whether the email is visible to other users
-   Whether the last active time is shown

#### Notification settings

-   Sign-in notification emails
-   Security alert SMS
-   System update notifications
-   Marketing email subscription

### Data export

You can request an export of your personal data:

1. Find "Data export" on the account settings page
2. Choose the type of data to export
3. Click "Request export"
4. The system sends a download link to your email within 24 hours

#### Exportable data

-   Basic personal information
-   Sign-in history
-   List of authorized applications
-   Operation logs

### Account deletion

To delete your account, contact the administrator:

⚠️ **Note**: Account deletion is irreversible and will:

-   Delete all personal data
-   Revoke all application authorizations
-   Clear sign-in sessions
-   Make it impossible to recover any information

## Application authorization management

### View authorized applications

In the "Application authorization" section of the personal center you can view:

-   Application name and icon
-   Authorization time
-   Granted permission scope
-   Last used time

### Revoke an application authorization

If you no longer use an application, you can revoke its authorization:

1. Find the target application in the authorized applications list
2. Click "Revoke authorization"
3. Confirm the revocation
4. The application can no longer access your account information

### Permissions

The permissions an application may request include:

-   **Basic information**: username, nickname, avatar
-   **Email address**: used for communication and notifications
-   **Phone number**: used for identity verification
-   **Sign-in status**: confirms the user's identity

## FAQ

### Q: How do I change my linked email?

A: On the personal center click "Edit profile", enter the new email, then verify the new email to finish the change.

### Q: What should I do if I forget my username?

A: You can sign in with your linked email or phone number; the system identifies the matching account automatically.

### Q: Can I link multiple social accounts at the same time?

A: Yes. You can link social accounts from multiple different platforms, so you can choose whichever you prefer for signing in.

### Q: How can I tell whether my account has been compromised?

A: Review the sign-in logs regularly and watch for unusual sign-in times, locations and devices. If you notice suspicious activity, change your password immediately.

### Q: Will other devices be signed out after I change my password?

A: Yes. For security, changing your password clears the sign-in state on all other devices, and they must sign in again.

## Technical support

If you run into problems while using the platform, you can:

-   Read the [FAQ](/docs/usage/faq) (Chinese) documentation
-   Consult the [troubleshooting](/docs/usage/troubleshooting) (Chinese) guide
-   Contact the system administrator
-   File a technical support ticket
