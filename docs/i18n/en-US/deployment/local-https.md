# Local HTTPS debugging (OAuth web clients)

> **Scope: local development only.** The configuration on this page is for debugging the OAuth authorization-code flow on a development machine and must not be used in production.

<!-- zh-source: docs/deployment/local-https.md -->

## Why it is needed

better-auth 1.7.20 rejects `http` loopback redirect URIs (`http://127.0.0.1:*` / `http://localhost:*`) for `web` clients and returns `invalid_request`; `https` redirect URIs in production are unaffected. Two options work for local debugging:

1. **Native client + PKCE**: upstream allows http loopback for native clients, and it needs the least configuration (see the [OAuth API reference](/docs/api/oauth), Chinese only).
2. **Local https domain**: map the development machine to an https domain with a trusted certificate and keep using a `web` client (this page).

The project leaves `allowInsecureRedirectUri` disabled by default (see the [security standard §5.2](/docs/standards/security), Chinese only), so a local https domain is the option that does not lower the security bar.

## Option 1: Caddy reverse proxy (recommended)

Caddy issues and trusts a local certificate automatically (`caddy trust`); no manual certificate generation is needed.

```caddyfile
# Caddyfile — local development only
auth.localhost {
    reverse_proxy 127.0.0.1:3000
}
```

```bash
caddy trust          # Install the Caddy local root certificate into the system trust store (once)
caddy run            # Run in the foreground; reads the Caddyfile in the same directory
```

Then set the application Redirect URI in the admin console to `https://auth.localhost/callback` (use your own debugging path) and open the application at `https://auth.localhost`.

## Option 2: Self-signed certificate + reverse proxy

For environments where Caddy is not available (for example an intranet machine).

```bash
# 1. Generate a self-signed certificate (with SAN, so the browser does not complain)
openssl req -x509 -newkey rsa:2048 -sha256 -days 365 -nodes \
  -keyout local-key.pem -out local-cert.pem \
  -subj "/CN=auth.local" \
  -addext "subjectAltName=DNS:auth.local"

# 2. Trust the certificate (the command differs per OS; macOS example)
sudo security add-trusted-cert -d -r trustRoot \
  -k /Library/Keychains/System.keychain local-cert.pem
```

Point `auth.local` to the local machine (`/etc/hosts`), then reverse proxy to `127.0.0.1:3000` with Nginx or Caddy using that certificate. With this option, set `NUXT_PUBLIC_AUTH_BASE_URL` and the Redirect URI in the table below to `https://auth.local` (keep the host name consistent with option 1; pick one option, do not mix them).

## Settings to update together

| Location | Setting | Notes |
| :--- | :--- | :--- |
| Environment variables | `NUXT_PUBLIC_AUTH_BASE_URL` | Set it to `https://auth.localhost`, otherwise the OAuth discovery document and callbacks still use http (the application reads only this variable; `NUXT_PUBLIC_SITE_URL` is used by visual tests only and is not read at runtime) |
| Admin console | Application Redirect URI | Must match the address above, otherwise the `redirect_uri` check fails |
| Browser | Trust the local certificate | Without trust, fetches and callbacks on the authorization page are blocked |

## Relation to `allowInsecureRedirectUri`

`allowInsecureRedirectUri` lets `web` clients use `http` loopback addresses locally, but it is a **deployment-level switch**: once it reaches production, every client may use an insecure redirect URI. The project therefore disables it by default; enabling it in a development environment is a decision for the maintainer (see the OAuth entries in the [security standard §5.2](/docs/standards/security) (Chinese)).

## Troubleshooting

-   **`invalid_request` with an http loopback callback**: the `web` client plus http loopback is still in use; switch to an https domain or a native client as described above.
-   **Certificate not trusted**: confirm that `caddy trust` or the system trust store contains the certificate; an incognito window avoids a cached old certificate.
-   **Callback returns 404**: check that `NUXT_PUBLIC_AUTH_BASE_URL` and the Redirect URI use the same https domain (`auth.localhost` and `auth.local` must not be mixed).
