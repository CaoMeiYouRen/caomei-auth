# Cloudflare Workers deployment

<!-- zh-source: docs/deployment/cloudflare.md -->

> ⚠️ **Note**: Cloudflare Workers deployment is not supported in the current version. This document describes a planned feature.

Cloudflare Workers provides edge computing that runs in 200+ data centers worldwide, with very low latency and high availability.

## System requirements

-   Cloudflare account
-   Wrangler CLI >= 3.0
-   External database service (Cloudflare D1 or PlanetScale recommended)

## Preparation

### 1. Install the Wrangler CLI

```bash
npm install -g wrangler
```

### 2. Log in to Cloudflare

```bash
wrangler auth login
```

## Project configuration

### 1. Create wrangler.toml

```toml
name = "caomei-auth"
main = "dist/index.js"
compatibility_date = "2024-01-01"
compatibility_flags = ["nodejs_compat"]

[env.production]
name = "caomei-auth-prod"
vars = { NODE_ENV = "production" }

[env.staging]
name = "caomei-auth-staging"
vars = { NODE_ENV = "staging" }

# D1 database binding
[[d1_databases]]
binding = "DB"
database_name = "caomei_auth"
database_id = "your-database-id"

# KV storage for sessions
[[kv_namespaces]]
binding = "SESSIONS"
id = "your-kv-namespace-id"
preview_id = "your-preview-kv-namespace-id"

# R2 storage for file uploads
[[r2_buckets]]
binding = "UPLOADS"
bucket_name = "caomei-auth-uploads"
```

### 2. Create the Nuxt configuration

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
    nitro: {
        preset: "cloudflare-pages",
        // or use the Workers preset
        // preset: 'cloudflare'
    },

    // Runtime configuration
    runtimeConfig: {
        authSecret: process.env.AUTH_SECRET,
        databaseUrl: process.env.DATABASE_URL,
        emailHost: process.env.EMAIL_HOST,
        // ... other configuration
    },

    // Disable features that SSR does not support
    ssr: true,
    experimental: {
        payloadExtraction: false,
    },
});
```

## Database configuration

The Cloudflare Workers environment requires a D1 database or an external database service.

For the detailed database configuration guide, see: **👉 [Database configuration guide](./database)**

### Using Cloudflare D1

#### 1. Create the D1 database

```bash
# Create the database
wrangler d1 create caomei_auth

# Run migrations
wrangler d1 execute caomei_auth --file=./database/sqlite/create.sql
```

#### 2. Configure the database connection

```typescript
// server/utils/db.ts
export async function getDatabase() {
    // Use D1 in Cloudflare Workers
    if (process.env.CLOUDFLARE) {
        return (globalThis as any).DB;
    }

    // Use SQLite for local development
    const { Database } = await import("better-sqlite3");
    return new Database("database/caomei-auth.sqlite");
}
```

### Using an external database

```toml
# wrangler.toml
[vars]
DATABASE_URL = "your-external-database-url"
```

## Environment variable configuration

### 1. Set production environment variables

```bash
# Set the secret
wrangler secret put AUTH_SECRET --env production

# Set the email configuration
wrangler secret put EMAIL_HOST --env production
wrangler secret put EMAIL_USER --env production
wrangler secret put EMAIL_PASS --env production

# Set the database
wrangler secret put DATABASE_URL --env production
```

### 2. Set environment variables in bulk

Create `secrets.json`:

```json
{
    "AUTH_SECRET": "your-super-secret-key",
    "EMAIL_HOST": "smtp.gmail.com",
    "EMAIL_USER": "your-email@gmail.com",
    "EMAIL_PASS": "your-app-password",
    "DATABASE_URL": "your-database-url"
}
```

```bash
# Upload in bulk
for key in $(jq -r 'keys[]' secrets.json); do
  value=$(jq -r ".$key" secrets.json)
  echo "$value" | wrangler secret put "$key" --env production
done
```

## Deployment workflow

### 1. Build the project

```bash
# Install dependencies
pnpm install

# Build the project
pnpm build
```

### 2. Deploy to Workers

```bash
# Deploy to production
wrangler deploy --env production

# Deploy to staging
wrangler deploy --env staging
```

### 3. Custom domain

```bash
# Add a custom domain
wrangler route add "auth.your-domain.com/*" caomei-auth-prod
```

## Storage configuration

### File uploads (R2)

```typescript
// server/api/file/upload.post.ts
export default defineEventHandler(async (event) => {
    const { UPLOADS } = event.context.cloudflare.env;

    const formData = await readMultipartFormData(event);
    const file = formData?.[0];

    if (!file) {
        throw createError({
            statusCode: 400,
            statusMessage: "No file provided",
        });
    }

    // Upload to R2
    await UPLOADS.put(`uploads/${file.filename}`, file.data, {
        httpMetadata: {
            contentType: file.type,
        },
    });

    return { success: true, filename: file.filename };
});
```

### Session storage (KV)

```typescript
// server/utils/session.ts
export async function getSession(sessionId: string) {
    const { SESSIONS } = globalThis.CLOUDFLARE_ENV;
    return await SESSIONS.get(sessionId, "json");
}

export async function setSession(sessionId: string, data: any) {
    const { SESSIONS } = globalThis.CLOUDFLARE_ENV;
    await SESSIONS.put(sessionId, JSON.stringify(data), {
        expirationTtl: 86400, // 24 hours
    });
}
```

## Limits and adaptations

### 1. Runtime limits

-   CPU time: up to 50 ms (free), 10 s (paid)
-   Memory: 128 MB
-   Request size: 100 MB
-   Response size: 100 MB

### 2. Unsupported features

Because of the Workers environment limits, the following features need adaptation:

```typescript
// The Node.js fs module is not supported
// import fs from 'fs' ❌

// Use Web APIs instead
// fetch API ✅
// crypto.subtle ✅
// TextEncoder/TextDecoder ✅
```

### 3. Dependency adaptation

```typescript
// Replace incompatible dependencies
// import nodemailer from 'nodemailer' ❌

// Use a Workers-compatible email sender
export async function sendEmail(to: string, subject: string, html: string) {
    return fetch("https://api.mailgun.net/v3/your-domain/messages", {
        method: "POST",
        headers: {
            Authorization: `Basic ${btoa("api:" + MAILGUN_API_KEY)}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            from: "Your App <noreply@your-domain.com>",
            to,
            subject,
            html,
        }),
    });
}
```

## Monitoring and logging

### 1. Live logs

```bash
# View live logs
wrangler tail caomei-auth-prod

# Logs with a filter
wrangler tail caomei-auth-prod --format pretty
```

### 2. Analytics

```typescript
// Add custom metrics
export default defineEventHandler(async (event) => {
    // Record the request
    event.context.cloudflare.ctx.waitUntil(
        fetch("https://analytics.your-domain.com/api/track", {
            method: "POST",
            body: JSON.stringify({
                path: event.node.req.url,
                userAgent: getHeader(event, "user-agent"),
                timestamp: Date.now(),
            }),
        })
    );

    // ... handling logic
});
```

## CI/CD configuration

### GitHub Actions

```yaml
name: Deploy to Cloudflare Workers

on:
    push:
        branches: [master]

jobs:
    deploy:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v3

            - name: Setup Node.js
              uses: actions/setup-node@v3
              with:
                  node-version: "18"

            - name: Install dependencies
              run: npm install -g pnpm && pnpm install

            - name: Build
              run: pnpm build

            - name: Deploy to Cloudflare Workers
              uses: cloudflare/wrangler-action@v3
              with:
                  apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
                  environment: "production"
```

## Troubleshooting

### 1. Debugging local development

```bash
# Local development server
wrangler dev

# Specify the port
wrangler dev --port 3000

# Use the remote database
wrangler dev --remote
```

### 2. Common errors

**Incompatible dependencies**

```bash
# Check compatibility
wrangler compatibility-date --help

# Update the compatibility flags
# Add this in wrangler.toml
compatibility_flags = ["nodejs_compat"]
```

**Memory limit exceeded**

```typescript
// Optimize memory usage
export default defineEventHandler(async (event) => {
    // Avoid large objects
    // Stream large files
    // Release references promptly
});
```

### 3. Performance optimization

```typescript
// Cache responses
export default defineEventHandler(async (event) => {
    const cache = caches.default;
    const cacheKey = new Request(event.node.req.url);

    // Check the cache
    let response = await cache.match(cacheKey);
    if (response) {
        return response;
    }

    // Build the response
    response = new Response(JSON.stringify(data), {
        headers: {
            "Content-Type": "application/json",
            "Cache-Control": "max-age=300",
        },
    });

    // Store in the cache
    event.context.cloudflare.ctx.waitUntil(
        cache.put(cacheKey, response.clone())
    );

    return response;
});
```

## Cost optimization

### 1. Free tier

-   100,000 requests/day
-   1,000 KV operations/day
-   1 GB R2 storage

### 2. Cost control

```typescript
// Use caching to reduce database queries
// Optimize function execution time
// Set TTL values sensibly
```

## Migration guide

Migrating to Cloudflare Workers from another platform:

1. **Assess compatibility**: check whether dependencies support the Workers environment
2. **Migrate data**: move data to D1 or an external database
3. **Adapt features**: replace incompatible Node.js APIs
4. **Test and verify**: test thoroughly in the staging environment
5. **Switch gradually**: use traffic splitting to cut over step by step
