# Frontend Phase 107 — Provider-Neutral Deployment Readiness

**Status:** merged in PR #266 (merge commit `879dcbff5504e47e7a5224b9acfa2ad01e3de06f`). Subsequent Phase 108 merged the API production entrypoint.  
**Workspace:** DOC-072 — Cloud & Hosting OS.

## Delivered in this increment

- Adds a deployment-readiness control-plane section inside the Master Admin Console (MAC). The hosting shortcut routes into MAC; deployment controls are not exposed as a separate unauthenticated workspace.
- Adds provider profiles for Vercel, Namecheap cPanel, Bluehost cPanel and a generic Node.js/container host.
- Separates frontend static hosting from the NestJS API runtime. Vercel is treated as a frontend target with an external Node.js API until a serverless adapter is implemented and verified. Namecheap/Bluehost Node.js support is explicitly plan-dependent.
- Captures a target environment, application URL, API URL and public OIDC browser settings in an in-memory browser form.
- Validates HTTPS URLs and presence of public OIDC settings; reports repository-evidenced build commands and explicit blockers.
- Generates a provider-neutral JSON deployment manifest. The manifest contains secret variable names only and marks provider execution as disconnected/not executed.
- Adds responsive layout and application navigation tests.

## Verified repository facts and blockers

- Root package requires Node.js >=20.19.
- Frontend build command: `pnpm --filter @ulms/web build`; output directory: `apps/web/dist`.
- API build command: `pnpm --filter @ulms/api build`.
- Phase 108 adds `pnpm --filter @ulms/api start:prod` → `node dist/main.js`; exact-head CI, MongoDB replica-set integration, CodeQL, dependency audit and governance all passed before merge.
- Production MongoDB requires a server-side replica-set connection. `MONGODB_URI` must never be exposed through Vite's public `VITE_*` environment.
- External provider credentials and account access are not required to use this readiness planner. They are required for live provider deployment and cannot be fabricated or bypassed.

## Scope boundary

This phase does not create provider API integrations, persist deployment targets, store secrets, provision infrastructure, configure DNS, or deploy ULMS. It is a truthful planning/readiness surface and a first increment of DOC-072, not completion of the hosting module. Further work must add a server-side deployment target model, encrypted secret references, provider adapters, approvals/audit, health checks, rollback and end-to-end provider acceptance.

## Acceptance

- CI must pass docs integrity, lint, typecheck, tests, production build, MongoDB integration, CodeQL, dependency audit and repository governance before merge.
