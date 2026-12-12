# English translation guide

This page defines how the English documentation under `docs/en/` is written, kept in sync with the Chinese source, and validated. It is a maintenance page for translators and reviewers; it is not part of the end-user documentation tree.

## 1. Scope

-   Translated: `README.en-US.md`, the core guides under `docs/en/deployment/**` and `docs/en/usage/**`. The English tree grows one guide at a time; only pages listed in the English sidebar are translated.
-   Not translated in the first installment: `docs/design/**`, `docs/plan/**`, `docs/standards/**`, `docs/archive/**`, `docs/development/**`, `docs/api/**`, `docs/deployment/integrations/**` and `docs/login-config/**`. Those pages stay Chinese-only and are linked from English pages with a `(Chinese)` marker.
-   Never translated: commands, code blocks, environment variables, configuration keys, identifiers, file paths, API paths and URLs.

## 2. Source of truth and sync rule

1.  The Chinese page is the source of truth. Every English page starts with the path of its Chinese source:

    ```markdown
    <!-- zh-source: docs/deployment/docker.md -->
    ```

2.  When a Chinese source page changes, the English page is updated in the same pull request. If that is not possible, add a row to the [lag registry](#5-lag-registry) in the same pull request.
3.  A row is closed only by the pull request that brings the English page in line with the Chinese source.
4.  Structural changes (moved pages, renamed headings, new sections) are synced together with the text.

## 3. Style rules

-   Translate explanatory prose only. Keep tables, lists, code blocks, commands, environment variables, configuration keys and identifiers exactly as they are in the Chinese source.
-   Comments inside fenced code blocks are explanatory prose and are translated; the code itself is never changed. Brand names in sample values (for example the `NUXT_PUBLIC_APP_NAME` example) may be localized.
-   Use the glossary in section 4 for recurring terms; introduce a new term here first if it is not listed.
-   Use second person ("you") and present tense. Prefer short sentences over literal translations.
-   Headings are translated, so their anchors differ from the Chinese page. Cross-page links must use the English anchors.
-   Relative links inside `docs/en/**` must resolve to existing files. Links to Chinese-only pages are written as `/docs/...` and labelled `(Chinese)`.
-   This page quotes Chinese source terms in the glossary, so it is not part of any English-only text scan.
-   The language switcher label (`简体中文`) on `README.en-US.md` and in the site nav is the only CJK allowed outside code blocks in English pages.

## 4. Glossary

| Chinese | English | Notes |
| :--- | :--- | :--- |
| 统一登录 | unified login | Product description, not "single sign-on" |
| 单点登录 | single sign-on (SSO) | Use SSO after the first mention |
| 登录 | login | Noun and verb |
| 注册 | sign-up | Registration flow; "sign up" as a verb |
| 认证 | authentication | Not "certification" |
| 鉴权 / 授权 | authorization | "Authorization code" for the OAuth grant |
| 多因子认证 | multi-factor authentication (MFA) | Use MFA after the first mention |
| 双因素认证 | two-factor authentication (2FA) | |
| 备份码 | backup codes | |
| 验证码 | verification code | Not "captcha" |
| 邮箱 | email | |
| 手机号 | phone number | |
| 社交账号 | social account | |
| 应用 | application | OAuth client application registered in the admin console |
| 客户端 | client | OAuth client |
| 回调地址 | redirect URI | Use `redirect URI` for OAuth, `callback URL` for provider consoles |
| 授权码 | authorization code | |
| 令牌 | token | |
| 会话 | session | |
| 密钥 | secret / key | `client secret`, `signing key` depending on context |
| 角色 | role | |
| 权限 | permission | |
| 管理员 | administrator | "admin" only in code or UI labels |
| 用户 | user | |
| 部署 | deployment | |
| 环境变量 | environment variable | Never translate the variable name itself |
| 数据库 | database | |
| 迁移 | migration | |
| 容器 | container | |
| 镜像 | image | Docker image |
| 卷 | volume | Docker volume |
| 反向代理 | reverse proxy | |
| 证书 | certificate | |
| 日志 | log / logs | |
| 限流 | rate limiting | |

## 5. Lag registry

Rows are added when a Chinese source changes and the English page cannot be updated in the same pull request. Remove a row only when the English page is in sync again.

| English page | Chinese source | Chinese change (date / commit) | Status |
| :--- | :--- | :--- | :--- |
| `README.en-US.md` | `README.md` | 2026-12-08 phase 32 M2.1 | in sync |
| `docs/en/deployment/docker.md` | `docs/deployment/docker.md` | 2026-12-08 phase 32 M3.2 | in sync |
| `docs/en/deployment/database.md` | `docs/deployment/database.md` | 2026-12-08 phase 32 M3.3 | in sync |
| `docs/en/deployment/vercel.md` | `docs/deployment/vercel.md` | 2026-12-08 phase 32 M3.4 | in sync |
| `docs/en/deployment/cloudflare.md` | `docs/deployment/cloudflare.md` | 2026-12-08 phase 32 M3.5 | in sync |
| `docs/en/usage/getting-started.md` | `docs/usage/getting-started.md` | 2026-12-08 phase 32 M4.1 | in sync (5 dead `/docs/guides/*` links redirected; Chinese source pending) |
| `docs/en/usage/index.md` | `docs/usage/index.md` | 2026-12-08 phase 32 M4.1 | in sync |
| `docs/en/usage/app-integration.md` | `docs/usage/app-integration.md` | 2026-12-08 phase 32 M4.2 | in sync |
| `docs/en/usage/user-management.md` | `docs/usage/user-management.md` | 2026-12-08 phase 32 M4.3 | in sync |
| `docs/en/usage/demo.md` | `docs/usage/demo.md` | 2026-12-08 phase 32 M4.3 | in sync (source had no H1; English adds `# Demo mode`) |
| `docs/en/usage/comparison.md` | `docs/usage/comparison.md` | 2026-12-08 phase 32 M4.3 | in sync |
| `docs/en/usage/faq.md` | `docs/usage/faq.md` | 2026-12-08 phase 32 M4.4 | in sync |
| `docs/en/usage/troubleshooting.md` | `docs/usage/troubleshooting.md` | 2026-12-08 phase 32 M4.5 | in sync |
| `docs/en/index.md` | `docs/index.md` (hub page, not a line-by-line translation) | 2026-12-07 phase 32 kickoff | in sync |

## 6. Gates

| Check | Command | What it proves |
| :--- | :--- | :--- |
| Markdown lint | `pnpm lint:md:check` | English pages follow the repository markdown rules |
| Link and anchor check | `pnpm docs:anchors` | Relative links, anchors, and the English nav / sidebar entries resolve to existing pages |
| Site build | `pnpm docs:build` | Both locales build; English pages render with `<html lang="en">` |
| Planning / AI governance | `pnpm planning:check` / `pnpm ai:check` | Phase records and agent assets stay consistent |

## 7. Page map

The site language switcher must land on the translated counterpart of the current page. Because the Chinese tree (`/docs/**`) and the English tree (`/en/**`) do not share the same directory shape, the switcher uses this table instead of swapping the path prefix. A page that is not listed here falls back to the target language home (`/en/` or `/`); the switcher never guesses a `/en/docs/...` path.

Add a row only when the English page exists; remove it when the English page is deleted. The table is parsed at build time and validated by `pnpm docs:anchors` (target existence, route shape, and coverage of every English page); the parser lives in `.vitepress/i18n-page-map.mjs`.

<!-- i18n-page-map:start -->
| Chinese page (zh-CN) | English page (en) |
| :--- | :--- |
| `/` | `/en/` |
| `/docs/deployment/` | `/en/deployment/` |
| `/docs/deployment/nodejs` | `/en/deployment/nodejs` |
| `/docs/deployment/docker` | `/en/deployment/docker` |
| `/docs/deployment/vercel` | `/en/deployment/vercel` |
| `/docs/deployment/cloudflare` | `/en/deployment/cloudflare` |
| `/docs/deployment/database` | `/en/deployment/database` |
| `/docs/deployment/local-https` | `/en/deployment/local-https` |
| `/docs/usage/` | `/en/usage/` |
| `/docs/usage/comparison` | `/en/usage/comparison` |
| `/docs/usage/getting-started` | `/en/usage/getting-started` |
| `/docs/usage/user-management` | `/en/usage/user-management` |
| `/docs/usage/app-integration` | `/en/usage/app-integration` |
| `/docs/usage/demo` | `/en/usage/demo` |
| `/docs/usage/faq` | `/en/usage/faq` |
| `/docs/usage/troubleshooting` | `/en/usage/troubleshooting` |
<!-- i18n-page-map:end -->

The next translation step is listed in the project plan (`docs/plan/todo.md`, phase 32).
