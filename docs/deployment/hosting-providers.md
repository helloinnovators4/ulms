# ULMS frontend hosting and deployment

This repository publishes one provider-neutral frontend build. Provider-specific adapters must not fork the application.

## Canonical build

Requirements from the root package manifest: Node.js 20.19+ and pnpm 9.15.0.

```sh
corepack enable
corepack prepare pnpm@9.15.0 --activate
pnpm install --frozen-lockfile
pnpm --filter @ulms/web build
```

The deployable site is `apps/web/dist`. The build command also runs the PWA output verifier. Development uses `pnpm --filter @ulms/web dev`; the Vite development server listens on port 5173.

## Provider adapters

| Provider / runtime | Configuration | Deployment model |
| --- | --- | --- |
| Vercel | Root `vercel.json` | Root directory; pnpm install; web workspace build; output `apps/web/dist` |
| Netlify | Root `netlify.toml` | Base directory `.`; publish `apps/web/dist` |
| Namecheap / Bluehost | `apps/web/public/.htaccess` | Upload the contents of `apps/web/dist` to the domain document root; enable Apache `mod_rewrite` and `mod_headers` |
| Cloudflare Pages | `apps/web/public/_redirects` | Root directory; build command `pnpm --filter @ulms/web build`; output `apps/web/dist` |
| Docker-compatible hosts | Root `Dockerfile` and `docker/nginx-spa.conf` | `docker build -t ulms-web .`; run with `docker run --rm -p 8080:8080 ulms-web` |
| Railway / Render / other Docker hosts | Root `railway.json`, `Dockerfile` and `docker/nginx-spa.conf` | Deploy the Dockerfile; health check is `/healthz`; the frontend listens on port `8080` |
| Other static hosts | Canonical build output | Publish `apps/web/dist`; configure SPA fallback to `/index.html` and avoid long caching for `index.html` |

Shared-hosting capabilities vary by plan. Confirm TLS, Apache modules, deployment access and resource limits before switching production traffic.

## Runtime and security boundaries

- Any `VITE_*` value is public browser configuration, never a secret.
- Never embed database credentials, signing keys, OAuth client secrets or private API keys in the frontend.
- Deploy the API independently, preferably on a dedicated API origin. If same-origin `/api/*` routing is required, configure a reverse proxy before the SPA fallback.
- Configure API CORS, cookies, trusted origins, TLS, tenant-aware authorization and rate limits on the API service.
- Preserve the service worker's API/data caching boundary. Do not cache authenticated API responses as static assets.

## Release checks

1. Frozen-lockfile install, frontend typecheck and production build.
2. Confirm manifest, service worker and install icons exist in `apps/web/dist`.
3. Verify root page, a deep-linked React route and missing asset behavior.
4. Verify API requests reach the API origin, not the SPA fallback.
5. Verify HTTPS, security/cache headers, installability and offline behavior.
6. Test authentication, tenant isolation and role-gated navigation with non-production data.

Use isolated provider preview deployments for pull requests. Never connect preview builds to production databases or production secrets.
