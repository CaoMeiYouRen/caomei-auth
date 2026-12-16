# Caomei Auth Documentation

<!-- zh-source: docs/index.md (hub page; no line-by-line counterpart) -->

Caomei Auth is a unified login platform built on Nuxt 4, supporting OAuth 2.0 / OIDC, multi-factor authentication and social login. This page lists entry points by task; maintainer documentation (planning, standards, design and governance) stays in Chinese and is available from the Chinese site.

## Where to start

-   **Deploy Caomei Auth**: [Deployment guide](./deployment/) — Node.js, Docker, Vercel and Cloudflare Workers (work in progress), including database, environment variables, reverse proxy and HTTPS.
-   **Connect your application**: [Application onboarding](./usage/getting-started.md) — create an application, run the authorization code flow and exchange tokens; see [Application integration](./usage/app-integration.md) for the complete example.
-   **Configure login methods**: [Login configuration](/docs/login-config/) (Chinese) — email, SMS, anonymous login and social login.
-   **Compare options**: [Comparison](./usage/comparison.md) — how Caomei Auth differs from Auth0 / Firebase, Keycloak and self-hosted solutions.

## API and development

-   [API reference](/docs/api/) (Chinese): authentication, user, OAuth and administrator endpoints.
-   [Development guide](/docs/development/) (Chinese): local development, project structure and extension points.

## Troubleshooting

-   Check the [Frequently asked questions](./usage/faq.md) and [Troubleshooting](./usage/troubleshooting.md) first.
-   Still unresolved? [Open an issue](https://github.com/CaoMeiYouRen/caomei-auth/issues), or see the community channel in [#114](https://github.com/CaoMeiYouRen/caomei-auth/issues/114).

## Documentation policy

-   Code blocks, commands, environment variables and configuration keys are never translated.
-   Every English page records its Chinese source page so that later source changes can be synced.
-   Terminology follows a shared glossary; commands and identifiers are copied verbatim from the Chinese source.
