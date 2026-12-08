# Troubleshooting

<!-- zh-source: docs/usage/troubleshooting.md -->

This document provides solutions and debugging tips for common issues when using Caomei Auth.

## Common issues

### 1. Authentication issues

#### Problem: Login fails and returns "Invalid credentials"

**Possible causes:**

-   Wrong username/email or password
-   The account is disabled
-   The email is not verified (if verification is required)

**Solution:**

1. Verify the credentials the user entered
2. Check the user account status:
    ```bash
    # Query user status in the database
    SELECT id, email, banned, email_verified FROM user WHERE email = 'user@example.com';
    ```
3. If the email is not verified, resend the verification email

#### Problem: OAuth authorization fails and returns "Invalid client"

**Possible causes:**

-   `client_id` is wrong or does not exist
-   The client application is disabled
-   The redirect URI does not match

**Solution:**

1. Verify the client configuration:
    ```bash
    # Query OAuth application info
    SELECT id, client_id, redirect_uris, disabled FROM oauth_application WHERE client_id = 'your_client_id';
    ```
2. Check whether the redirect URI matches exactly (including scheme, domain, port, and path)
3. Confirm that the client application is not disabled

#### Problem: Token refresh fails

**Possible causes:**

-   `refresh_token` has expired
-   `refresh_token` has been revoked
-   Client authentication failed

**Solution:**

1. Check the token status:
    ```javascript
    // Check the token expiration time
    const tokenInfo = jwt.decode(refreshToken);
    console.log("Token expires at:", new Date(tokenInfo.exp * 1000));
    ```
2. If the token has expired, guide the user to sign in again
3. Verify that the client secret is correct

### 2. Social login issues

#### Problem: GitHub login fails

**Possible causes:**

-   The GitHub application is misconfigured
-   The callback URL does not match
-   The permission scopes are insufficient

**Solution:**

1. Check the GitHub application settings:

    - Confirm that `Authorization callback URL` is set to `https://your-domain.com/api/auth/callback/github`
    - Verify `Client ID` and `Client Secret`

2. Check the environment variables:

    ```env
    GITHUB_CLIENT_ID=your_github_client_id
    GITHUB_CLIENT_SECRET=your_github_client_secret
    ```

3. Test whether the callback URL is reachable

#### Problem: WeChat login returns "invalid openid"

**Possible causes:**

-   The WeChat application is misconfigured
-   Failed to obtain the openid
-   Network issues

**Solution:**

1. Check the WeChat Open Platform configuration
2. Verify the application review status
3. Check network connectivity:
    ```bash
    curl -X GET "https://api.weixin.qq.com/sns/oauth2/access_token?appid=APPID&secret=SECRET&code=CODE&grant_type=authorization_code"
    ```

### 3. Email delivery issues

#### Problem: The verification email fails to send

**Possible causes:**

-   SMTP is misconfigured
-   The email provider imposes limits
-   Network connection issues

**Solution:**

1. Check the SMTP configuration:

    ```env
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_USER=your-email@gmail.com
    SMTP_PASS=your-app-password
    SMTP_SECURE=false
    ```

2. Test the SMTP connection:

    ```javascript
    import nodemailer from "nodemailer";

    const transporter = nodemailer.createTransporter({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    // Test the connection
    transporter.verify((error, success) => {
        if (error) {
            console.log("SMTP Error:", error);
        } else {
            console.log("SMTP server connected successfully");
        }
    });
    ```

3. Check the email template and content

#### Problem: Emails are marked as spam

**Solution:**

1. Configure SPF records:

    ```dns
    v=spf1 include:_spf.google.com ~all
    ```

2. Configure DKIM signing
3. Set a reasonable sending rate
4. Use a professional email service provider

### 4. SMS delivery issues

#### Problem: The SMS verification code fails to send

**Possible causes:**

-   SMS service is misconfigured
-   Insufficient balance
-   Wrong phone number format
-   Rate limiting

**Solution:**

1. Verify the phone number format:

    ```javascript
    import { parsePhoneNumber } from "libphonenumber-js";

    try {
        const phoneNumber = parsePhoneNumber("+86 12312345678");
        console.log("Valid:", phoneNumber.isValid());
        console.log("Format:", phoneNumber.format("E.164"));
    } catch (error) {
        console.log("Invalid phone number:", error.message);
    }
    ```

2. Check the SMS service configuration and balance
3. Verify the API key and signature

### 5. Database issues

#### Problem: Database connection fails

**Possible causes:**

-   The database service is not running
-   Connection parameters are wrong
-   Network issues
-   The connection pool is exhausted

**Solution:**

1. Check the database service status:

    ```bash
    # PostgreSQL
    sudo systemctl status postgresql

    # MySQL
    sudo systemctl status mysql
    ```

2. Verify the connection parameters:

    ```env
    DATABASE_TYPE=postgres
    DATABASE_HOST=localhost
    DATABASE_PORT=5432
    DATABASE_USERNAME=auth_user
    DATABASE_PASSWORD=your_password
    DATABASE_NAME=caomei_auth
    ```

3. Test the database connection:

    ```bash
    # PostgreSQL
    psql -h localhost -U auth_user -d caomei_auth

    # MySQL
    mysql -h localhost -u auth_user -p caomei_auth
    ```

#### Problem: Database migration fails

**Solution:**

1. Check the syntax of the migration files
2. Verify the database permissions
3. Run the migration manually:
    ```bash
    npm run typeorm:migration:run
    ```

### 6. Performance issues

#### Problem: The API responds slowly

**Diagnostic steps:**

1. Enable verbose logging:

    ```env
    LOG_LEVEL=debug
    DATABASE_LOGGING=true
    ```

2. Analyze slow queries:

    ```sql
    -- PostgreSQL
    SELECT query, mean_exec_time, calls
    FROM pg_stat_statements
    ORDER BY mean_exec_time DESC
    LIMIT 10;

    -- MySQL
    SELECT * FROM mysql.slow_log
    ORDER BY start_time DESC
    LIMIT 10;
    ```

3. Monitor resource usage:

    ```bash
    # CPU and memory
    top -p $(pgrep node)

    # Database connections
    SELECT count(*) FROM pg_stat_activity; -- PostgreSQL
    SHOW PROCESSLIST; -- MySQL
    ```

**Optimization suggestions:**

-   Add database indexes
-   Use a connection pool
-   Enable query caching
-   Optimize database queries

### 7. Deployment issues

#### Problem: The Docker container fails to start

**Solution:**

1. Check the Docker logs:

    ```bash
    docker logs caomei-auth
    ```

2. Verify the environment variables:

    ```bash
    docker exec -it caomei-auth env | grep DATABASE
    ```

3. Check the network connection:
    ```bash
    docker exec -it caomei-auth ping database-host
    ```

#### Problem: Vercel deployment fails

**Common causes:**

-   Environment variables are not set
-   Function timeout
-   Memory limits
-   Version drift in Better Auth related dependencies, causing runtime module resolution failures

**Solution:**

1. Check the build logs
2. Set the correct environment variables
3. Optimize function performance to reduce execution time

#### Problem: The Vercel runtime reports `Cannot find module '/var/task/node_modules/@better-auth/core/dist/utils/host.mjs'`

**Symptoms:**

-   The home page, `/api/auth/get-session`, and other endpoints return 500 directly
-   `ERR_MODULE_NOT_FOUND` appears in the Vercel Runtime Logs
-   The error stack comes from `@better-auth/sso`

**Cause:**

`@better-auth/sso` and `better-auth` belong to a tightly coupled version family. If the lockfile resolves one of them to a newer patch version while the other stays on an older patch version, the runtime may reference an internal file that does not exist.

**Solution:**

1. Pin `@better-auth/sso` and `better-auth` to the same exact version; do not use only a loose `^` range.
2. Run `pnpm install` again and make sure both resolve to the same version in `pnpm-lock.yaml`.
3. You can check the current resolution with the following command:

    ```bash
    pnpm list @better-auth/sso better-auth @better-auth/core --depth 1
    ```

4. You can verify directly whether the runtime import works again with the following command:

    ```bash
    node --input-type=module -e "await import('@better-auth/sso'); console.log('sso-import-ok')"
    ```

## Debugging tips

### 1. Enable debug mode

```env
NODE_ENV=development
DEBUG=better-auth:*
LOG_LEVEL=debug
```

### 2. Use developer tools

Inspect network requests in the browser:

1. Open the developer tools (F12)
2. Switch to the Network tab
3. Perform an authentication action
4. Inspect the request and the response

### 3. Log analysis

Add custom logs:

```javascript
import { logger } from "@/server/utils/logger";

export default defineEventHandler(async (event) => {
    logger.info("API request started", {
        path: event.node.req.url,
        method: event.node.req.method,
        userAgent: getHeader(event, "user-agent"),
    });

    try {
        const result = await processRequest(event);
        logger.info("API request succeeded", { result });
        return result;
    } catch (error) {
        logger.error("API request failed", {
            error: error.message,
            stack: error.stack,
        });
        throw error;
    }
});
```

### 4. Health checks

Create a health check endpoint:

```javascript
// /api/health
export default defineEventHandler(async (event) => {
    const checks = {
        database: false,
        redis: false,
        smtp: false,
    };

    try {
        // Check the database
        await dataSource.query("SELECT 1");
        checks.database = true;
    } catch (error) {
        logger.error("Database health check failed", error);
    }

    try {
        // Check Redis
        if (redis) {
            await redis.ping();
            checks.redis = true;
        }
    } catch (error) {
        logger.error("Redis health check failed", error);
    }

    return {
        status: Object.values(checks).every(Boolean) ? "healthy" : "unhealthy",
        checks,
        timestamp: new Date().toISOString(),
    };
});
```

## Getting help

If none of the solutions above resolve your problem, you can:

1. **Check the logs**: inspect the application and database logs
2. **Search the documentation**: use the documentation search to find related information
3. **Read the source code**: see the [GitHub repository](https://github.com/CaoMeiYouRen/caomei-auth)
4. **File an issue**: describe your problem in [Issues](https://github.com/CaoMeiYouRen/caomei-auth/issues)
5. **Community discussion**: join the community discussion and ask for help

### When filing an issue, please include

-   The error message and stack trace
-   Steps to reproduce
-   Environment details (Node.js version, database version, etc.)
-   Relevant configuration (with sensitive information removed)
-   Log files (if any)

This helps us locate and resolve the problem faster.
