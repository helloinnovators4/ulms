# ULMS PWA Shell and Offline Cache Boundary

**Status:** Initial installable application-shell foundation; browser/device acceptance pending  
**Scope:** Web app manifest, generated service worker, static-shell precache, and user-controlled update prompt  
**Important:** This is not offline academic workflow support and does not enable offline writes.

## Delivered configuration

- Vite generates a web app manifest and a Workbox service worker through `vite-plugin-pwa`.
- The manifest declares ULMS name, short name, description, standalone display, root scope/start URL, theme/background colors, education/productivity categories, and a scalable SVG application icon.
- The service worker precaches only build output matching JavaScript, CSS, HTML, SVG, PNG, ICO, and WOFF2 static assets.
- The service worker uses the application shell as navigation fallback but explicitly denies `/api` and `/auth` navigation paths.
- Runtime caching is explicitly empty. API responses, bearer tokens, user records, grades, student data, tenant state, and other authenticated responses are not placed in a Workbox runtime cache by this configuration.
- Service-worker updates use prompt behavior. ULMS presents an accessible status prompt and waits for the user to choose a safe reload rather than forcibly replacing an active workspace.
- Outdated precache versions are cleaned up.

## Security and data boundaries

1. The offline-capable content is the static application shell and its versioned assets only.
2. No authenticated API response or mutation request is queued or cached.
3. The application must not imply that grades, student records, financial data, tenant data, or other private records are available offline.
4. Do not add API runtime caching or background sync until tenant/account partitioning, encryption-at-rest constraints, logout/account-switch cleanup, authorization expiry, replay/idempotency, conflict handling, and recovery are implemented and tested.
5. The service worker does not make an unauthenticated route an authorized route. API authorization remains server-side.

## Acceptance still required

- HTTPS deployment and real-browser installability checks on supported desktop and mobile browsers.
- Confirm generated manifest and icon behavior on Chromium, Firefox, Safari/iOS, and Android install surfaces.
- Exercise first install, offline shell load, update prompt, dismissed update, accepted update, rollback/recovery, and stale asset cleanup.
- Verify by browser/network tests that API/authenticated response bodies and credentials never enter Cache Storage.
- Validate CSP, cache versioning, deployment base path, and service-worker scope in each supported environment.

**Acceptance status:** Static-shell PWA foundation implemented in source; production browser acceptance and true offline workflows remain OPEN.


## Automated build-artifact verification

The web production build now runs `pnpm verify:pwa` after Vite generates the distribution. The verifier requires the manifest, service worker, static application icon, expected standalone manifest fields, and API/auth navigation-fallback exclusions. It also rejects generated runtime caching strategies (NetworkFirst, CacheFirst, StaleWhileRevalidate, NetworkOnly, and BackgroundSyncPlugin). This is a build-artifact regression check; it does not replace browser-level Cache Storage inspection, installability tests, or offline workflow acceptance.
