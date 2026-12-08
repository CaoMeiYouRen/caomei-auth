# Deployment guide

Caomei Auth supports several deployment targets. Pick the one that matches your environment.

<!-- zh-source: docs/deployment/index.md -->

## Supported deployment targets

### [Node.js deployment](./nodejs)

Full control and customization on a VPS or cloud server.

### [Docker deployment](/docs/deployment/docker) (Chinese)

Containerized deployment for simpler management and scaling. The English guide is in progress.

### [Vercel deployment](/docs/deployment/vercel) (Chinese)

Serverless deployment with automatic scaling and a global CDN. The English guide is in progress.

### [Cloudflare Workers deployment](/docs/deployment/cloudflare) (Chinese)

Edge computing with low latency and a global footprint. The English guide is in progress.

### [Local HTTPS debugging](./local-https)

**Local development only**: map your development machine to an `https` domain with a trusted certificate to debug the OAuth web client authorization-code flow.

## Configuration

### [Database configuration](/docs/deployment/database) (Chinese)

Installation, configuration and tuning for PostgreSQL, MySQL and SQLite. The English guide is in progress.

## Third-party integrations

Caomei Auth integrates with third-party services for analytics, monitoring and more. These guides are currently available in Chinese only:

-   **[Integrations overview](/docs/deployment/integrations/)** (Chinese) - Supported integrations and their configuration

-   **[Microsoft Clarity](/docs/deployment/integrations/clarity)** (Chinese) - Behavior analytics and session replay
-   **[Sentry](/docs/deployment/integrations/sentry)** (Chinese) - Error monitoring and performance tracing
-   **[Baidu Analytics](/docs/deployment/integrations/baidu-analytics)** (Chinese) - Traffic analytics and user behavior statistics
-   **[Google Analytics](/docs/deployment/integrations/google-analytics)** (Chinese) - Google Analytics 4 traffic and behavior tracking

## Requirements

-   Node.js >= 18
-   Supported databases: PostgreSQL, MySQL, SQLite
-   Package manager: PNPM (recommended)

## Quick start

1. **Choose a deployment target** that fits your needs.
2. **Configure the database** as described in the [database configuration guide](/docs/deployment/database) (Chinese).
3. **Set the environment variables** required by that target.
4. **Start the application** following the guide for your target.

## FAQ

### Q: Which deployment target should I choose?

-   **Personal projects and small teams**: Docker, for simple operation.
-   **Serverless**: Vercel, with automatic scaling.
-   **Edge computing**: Cloudflare Workers, globally distributed.
-   **Traditional servers**: Node.js, with full control.

### Q: Which database should I choose?

-   **Development and testing**: SQLite, zero configuration.
-   **Production**: PostgreSQL (recommended) or MySQL.
-   See the [database configuration guide](/docs/deployment/database) (Chinese) for the full comparison.

### Q: Which environment variables are required?

Each deployment target needs a slightly different set:

-   [Node.js environment variables](./nodejs#2-configure-environment-variables)
-   [Docker environment variables](/docs/deployment/docker) (Chinese)
-   [Vercel environment variables](/docs/deployment/vercel) (Chinese)
-   [Cloudflare Workers environment variables](/docs/deployment/cloudflare) (Chinese)
