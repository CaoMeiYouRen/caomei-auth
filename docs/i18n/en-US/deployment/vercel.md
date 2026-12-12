# Vercel deployment

<!-- zh-source: docs/deployment/vercel.md -->

Vercel is a serverless deployment platform with automatic scaling and a global CDN, suited to quick deployments and testing.

## Prerequisites

-   GitHub/GitLab/Bitbucket account
-   Vercel account
-   An external database (Supabase, PlanetScale or Neon recommended)

## Quick deployment

### 1. Prepare the code repository

Push the project to GitHub:

```bash
git remote add origin https://github.com/yourusername/caomei-auth.git
git push -u origin master
```

### 2. Connect Vercel

1. Open the [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Select your GitHub repository
4. Vercel detects the Nuxt.js project automatically

### 3. Configure environment variables

Add the following environment variables in the Vercel project settings:

```env
# Base configuration
NUXT_PUBLIC_AUTH_BASE_URL=https://your-app.vercel.app
NUXT_PUBLIC_CONTACT_EMAIL=contact@your-domain.com
NUXT_PUBLIC_APP_NAME="Caomei Auth"
AUTH_SECRET=your-super-secret-key-at-least-32-characters

# Database configuration (external database)
DATABASE_TYPE=postgres
DATABASE_URL=postgresql://user:password@your-db-host:5432/caomei_auth
DATABASE_SSL=true

# Administrator configuration
ADMIN_USER_IDS=1,2,3

# Email service configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_SECURE=false
EMAIL_FROM="Your Name <your-email@gmail.com>"
EMAIL_EXPIRES_IN=300
```

## Command-line deployment

### 1. Install the Vercel CLI

```bash
npm install -g vercel
```

### 2. Log in to Vercel

```bash
vercel login
```

### 3. Initialize the project

```bash
vercel
```

Follow the prompts to finish initialization.

### 4. Configure vercel.json (optional)

Create a `vercel.json` file to configure settings such as function timeouts:

```json
{
    "functions": {
        "server/api/**.ts": {
            "maxDuration": 30
        }
    }
}
```

### 5. Configure environment variables

```bash
# Add environment variables from the command line
vercel env add AUTH_SECRET production
vercel env add DATABASE_URL production
vercel env add EMAIL_HOST production
vercel env add EMAIL_USER production
vercel env add EMAIL_PASS production
```

### 6. Deploy

```bash
# Deploy to production
vercel --prod
```

## Database configuration

Because Vercel is a serverless environment, you need an external database service.

For the detailed database configuration guide, see: **👉 [Database configuration guide](./database)**

### Recommended database services

#### 1. Supabase (PostgreSQL)

```env
DATABASE_TYPE=postgres
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
DATABASE_SSL=true
```

#### 2. PlanetScale (MySQL)

```env
DATABASE_TYPE=mysql
DATABASE_URL=mysql://username:password@host:3306/database_name
DATABASE_SSL=true
```

#### 3. Neon (PostgreSQL)

```env
DATABASE_TYPE=postgres
DATABASE_URL=postgresql://user:password@ep-[xxx].us-east-1.aws.neon.tech/neondb
DATABASE_SSL=true
```

## Custom domain

### 1. Add the domain in Vercel

1. Go to the project settings
2. Click "Domains"
3. Add your custom domain

### 2. Configure DNS

Configure your domain according to the DNS records Vercel provides:

```
Type: CNAME
Name: www (or @)
Value: cname.vercel-dns.com
```

### 3. Update environment variables

Update `NUXT_PUBLIC_AUTH_BASE_URL` to your custom domain:

```env
NUXT_PUBLIC_AUTH_BASE_URL=https://your-custom-domain.com
```

## Edge function configuration

### Function timeout settings

Configure function timeouts in `vercel.json`:

```json
{
    "functions": {
        "server/api/**.ts": {
            "maxDuration": 30
        },
        "server/api/auth/**.ts": {
            "maxDuration": 20
        }
    }
}
```

### Edge runtime

Some API routes can use the edge runtime:

```typescript
// server/api/health.ts
export default defineEventHandler(async (event) => {
    return { status: "ok", timestamp: new Date().toISOString() };
});

export const config = {
    runtime: "edge",
};
```

## Environment management

### Multiple environment configurations

Vercel supports multiple environments:

```bash
# Preview environment
vercel

# Production environment
vercel --prod

# List deployments
vercel ls
```

### Environment variable management

```bash
# Add an environment variable to all environments
vercel env add VARIABLE_NAME

# Add it to a specific environment
vercel env add VARIABLE_NAME production
vercel env add VARIABLE_NAME preview
vercel env add VARIABLE_NAME development

# List environment variables
vercel env ls

# Remove an environment variable
vercel env rm VARIABLE_NAME
```

## Performance optimization

### Build optimization

Configure `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
    nitro: {
        // Use the standard preset
        preset: "vercel",
    },

    // Prerender optimization
    nitro: {
        prerender: {
            routes: ["/login", "/register", "/privacy", "/terms"],
        },
    },
});
```

## Function logs

View function logs:

```bash
# View live logs
vercel logs your-project-name

# View logs for a specific function
vercel logs your-project-name --follow
```

## CI/CD integration

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
    push:
        branches: [master]
    pull_request:
        branches: [master]

jobs:
    deploy:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4

            - name: Setup Node.js
              uses: actions/setup-node@v4
              with:
                  node-version: "18"

            - name: Install dependencies
              run: npm install -g pnpm && pnpm install

            - name: Build project
              run: pnpm build

            - name: Deploy to Vercel
              uses: amondnet/vercel-action@v25
              with:
                  vercel-token: ${{ secrets.VERCEL_TOKEN }}
                  vercel-org-id: ${{ secrets.ORG_ID }}
                  vercel-project-id: ${{ secrets.PROJECT_ID }}
                  vercel-args: "--prod"
```

## Limits and caveats

### 1. Function limits

-   Execution time: 10 seconds on the Hobby plan, 60 seconds on the Pro plan
-   Memory: 1008MB maximum
-   Payload: request body up to 4.5MB

### 2. File uploads

Because the platform is serverless, file uploads need an external storage service. The project already supports S3-compatible storage and Vercel Blob; see the project's file upload configuration.

### 3. Database connections

Use a connection pool to avoid too many connections:

```typescript
// server/utils/db.ts
import { DataSource } from "typeorm";

let dataSource: DataSource | null = null;

export async function getDataSource() {
    if (!dataSource) {
        dataSource = new DataSource({
            // ... database configuration
            extra: {
                max: 1, // maximum connections
                min: 0, // minimum connections
                idleTimeoutMillis: 120000,
            },
        });
        await dataSource.initialize();
    }
    return dataSource;
}
```

## Troubleshooting

### Common issues

1. **Build failure**

    ```bash
    # Test the build locally
    pnpm build

    # Check the Node.js version
    node --version
    ```

2. **Function timeout**

    - Increase the function timeout
    - Optimize database queries
    - Use caching to reduce computation

3. **Environment variables not taking effect**

    ```bash
    # Check environment variables
    vercel env ls

    # Redeploy
    vercel --prod
    ```

4. **Database connection failure**
    - Check the database service status
    - Verify the connection string format
    - Confirm the SSL configuration

### Debugging tips

```typescript
// Add debug logs
console.log("Environment:", process.env.NODE_ENV);
console.log(
    "Database URL:",
    process.env.DATABASE_URL?.substring(0, 20) + "..."
);

// Use Vercel logs
export default defineEventHandler(async (event) => {
    console.log("API called:", event.node.req.url);
    // ... handler logic
});
```
