# Email login configuration

<!-- zh-source: docs/login-config/email-login.md -->

Email login is the most common authentication method and supports two modes: email + password login and email verification code login.

## Features

-   **Email password login**: the traditional email + password login method
-   **Email verification code login**: sign in with an email verification code, no password needed
-   **Email verification**: verify the email when a new user signs up
-   **Password reset**: reset the password by email
-   **Multiple email providers**: Gmail, Tencent Exmail, Alibaba Cloud DirectMail, Outlook and more
-   **Rate limiting**: global and per-user email sending frequency limits
-   **Security configuration**: password strength requirements, brute-force protection and more

> **Note**: Emails currently use plain-text format; HTML email templates are planned for a future version.

## Environment variable configuration

### Basic email configuration

```env
# SMTP server configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM="Your App Name <your-email@gmail.com>"

# Verification code configuration
EMAIL_EXPIRES_IN=300  # Verification code validity (seconds)
```

### Rate limit configuration

```env
# Email sending limits
EMAIL_DAILY_LIMIT=100                    # Global daily email limit
EMAIL_SINGLE_USER_DAILY_LIMIT=5         # Daily verification code limit per email address
```

## Supported email providers

### Gmail configuration

1. Enable two-step verification
2. Generate an app password
3. Use the app password as `EMAIL_PASS`

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
EMAIL_FROM="Your App <your-email@gmail.com>"
```

### Tencent Exmail

```env
EMAIL_HOST=smtp.exmail.qq.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@yourcompany.com
EMAIL_PASS=your-password
EMAIL_FROM="Your App <your-email@yourcompany.com>"
```

### Alibaba Cloud DirectMail

```env
EMAIL_HOST=smtpdm.aliyun.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@your-domain.com
EMAIL_PASS=your-smtp-password
EMAIL_FROM="Your App <your-email@your-domain.com>"
```

### Outlook/Hotmail

```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
EMAIL_FROM="Your App <your-email@outlook.com>"
```

### Resend

Resend is a modern email sending service designed for developers, offering a simple API and reliable email delivery.

1. Sign up for a [Resend account](https://resend.com)
2. Create an API key
3. Verify the sending domain (optional, but recommended for production)

```env
EMAIL_HOST=smtp.resend.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=resend
EMAIL_PASS=your-resend-api-key
EMAIL_FROM="Your App <your-email@your-domain.com>"
```

#### Resend features

-   **Developer-friendly**: a simple API and clear documentation
-   **High deliverability**: excellent email delivery infrastructure
-   **Real-time analytics**: detailed sending statistics and analysis
-   **Domain verification**: supports custom domain verification to improve email reputation
-   **Template support**: built-in HTML email template feature
-   **Free tier**: send 3,000 emails per month for free

#### Configuration steps

1. **Get an API key**:

    - Sign in to the Resend console
    - Open the API Keys page
    - Create a new API key
    - Copy the API key and use it as `EMAIL_PASS`

2. **Domain verification (recommended)**:

    - Add your domain in the Resend console
    - Configure DNS records (SPF, DKIM, DMARC)
    - Verify the domain status
    - Use the verified domain as the sender address

3. **Sender address configuration**:

    ```env
    # Use the verified domain
    EMAIL_FROM="Caomei Auth <noreply@yourdomain.com>"

    # Or use the test domain provided by Resend (development only)
    EMAIL_FROM="Caomei Auth <test@resend.dev>"
    ```

#### Usage recommendations

-   **Production**: verify your own domain to get better deliverability and brand consistency
-   **Development**: use the test domain provided by Resend for quick testing
-   **Monitoring**: use Resend analytics to monitor email sending
-   **Templates**: consider using Resend's template feature (requires further integration work)

## Email templates

Email types currently sent by the system:

### Sign-in verification code email

```
Subject: Your sign-in verification code
Body: Your verification code is: 123456
```

### Email verification code email

```
Subject: Verify your email address
Body: Your verification code is: 123456
```

### Password reset verification code email

```
Subject: Reset your password
Body: Your verification code is: 123456
```

> **Removed (2026-11-15)**: Password reset only provides verification code emails and no longer sends reset emails with a link; `POST /api/auth/request-password-reset` always returns `400 RESET_PASSWORD_DISABLED`. See the [backlog §2.11](/docs/plan/backlog) (Chinese) for the reason and the conditions for re-enabling it.

### Email verification link email

```
Subject: Verify your email address
Body: Click the link to verify your email: [verification link]
```

## Front-end integration

### Email password login

```vue
<template>
    <form @submit.prevent="loginWithEmail">
        <div class="form-group">
            <label>Email address</label>
            <input
                v-model="email"
                type="email"
                required
                placeholder="Enter your email address"
            />
        </div>

        <div class="form-group">
            <label>Password</label>
            <input
                v-model="password"
                type="password"
                required
                placeholder="Enter your password"
            />
        </div>

        <button type="submit" :disabled="isLoading">
            {{ isLoading ? "Signing in..." : "Sign in" }}
        </button>
    </form>
</template>

<script setup>
import { authClient } from "@/lib/auth-client";

const email = ref("");
const password = ref("");
const isLoading = ref(false);

const loginWithEmail = async () => {
    isLoading.value = true;
    try {
        await authClient.signIn.email({
            email: email.value,
            password: password.value,
        });
        await navigateTo("/");
    } catch (error) {
        console.error("Sign-in failed:", error);
    } finally {
        isLoading.value = false;
    }
};
</script>
```

### Email verification code login

```vue
<template>
    <form @submit.prevent="step === 1 ? sendCode() : loginWithCode()">
        <div class="form-group">
            <label>Email address</label>
            <input
                v-model="email"
                type="email"
                required
                :disabled="step === 2"
                placeholder="Enter your email address"
            />
        </div>

        <div v-if="step === 2" class="form-group">
            <label>Verification code</label>
            <input
                v-model="code"
                type="text"
                required
                placeholder="Enter the 6-digit verification code"
                maxlength="6"
            />
        </div>

        <button type="submit" :disabled="isLoading">
            {{ buttonText }}
        </button>

        <div v-if="step === 2" class="resend-section">
            <button type="button" @click="sendCode" :disabled="countdown > 0">
                {{ countdown > 0 ? `Resend in ${countdown}s` : "Resend" }}
            </button>
        </div>
    </form>
</template>

<script setup>
import { authClient } from "@/lib/auth-client";

const email = ref("");
const code = ref("");
const step = ref(1); // 1: send the verification code, 2: enter the verification code
const isLoading = ref(false);
const countdown = ref(0);

const buttonText = computed(() => {
    if (isLoading.value) return "Processing...";
    return step.value === 1 ? "Send verification code" : "Sign in";
});

const sendCode = async () => {
    isLoading.value = true;
    try {
        await $fetch("/api/auth/email-otp/send-verification-otp", {
            method: "POST",
            body: { email: email.value, type: "sign-in" },
        });
        step.value = 2;
        startCountdown();
    } catch (error) {
        console.error("Failed to send verification code:", error);
    } finally {
        isLoading.value = false;
    }
};

const loginWithCode = async () => {
    isLoading.value = true;
    try {
        await authClient.signIn.emailOtp({
            email: email.value,
            otp: code.value,
        });
        await navigateTo("/");
    } catch (error) {
        console.error("Sign-in failed:", error);
    } finally {
        isLoading.value = false;
    }
};

const startCountdown = () => {
    countdown.value = 60;
    const timer = setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0) {
            clearInterval(timer);
        }
    }, 1000);
};
</script>
```

## Security configuration

### Password strength requirements

```env
# Password policy configuration
PASSWORD_MIN_LENGTH=8
PASSWORD_REQUIRE_UPPERCASE=true
PASSWORD_REQUIRE_LOWERCASE=true
PASSWORD_REQUIRE_NUMBERS=true
PASSWORD_REQUIRE_SYMBOLS=true
```

### Brute-force protection

```env
# Sign-in failure lockout configuration
MAX_LOGIN_ATTEMPTS=5         # Maximum sign-in attempts
LOCK_DURATION=900           # Lockout duration (seconds)
```

### Email verification requirements

```env
# Email verification configuration
REQUIRE_EMAIL_VERIFICATION=true    # Whether email verification is required
EMAIL_VERIFICATION_EXPIRES=24      # Email verification link validity (hours)
```

## Test configuration

### Development environment testing

```bash
# Test email sending
curl -X POST http://localhost:3000/api/auth/email-otp/send-verification-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "type": "sign-in"}'

# Test sign-in
curl -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Email testing tools

The following tools are recommended for testing email:

-   **MailHog**: a local email testing server
-   **Mailtrap**: an online email testing service
-   **Gmail**: test with a real mailbox

## Frequently asked questions

### 1. Email sending fails

**Possible causes**:

-   Incorrect SMTP configuration
-   Wrong email password
-   Security restrictions from the email provider

**Solution**:

```bash
# Check the SMTP connection
telnet smtp.gmail.com 587

# Check the environment variables
echo $EMAIL_HOST
echo $EMAIL_USER
```

### 2. Email is marked as spam

**Solution**:

-   Configure SPF records
-   Configure DKIM signing
-   Use an authenticated SMTP service
-   Improve the email content

### 3. Verification code does not arrive

**Possible causes**:

-   The email is filtered
-   The email address is wrong
-   The server clock is out of sync

**Solution**:

-   Check the spam folder
-   Verify the email address format
-   Synchronize the server clock

### 4. Gmail app password setup

1. Sign in to your Google account
2. Go to Account settings > Security
3. Enable two-step verification
4. Generate an app password
5. Use the app password instead of your regular password

## Monitoring and logging

### Email sending logs

```javascript
// Log the email sending status
console.log({
    type: "email_sent",
    to: email,
    subject: subject,
    status: "success",
    timestamp: new Date().toISOString(),
});
```

### Sending statistics

Monitor email sending:

-   Sending success rate
-   Sending failure reasons
-   User verification rate
-   Provider performance

## Future plans

### Email template system

The following features are planned for future versions:

1. **HTML email templates**

    - Support custom HTML templates
    - Template variable substitution
    - Responsive email design

2. **Multilingual email templates**

    - Send emails in the user's preferred language
    - Support internationalized template management

3. **Email template management UI**

    - Visually edit email templates in the admin panel
    - Template preview and testing
    - Template versioning

4. **Advanced email features**
    - Email sending statistics and analytics
    - Email tracking and read receipts
    - Automated email workflows
