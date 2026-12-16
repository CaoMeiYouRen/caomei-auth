# Frequently asked questions

<!-- zh-source: docs/usage/faq.md -->

> **Find answers by topic**: Installation and deployment → [Installation and deployment](#installation-and-deployment); Authentication configuration → [Authentication configuration](#authentication-configuration); Email → [Email service](#email-service); Database → [Database issues](#database-issues); Security → [Security issues](#security-issues).
>
> The remaining topics are listed below; if nothing matches, open an issue using the template at the end of this page.

This document collects common questions and answers from users of Caomei Auth.

## Installation and deployment

### Q1: Which Node.js versions are supported?

**A**: Caomei Auth requires Node.js `^22.22.3` / `^24.15.0` / `>=26.0.0` (see `engines` in `package.json`). The latest LTS version is recommended.

```bash
# Check the Node.js version
node --version

# Recommended versions: 22.22.3+ / 24.15.0+ / 26+
```

### Q2: Which databases are supported?

**A**: The following databases are supported:

-   **PostgreSQL** (recommended) - version 12+
-   **MySQL** - version 8.0+
-   **SQLite** - suitable for development environments

PostgreSQL is recommended for production because it has better support for JSON fields.

### Q3: Why is pnpm recommended instead of npm?

**A**: pnpm has the following advantages:

-   Faster installation
-   Smaller disk usage
-   Stricter dependency management
-   Better monorepo support

If you must use npm, make sure you use npm 7 or later.

### Q4: How are environment variables handled when deploying with Docker?

**A**: There are several ways:

1. **Use an .env file**:

```bash
docker run --env-file .env caomei-auth
```

2. **Pass them on the command line**:

```bash
docker run -e AUTH_SECRET=your-secret caomei-auth
```

3. **Use Docker Compose**:

```yaml
services:
    app:
        environment:
            - AUTH_SECRET=${AUTH_SECRET}
```

## Authentication configuration

### Q5: How do I set an administrator user?

**A**: There are two ways to set an administrator:

1. **Environment variables** (recommended):

```env
ADMIN_USER_IDS=user-id-1,user-id-2,user-id-3
```

2. **API call**:

```javascript
// Existing administrator permission required
await authClient.admin.setRole({
    userId: "target-user-id",
    role: "admin",
});
```

### Q6: What should I do if I forget the administrator password?

**A**: Several solutions:

1. **Reset the password**: use the email reset feature
2. **Modify the database directly**:

```sql
-- Reset to the default password "password123"
UPDATE "user" SET password = '$2a$10$...' WHERE id = 'admin-user-id';
```

3. **Temporarily elevate privileges**: add another user ID through the environment variables

### Q7: Social sign-in is configured but does not work?

**A**: Please check the following:

1. **Whether the callback URL is correct**:

    - GitHub: `https://your-domain.com/api/auth/callback/github`
    - Google: `https://your-domain.com/api/auth/callback/google`

2. **Whether the environment variables are set**:

```env
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
```

3. **Whether the application has been reviewed and approved** (WeChat, QQ and others require review)

4. **Whether the domain has completed ICP filing** (required by platforms in mainland China)

## Email service

### Q8: Gmail SMTP authentication fails?

**A**: You need to use an app-specific password:

1. Enable two-step verification
2. Generate an app-specific password
3. Use the app password instead of your sign-in password

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
```

### Q9: The email is sent successfully but never arrives?

**A**: Common causes:

1. **The email is marked as spam**: check the spam folder
2. **Sender reputation issues**: configure SPF, DKIM and DMARC records
3. **The content is filtered**: avoid sensitive wording
4. **Recipient mailbox settings**: check whether emails from external domains are blocked

### Q10: How do I configure custom email templates?

**A**: The system currently uses a simple plain-text email format; HTML email templates are planned for a future version.

The current email content is managed by the better-auth plugin configuration. You can modify it in the related plugin configuration in `lib/auth.ts`:

```typescript
emailVerification: {
    sendVerificationEmail: async ({ user, url, token }, request) => {
        await sendEmail({
            to: user.email,
            subject: 'Verify your email address',
            text: `Click the link to verify your email: ${url}`,
        })
    },
},
emailOTP: {
    async sendVerificationOTP({ email, otp, type }) {
        if (type === 'sign-in') {
            await sendEmail({
                to: email,
                subject: 'Your sign-in verification code',
                text: `Your verification code is: ${otp}`,
            })
        }
        // ... other types of OTP emails
    },
}
      `,
        });
    };
}
```

## Database issues

### Q11: Database migration fails?

**A**: Common solutions:

1. **Check database permissions**: make sure the user has CREATE and ALTER privileges
2. **Create the database manually**:

```sql
-- PostgreSQL
CREATE DATABASE caomei_auth OWNER caomei_auth;

-- MySQL
CREATE DATABASE caomei_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. **Clean up and retry**:

```bash
# Drop the tables that were created (do this with care)
DROP DATABASE caomei_auth;
CREATE DATABASE caomei_auth;

# Run the migration again
pnpm build
```

### Q12: How do I back up and restore the database?

**A**: Database backup commands:

```bash
# PostgreSQL
pg_dump -h localhost -U caomei_auth caomei_auth > backup.sql
psql -h localhost -U caomei_auth caomei_auth < backup.sql

# MySQL
mysqldump -u caomei_auth -p caomei_auth > backup.sql
mysql -u caomei_auth -p caomei_auth < backup.sql

# SQLite
cp ./database/caomei-auth.sqlite ./backup/caomei-auth-backup.sqlite
```

### Q13: How do I configure the database connection pool?

**A**: Adjust it according to your server configuration:

```env
# Small application
DATABASE_MAX_CONNECTIONS=5

# Medium application
DATABASE_MAX_CONNECTIONS=10

# Large application
DATABASE_MAX_CONNECTIONS=20
```

## Performance issues

### Q14: How do I optimize slow response times?

**A**: Performance optimization suggestions:

1. **Enable Redis caching**:

```env
REDIS_URL=redis://localhost:6379
```

2. **Optimize database indexes**: make sure the main query columns are indexed

3. **CDN acceleration**: configure a CDN for static assets

4. **Load balancing**: deploy multiple instances

### Q15: Is memory usage too high?

**A**: Memory optimization:

1. **Adjust the Node.js memory limit**:

```bash
node --max-old-space-size=512 dist/server/index.mjs
```

2. **Optimize the database connection pool**:

```env
DATABASE_MAX_CONNECTIONS=5
```

3. **Enable garbage collection**:

```bash
node --expose-gc dist/server/index.mjs
```

## Security issues

### Q16: How do I improve system security?

**A**: Security best practices:

1. **Use a strong secret**:

```env
# Generate a 32-character random secret
AUTH_SECRET=$(openssl rand -hex 32)
```

2. **Enable HTTPS**:

```env
HTTPS_ONLY=true
SECURE_COOKIES=true
```

3. **Configure a firewall**: open only the necessary ports

4. **Update regularly**: keep dependencies up to date

### Q17: How do I prevent brute-force attacks?

**A**: Built-in rate limiting protection:

```typescript
rateLimit: {
  window: 60, // Time window (seconds)
  max: 60, // Maximum number of requests
  customRules: {
    '/sign-in/*': { window: 60, max: 3 }, // Sign-in rate limit
    '/sign-up/*': { window: 60, max: 3 }  // Sign-up rate limit
  }
}
```

### Q18: How do I audit user behavior?

**A**: Check the sign-in logs:

1. **Admin panel**: visit `/admin/logs` to view detailed logs
2. **API**: call the administrator API to fetch logs
3. **Database query**: query the session table directly

## Integration issues

### Q19: How do I integrate with an existing system?

**A**: Several integration approaches:

1. **OAuth 2.0 integration**: act as an identity provider
2. **SSO single sign-on**: iframe embedding or redirect
3. **API integration**: call through the REST API
4. **SDK integration**: use the better-auth client

### Q20: How do I resolve cross-origin issues?

**A**: CORS configuration:

```env
# Allowed origins
CORS_ORIGIN=https://your-frontend-domain.com

# Multiple origins
CORS_ORIGIN=https://domain1.com,https://domain2.com

# Allow all origins in development (not recommended for production)
CORS_ORIGIN=*
```

## Upgrade issues

### Q21: How do I upgrade to a new version?

**A**: Upgrade steps:

1. **Back up data**:

```bash
# Back up the database
pg_dump caomei_auth > backup.sql

# Back up the configuration file
cp .env .env.backup
```

2. **Update the code**:

```bash
git fetch origin
git checkout master
git pull origin master
```

3. **Update dependencies**:

```bash
pnpm install
```

4. **Run migrations**:

```bash
pnpm build
```

5. **Restart the service**:

```bash
pm2 restart caomei-auth
```

### Q22: How do I roll back if a problem appears after an upgrade?

**A**: Rollback steps:

1. **Restore the code**:

```bash
git checkout previous-working-commit
```

2. **Restore the database**:

```bash
psql caomei_auth < backup.sql
```

3. **Restore the configuration**:

```bash
cp .env.backup .env
```

4. **Restart the service**:

```bash
pm2 restart caomei-auth
```

## Development issues

### Q23: How do I debug in a local development environment?

**A**: Development environment setup:

```env
NODE_ENV=development
DEBUG=better-auth:*
LOG_LEVEL=debug
```

```bash
# Start the development server
pnpm dev

# View detailed logs
DEBUG=* pnpm dev
```

### Q24: How do I add custom fields?

**A**: Extending the user model:

1. **Create a migration file**:

```sql
ALTER TABLE "user" ADD COLUMN "custom_field" VARCHAR(255);
```

2. **Update the type definitions**:

```typescript
// types/user.ts
declare module "better-auth" {
    interface User {
        customField?: string;
    }
}
```

3. **Handle it during sign-up**:

```typescript
// Custom sign-up logic
export default defineEventHandler(async (event) => {
    // Handle custom fields
});
```

## Getting help

If your question is not in the list above, you can:

1. **Read the documentation**: [Caomei Auth documentation](https://auth-docs.cmyr.dev/)
2. **Read the source code**: [GitHub repository](https://github.com/CaoMeiYouRen/caomei-auth)
3. **Report an issue**: [GitHub Issues](https://github.com/CaoMeiYouRen/caomei-auth/issues)
4. **Community discussion**: [GitHub Discussions](https://github.com/CaoMeiYouRen/caomei-auth/discussions)

### Question template

To get help faster, please provide the following information:

````markdown
## Problem description

Briefly describe the problem you encountered

## Environment information

-   Node.js version:
-   Database type and version:
-   Deployment method:
-   Operating system:

## Steps to reproduce

1. Step one
2. Step two
3. Step three

## Expected result

Describe the expected behavior

## Actual result

Describe what actually happened

## Relevant logs

`Paste the relevant error logs`

## Solutions tried

Describe the solutions you have already tried
````

This helps us locate and resolve the problem faster.
