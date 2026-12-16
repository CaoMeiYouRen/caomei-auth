# SMS login configuration

<!-- zh-source: docs/login-config/sms-login.md -->

> **Find your entry point**: choose a provider → [Choosing a provider](#choosing-a-provider); set environment variables → [Environment variable configuration](#environment-variable-configuration); integrate the front end → [Front-end integration](#front-end-integration); validate phone numbers → [Phone number validation](#phone-number-validation).
>
> Prerequisites: an account with an available SMS provider (a Spug template ID or a Twilio SID / AuthToken); the full reference follows below.

SMS login provides phone-number-based authentication, supporting phone number + password login and SMS verification code login.

> **📌 Current implementation status**:
>
> -   ✅ **Implemented**: Spug SMS platform (mainland China phone numbers only)
> -   ✅ **Implemented**: Twilio SMS platform (global phone numbers supported)
> -   🚧 **Planned**: Alibaba Cloud SMS, Tencent Cloud SMS (international numbers supported)
> -   💡 **Extensible**: refer to the code to implement other SMS platforms yourself

## Features

-   **Phone number password login**: the traditional phone number + password login method
-   **SMS verification code login**: sign in with an SMS verification code, no password needed
-   **Phone number verification**: verify the phone number when a new user signs up
-   **Password reset**: reset the password by SMS

## Environment variable configuration

### Basic SMS configuration

```env
# Enable SMS features
NUXT_PUBLIC_PHONE_ENABLED=true

# SMS service configuration
PHONE_SENDER_NAME="Caomei Auth"          # SMS sender name
PHONE_EXPIRES_IN=300                 # Verification code validity (seconds)
PHONE_CHANNEL=twilio                 # SMS channel: spug or twilio
```

### Rate limit configuration

```env
# SMS sending limits
PHONE_DAILY_LIMIT=100                    # Global daily SMS limit
PHONE_SINGLE_USER_DAILY_LIMIT=3         # Daily verification code limit per phone number
```

## Supported SMS providers

> **📋 Current status**: Spug and Twilio are currently supported; other platforms are planned and under development.

### Spug SMS service (implemented)

Spug is a Chinese SMS provider offering stable and reliable SMS delivery.

> **⚠️ Important**: The Spug platform currently supports mainland China phone numbers (+86) only, not international phone numbers.

#### Configuration steps

1. Sign up for a [Spug account](https://push.spug.cc)
2. Create an SMS application
3. Configure the SMS template
4. Get the template ID

```env
PHONE_CHANNEL=spug
SPUG_TEMPLATE_ID=your-template-id
```

#### Supported range

-   ✅ Mainland China phone numbers (+86)
-   ❌ International phone numbers

#### SMS template format

Recommended SMS template:

```
${key1} welcome! Your verification code is ${key2}, valid for ${key3} minutes. Please ignore this message if you did not request it.
```

Template variable description:

-   `${key1}`: application name (filled in automatically)
-   `${key2}`: verification code (generated automatically)
-   `${key3}`: validity period (calculated automatically)

### Twilio SMS service (implemented)

Twilio is a leading global cloud communications platform supporting SMS delivery worldwide.

> **🌍 International support**: Twilio supports global phone numbers and is an ideal choice for international applications.

#### Configuration steps

1. Sign up for a [Twilio account](https://www.twilio.com)
2. Get the Account SID and Auth Token
3. Buy or request a Twilio phone number

```env
PHONE_CHANNEL=twilio
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number  # e.g. +12312345678
```

#### Supported range

-   ✅ Mainland China phone numbers (+86)
-   ✅ International phone numbers (globally supported)

#### SMS content format

The SMS content is generated automatically in the following format:

```
{PHONE_SENDER_NAME} welcome! Your verification code is {code}, valid for {expiresInMinutes} minutes. Please ignore this message if you did not request it.
```

For example:

```
Caomei Auth welcome! Your verification code is 123456, valid for 5 minutes. Please ignore this message if you did not request it.
```

### Alibaba Cloud SMS service (planned)

> **🚧 Development status**: This feature is under development and not implemented yet.

The Alibaba Cloud SMS service will support domestic and international phone numbers, suitable for scenarios that need international support.

```env
# Planned configuration options
PHONE_CHANNEL=aliyun
ALIYUN_ACCESS_KEY_ID=your-access-key-id
ALIYUN_ACCESS_KEY_SECRET=your-access-key-secret
ALIYUN_SMS_SIGN_NAME=your-sign-name
ALIYUN_SMS_TEMPLATE_CODE=SMS_123456789
```

#### Planned supported range

-   ✅ Mainland China phone numbers (+86)
-   ✅ International phone numbers (international SMS service must be enabled)

### Tencent Cloud SMS service (planned)

> **🚧 Development status**: This feature is under development and not implemented yet.

The Tencent Cloud SMS service will support sending to domestic and international phone numbers.

```env
# Planned configuration options
PHONE_CHANNEL=tencent
TENCENT_SECRET_ID=your-secret-id
TENCENT_SECRET_KEY=your-secret-key
TENCENT_SMS_APP_ID=your-app-id
TENCENT_SMS_SIGN=your-sign
TENCENT_SMS_TEMPLATE_ID=123456
```

#### Planned supported range

-   ✅ Mainland China phone numbers (+86)
-   ✅ International phone numbers (international SMS service must be enabled)

## Choosing a provider

Choose an SMS provider that fits your business needs:

| Provider | Status | Mainland China | International | Price | Recommended for |
| ------ | --------- | -------- | -------- | ---- | ------------------ |
| Spug   | ✅ Implemented | ✅       | ❌       | Lower | Mainland China users only |
| Twilio | ✅ Implemented | ✅       | ✅       | Medium | International support needed |
| Alibaba Cloud | 🚧 Planned | ✅       | ✅       | Medium | International support needed |
| Tencent Cloud | 🚧 Planned | ✅       | ✅       | Medium | International support needed |

> **💡 Extension tip**: To use another SMS provider, refer to the Spug and Twilio implementations in `server/utils/phone.ts` and add a new case branch to extend support.

### Provider recommendations

#### For domestic users

If your application mainly serves mainland China users:

-   **Prefer Spug**: lower cost, designed for the Chinese market
-   **Alternative Twilio**: slightly higher cost, but better stability and technical support

#### For international users

If your application needs to support international users:

-   **Strongly recommended Twilio**: global coverage, supporting 200+ countries and regions
-   **Wait for Alibaba Cloud / Tencent Cloud**: for better cost control, wait for the international SMS features of domestic cloud providers

#### For enterprise users

If you are an enterprise user with higher stability and compliance requirements:

-   **Twilio**: enterprise-grade stability, complete API and documentation
-   **Alibaba Cloud / Tencent Cloud**: friendlier for domestic compliance requirements, awaiting implementation

## Phone number format support

### Mainland China

Standard mainland China phone number formats are supported:

```javascript
// Supported formats
const validFormats = [
    "138****8888", // 11 digits
    "+86138****8888", // International format
    "86-138-****-8888", // With separators
];
```

### International numbers

The Twilio SMS provider is now supported and can send to international phone numbers.

```javascript
// Example international number formats (supported by Twilio)
const internationalFormats = [
    "+1-555-123-4567", // United States (reserved, common test number)
    "+44-20-1234-5678", // United Kingdom
    "+81-90-1234-5678", // Japan
    "+86-138-****-8888", // China
];
```

> **💡 Tip**: When using Twilio, make sure the phone number includes the correct country code (such as +1, +86).

## Front-end integration

### Phone number password login

```vue
<template>
    <form @submit.prevent="loginWithPhone">
        <div class="form-group">
            <label>Phone number</label>
            <phone-input v-model="phone" required placeholder="Enter your phone number" />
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

const phone = ref("");
const password = ref("");
const isLoading = ref(false);

const loginWithPhone = async () => {
    isLoading.value = true;
    try {
        await authClient.signIn.phone({
            phone: phone.value,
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

### SMS verification code login

```vue
<template>
    <form @submit.prevent="step === 1 ? sendSmsCode() : loginWithSmsCode()">
        <div class="form-group">
            <label>Phone number</label>
            <phone-input
                v-model="phone"
                required
                :disabled="step === 2"
                placeholder="Enter your phone number"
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
            <button
                type="button"
                @click="sendSmsCode"
                :disabled="countdown > 0"
            >
                {{ countdown > 0 ? `Resend in ${countdown}s` : "Resend" }}
            </button>
        </div>
    </form>
</template>

<script setup>
import { authClient } from "@/lib/auth-client";

const phone = ref("");
const code = ref("");
const step = ref(1); // 1: send the verification code, 2: enter the verification code
const isLoading = ref(false);
const countdown = ref(0);

const buttonText = computed(() => {
    if (isLoading.value) return "Processing...";
    return step.value === 1 ? "Send verification code" : "Sign in";
});

const sendSmsCode = async () => {
    isLoading.value = true;
    try {
        await $fetch("/api/auth/phone-number/send-otp", {
            method: "POST",
            body: { phoneNumber: phone.value },
        });
        step.value = 2;
        startCountdown();
    } catch (error) {
        console.error("Failed to send verification code:", error);
    } finally {
        isLoading.value = false;
    }
};

const loginWithSmsCode = async () => {
    isLoading.value = true;
    try {
        await authClient.phoneNumber.verify({
            phoneNumber: phone.value,
            code: code.value,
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

### Phone number input component

```vue
<template>
    <div class="phone-input">
        <select v-model="countryCode" class="country-select">
            <option value="+86">🇨🇳 +86</option>
            <option value="+1">🇺🇸 +1</option>
            <option value="+44">🇬🇧 +44</option>
            <option value="+81">🇯🇵 +81</option>
        </select>
        <input
            v-model="phoneNumber"
            type="tel"
            :placeholder="placeholder"
            @input="onInput"
            class="phone-number-input"
        />
    </div>
</template>

<script setup>
interface Props {
  modelValue?: string
  placeholder?: string
}

interface Emits {
  (e: 'update:modelValue', value: string): void
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Enter your phone number'
})

const emit = defineEmits<Emits>()

const countryCode = ref('+86')
const phoneNumber = ref('')

const onInput = () => {
  const fullPhone = countryCode.value + phoneNumber.value
  emit('update:modelValue', fullPhone)
}

// Parse the full phone number passed in
watch(() => props.modelValue, (value) => {
  if (value) {
    const match = value.match(/^(\+\d{1,3})(.+)$/)
    if (match) {
      countryCode.value = match[1]
      phoneNumber.value = match[2]
    }
  }
})
</script>

<style scoped>
.phone-input {
    display: flex;
    border: 1px solid #ddd;
    border-radius: 4px;
    overflow: hidden;
}

.country-select {
    min-width: 80px;
    border: none;
    padding: 8px;
    background: #f5f5f5;
}

.phone-number-input {
    flex: 1;
    border: none;
    padding: 8px;
    outline: none;
}
</style>
```

## Phone number validation

### Format validation

The project uses the `google-libphonenumber` and `validator` libraries for phone number validation and formatting, providing more accurate international support.

```typescript
import { validatePhone } from "@/utils/validate";
import {
    formatPhoneNumber,
    formatPhoneNumberInternational,
} from "@/utils/phone";

// Phone number format validation (using the validator library)
// Supports global phone number formats in strict mode (country code required)
export function validatePhoneNumber(phone: string): boolean {
    return validatePhone(phone, "any"); // 'any' means all country phone number formats are supported
}

// Validate a phone number for a specific country
export function validatePhoneByCountry(
    phone: string,
    locale: "zh-CN" | "en-US" | "en-GB" | "ja-JP"
): boolean {
    return validatePhone(phone, locale);
}

// Format a phone number to E164 format (for database storage)
// For example: +12024561414
export function formatPhoneForStorage(phone: string, region?: string): string {
    return formatPhoneNumber(phone, region);
}

// Format a phone number to international format (for display)
// For example: +1 202-456-1414
export function formatPhoneForDisplay(phone: string, region?: string): string {
    return formatPhoneNumberInternational(phone, region);
}

// Example usage
const phoneNumber = "+86138****8888";

// Validate the phone number format
if (validatePhoneNumber(phoneNumber)) {
    // Format for storage
    const storageFormat = formatPhoneForStorage(phoneNumber);
    console.log("Storage format:", storageFormat); // +86138****8888

    // Format for display
    const displayFormat = formatPhoneForDisplay(phoneNumber);
    console.log("Display format:", displayFormat); // +86 138 **** 8888
}
```

### Usage in the project

Refer to the implementations in `utils/validate.ts` and `utils/phone.ts`:

```typescript
// Import the validation function from utils/validate.ts
import { validatePhone } from "@/utils/validate";

// Import the formatting functions from utils/phone.ts
import {
    formatPhoneNumber,
    formatPhoneNumberInternational,
    getRegionCodeForPhoneNumber,
} from "@/utils/phone";

// Validate the phone number (strict mode, country code required)
const isValidPhone = validatePhone("+86138****8888", "any");

// Format to E164 format (database storage)
const e164Format = formatPhoneNumber("+86138****8888");

// Format to international display format
const internationalFormat = formatPhoneNumberInternational("+86138****8888");

// Get the region code of the phone number
const regionCode = getRegionCodeForPhoneNumber("+86138****8888"); // 'CN'
```

## Frequently asked questions

### 1. SMS sending fails

**Possible causes**:

-   Incorrect phone number format
-   Wrong SMS provider configuration
-   Insufficient account balance
-   SMS content blocked by the carrier
-   Trying to send to an international phone number (only mainland China numbers are supported at the moment)

**Solution**:

```bash
# Check the phone number format
echo "Phone number: $PHONE_NUMBER"

# Verify the SMS service configuration
curl -X POST https://api.spug.cc/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "138****8888", "template_id": "123456"}'

# Note: only mainland China phone numbers are supported at the moment; wait for other providers for international SMS
```

### 2. Verification code not received

**Possible causes**:

-   Phone signal issues
-   SMS blocked by the carrier
-   Carrier delays
-   Phone settings issues

**Solution**:

-   Check the phone signal and settings
-   Contact your carrier's customer service
-   Use an alternative verification method

### 3. Verification code expired

**Solution**:

```env
# Adjust the verification code validity period
PHONE_EXPIRES_IN=600  # Extend to 10 minutes
```

### 4. SMS costs are too high

**Optimization options**:

-   Use a CAPTCHA for pre-filtering
-   Enforce stricter sending limits
-   Choose a more cost-effective provider
-   Optimize the SMS template content

## Testing and debugging

### Development environment testing

```bash
# Test the SMS sending API
curl -X POST http://localhost:3000/api/auth/phone-number/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+86138****8888"}'

# Test phone number sign-in
curl -X POST http://localhost:3000/api/auth/sign-in/phone-number \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+86138****8888",
    "password": "password123"
  }'
```

### Testing tools

-   **Simulator testing**: test with simulated phone numbers
-   **Real device testing**: verify the full flow with a real phone number
-   **Load testing**: test concurrent sending capacity

## Extension development guide

### Adding a new SMS provider

If you need to integrate another SMS provider, follow these steps:

1. **Update the environment variable configuration**

Add the new configuration items to `.env.example`:

```env
# New SMS provider configuration
PHONE_CHANNEL=new-provider
NEW_PROVIDER_API_KEY=your-api-key
NEW_PROVIDER_SECRET=your-secret
```

## FAQ

### Twilio questions

**Q: What are the requirements for Twilio phone number format?**
A: Twilio requires phone numbers to include the country code, for example `+86138****8888` or `+15551234567`.

**Q: How do I get the Twilio Account SID and Auth Token?**
A:

1. Sign in to the [Twilio Console](https://console.twilio.com/)
2. The Account SID is on the console home page
3. The Auth Token is on the same page; you may need to click "view" to reveal it

**Q: How do I get a Twilio phone number?**
A:

1. Go to the Phone Numbers page in the Twilio Console
2. Click "Buy a number" to buy a new number
3. Choose a number that supports SMS
4. Set it as the `TWILIO_PHONE_NUMBER` environment variable

**Q: Twilio SMS sending fails; how do I troubleshoot?**
A:

1. Check whether the environment variables are complete
2. Confirm that the Twilio account balance is sufficient
3. Verify the target phone number format (include the country code)
4. Check the server logs for detailed error messages

### Spug questions

**Q: Spug or Twilio, which is more suitable?**
A:

-   If you only serve users in China and care about cost, choose Spug
-   If you need international support or better stability, choose Twilio

**Q: Can I configure multiple SMS providers at the same time?**
A: Not currently; `PHONE_CHANNEL` selects a single provider. If needed, you can extend the code to implement failover.

### General questions

**Q: The SMS verification code does not arrive; what should I do?**
A:

1. Check whether the phone number format is correct
2. Confirm that the SMS provider configuration is correct
3. Check the server logs for error messages
4. Check whether the sending rate limit has been triggered

**Q: How do I adjust the SMS sending rate limits?**
A: Use the following environment variables:

```env
PHONE_DAILY_LIMIT=100                    # Global daily limit
PHONE_SINGLE_USER_DAILY_LIMIT=3         # Per-user daily limit
PHONE_LIMIT_WINDOW=86400                 # Limit window (seconds)
```

**Q: How do I customize the SMS content?**
A:

-   **Spug**: configure the SMS template on the Spug platform
-   **Twilio**: modify the `messageBody` variable in `server/utils/phone.ts`

## Development and testing

### Test configuration

Test SMS features in a development environment:

```env
# Development environment configuration example
NODE_ENV=development
PHONE_CHANNEL=twilio
TWILIO_ACCOUNT_SID=your-test-account-sid
TWILIO_AUTH_TOKEN=your-test-auth-token
TWILIO_PHONE_NUMBER=+12312345678
PHONE_DAILY_LIMIT=10
PHONE_SINGLE_USER_DAILY_LIMIT=5
```

### Debugging tips

1. **Enable logs**: make sure the log level is set to `debug` or lower
2. **Check the network**: confirm that the server can reach the SMS provider's API
3. **Verify the configuration**: use the `getTwilioConfigStatus()` function in `server/utils/twilio-sms.ts` to check the configuration status

### Testing Twilio separately

You can create a simple test script to verify the Twilio configuration:

```typescript
// test-twilio.ts
import { sendSms, getTwilioConfigStatus } from "./server/utils/twilio-sms";

async function testTwilio() {
    // Check the configuration status
    const status = getTwilioConfigStatus();
    console.log("Twilio configuration status:", status);

    if (status.isConfigured) {
        try {
            const result = await sendSms("+86138****0000", "Test SMS");
            console.log("Sent successfully:", result);
        } catch (error) {
            console.error("Sending failed:", error);
        }
    } else {
        console.log("Twilio configuration is incomplete");
    }
}

testTwilio();
```

## Contributing and extending

If you want to add support for a new SMS provider, Pull Requests are welcome! Refer to the existing Spug and Twilio implementations and make sure to:

1. Add the corresponding environment variable configuration
2. Add a new case branch in `server/utils/phone.ts`
3. Update the documentation
4. Add proper error handling and logging
5. Test thoroughly

---

> **🎯 Summary**: Caomei Auth now supports Spug (domestic) and Twilio (international) SMS platforms, meeting the needs of applications in different regions and of different scales. Choose the right provider, configure the environment variables correctly, and SMS verification is ready to use.

        })

        const resp = await fetch('https://api.new-provider.com/send', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${NEW_PROVIDER_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body,
        })

        return resp.json()
    }
    default:
        throw new Error('No SMS sending channel matched; switch to another login method or implement SMS sending')

}

````

3. **Update phone number validation**

If the new provider supports international numbers, you may need to adjust the logic of the `validatePhone` function.

4. **Add configuration validation**

Add the new environment variables in `utils/env.ts`:

```typescript
export const NEW_PROVIDER_API_KEY = getEnv('NEW_PROVIDER_API_KEY')
export const NEW_PROVIDER_SECRET = getEnv('NEW_PROVIDER_SECRET')
export const NEW_PROVIDER_TEMPLATE_ID = getEnv('NEW_PROVIDER_TEMPLATE_ID')
````

5. **Update the documentation**

Add the configuration instructions and usage guide for the new provider to this document.

### Contributing code

If you successfully integrate a new SMS provider, Pull Requests are welcome:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/add-sms-provider`)
3. Commit the changes (`git commit -am 'feat: add new SMS provider support'`)
4. Push the branch (`git push origin feature/add-sms-provider`)
5. Create a Pull Request

## Legal compliance

### Privacy protection

-   Clearly inform users about the purpose of SMS messages
-   Obtain explicit user consent
-   Provide an opt-out mechanism
-   Store phone number data securely

### Anti-spam SMS

-   Enforce sending frequency limits
-   Provide a clear opt-out method
-   Avoid sending marketing SMS
-   Comply with local laws and regulations
