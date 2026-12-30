# MAC hosting provider orchestration control plane

**Status: architecture and acceptance specification; provider execution is not yet implemented.**

## Purpose

The Master Admin Console (MAC) is the privileged control plane for the ULMS deployment lifecycle. It must let an authorized platform operator register hosting targets, inspect provider capabilities, configure deployment profiles, validate readiness, request and execute deployments, verify releases, manage domains/DNS where supported, synchronize environment configuration, and roll back eligible releases. The Master Admin Dashboard (MAD) consumes read-only deployment and provider telemetry.

This specification is provider-neutral. ULMS must not make Vercel, Namecheap, Bluehost, or any single vendor a required runtime dependency.

## Provider capability model

A provider adapter must declare its capabilities per account, plan, project, and target. Do not infer that a capability exists merely because a provider name is selected.

| Provider | Native / supported integration path | Capability boundary |
| --- | --- | --- |
| Vercel | Vercel REST API and Git-based deployments | Native deployment, preview, project settings, domains, environment variables, deployment inspection and promotion/rollback are available through authenticated APIs. Use Preview for non-production validation. A first deployment to a new Vercel project may target Production; the adapter must detect this and require explicit safe project bootstrap before any first deploy. |
| Namecheap | Namecheap API for domain and DNS operations; SFTP/FTP or a host-provided cPanel API for static artifact publishing | Namecheap's documented API covers domains, DNS and related registrar operations; it is not itself a general website deployment API. Hosting deployment depends on the purchased hosting plan and an available upload/control-panel interface. Do not label deployment as API-managed until the actual hosting account's upload mechanism is verified. |
| Bluehost | Plan-dependent cPanel UAPI/WHM API where enabled, or SSH/SFTP/FTP publishing | Do not assume a universal Bluehost hosting-deployment API. Bluehost plans differ; some provide cPanel, while Bluehost Cloud does not. Use a least-privilege cPanel token or SSH/SFTP key only when the target plan supports it. Shared hosting may only support static artifact publishing; API hosting requires a compatible runtime/plan. |
| Generic cPanel host | cPanel UAPI; WHM API only for separately authorized server-admin scope | Account-level actions use UAPI. WHM/root actions are separate high-risk capabilities and must never be granted by ordinary hosting access. |
| Generic SSH/SFTP host | Restricted SSH/SFTP account and pinned host key | Publish only to an explicitly configured document root. No shell/root access unless a distinct approved capability is required. |
| Docker/container host | Provider API or Git-based build integration | Deploy the repository Dockerfile, configure port 8080 and health check `/healthz`, and capture immutable deployment identity and logs. |

### Authoritative provider references

- Vercel deployments and preview behavior: https://vercel.com/docs/deployments
- Vercel REST API: https://vercel.com/docs/rest-api
- Vercel environment configuration: https://vercel.com/docs/environment-variables
- Namecheap API introduction: https://www.namecheap.com/support/api/intro/
- Namecheap API methods: https://www.namecheap.com/support/api/methods/
- cPanel UAPI / WHM API developer portal: https://api.docs.cpanel.net/
- Bluehost cPanel access and plan differences: https://www.bluehost.com/help/article/cpanel-access
- Bluehost SSH access: https://www.bluehost.com/help/article/ssh-access

## MAC workspaces and responsibilities

1. **Provider connections** — register an account connection, verify ownership and scopes, record provider/account identity, test connectivity, rotate/revoke credentials, and show last successful verification. Credentials are write-only and stored in a server-side secret manager.
2. **Hosting targets** — map provider account → project/site/server → application → environment. Record hosting plan/runtime, region, domain, API reachability, deployment method and capability evidence.
3. **Deployment profiles** — versioned build/runtime configuration for frontend, API, workers and static assets. Include repository, branch/commit, root directory, install/build commands, output directory or container image, runtime, port, health checks and SPA/API routing.
4. **Environment configuration** — centrally govern public configuration and secret references separately. Secret values remain in a vault/provider secret store and never enter browser state, logs, manifests, Git, or API responses. Scope values to development, preview/staging and production.
5. **Release orchestration** — create preview deployments, stream status/log references, verify the deployed URL, compare the deployed commit with the requested commit, and preserve release evidence.
6. **Domains and DNS** — inspect and plan records, validate ownership, TLS and propagation, and require a separate approval for production traffic changes. DNS/registrar management is not the same capability as deploying application files.
7. **Rollback and recovery** — rollback only to a known verified release, record the resulting provider operation ID, re-run health checks, and emit an audit event.
8. **Audit and approvals** — immutable actor, grant, MFA step-up, target, requested operation, approval, provider operation ID, result, timestamp and redacted diff. High-impact production actions require independent approval (maker-checker).

## Provider-neutral adapter contract

Implement each adapter behind a shared server-side interface. Suggested contract:

- `discoverCapabilities(connection, target)`
- `verifyConnection(connection)`
- `validateTarget(target, profile)`
- `planDeployment(target, profile, sourceRevision)`
- `deployPreview(plan)`
- `getDeployment(deploymentId)`
- `getDeploymentLogs(deploymentId)`
- `verifyDeployment(deploymentId, checks)`
- `promoteDeployment(deploymentId, approval)`
- `rollbackDeployment(target, verifiedDeploymentId, approval)`
- `manageEnvironmentReferences(target, environment, changeSet, approval)`
- `planDomainChange(target, domainChange)`
- `applyDomainChange(plan, approval)`

Every method returns a normalized result with provider, account reference, target, operation ID, lifecycle state, timestamps, redacted diagnostics and source evidence. Unsupported capabilities return an explicit `UNSUPPORTED` result with a reason; they must never silently fall back to browser automation or a weaker credential.

## Proposed authenticated API surface

All routes are platform-admin-only and enforce server-side grants, tenant/platform scope, recent MFA for sensitive operations, idempotency keys, rate limits and audit. Browser clients never receive provider tokens.

- `GET /platform/mac/hosting/providers`
- `POST /platform/mac/hosting/connections`
- `POST /platform/mac/hosting/connections/:id/verify`
- `DELETE /platform/mac/hosting/connections/:id`
- `GET|POST /platform/mac/hosting/targets`
- `GET|POST /platform/mac/hosting/profiles`
- `POST /platform/mac/hosting/deployments/plan`
- `POST /platform/mac/hosting/deployments/preview`
- `GET /platform/mac/hosting/deployments/:id`
- `POST /platform/mac/hosting/deployments/:id/verify`
- `POST /platform/mac/hosting/deployments/:id/promote`
- `POST /platform/mac/hosting/deployments/:id/rollback`
- `POST /platform/mac/hosting/environment-changes/plan`
- `POST /platform/mac/hosting/environment-changes/:id/approve`
- `POST /platform/mac/hosting/environment-changes/:id/apply`
- `GET|POST /platform/mac/hosting/domains`
- `POST /platform/mac/hosting/domains/plan`
- `POST /platform/mac/hosting/domains/:id/apply`

These are target contracts, not claims that the routes currently exist.

## Deployment safety policy

- Preview is the default target. Never use production databases, production secrets, production domains or production payment credentials in previews.
- New provider projects require an explicit bootstrap plan that identifies whether the provider treats the first deployment as production. Refuse unsafe first-deployment behavior.
- Production promotion, DNS cutover, secret rotation, destructive provider actions and rollback require independent approval and recent MFA.
- Validate repository identity, commit SHA, branch, build provenance, artifact digest, target ownership and policy before deployment.
- Keep provider credentials in a server-side vault; use narrowly scoped, expiring credentials and redact all provider responses.
- Treat provider webhooks as untrusted until signature, timestamp and replay checks pass.
- Never expose provider control-plane credentials to tenant administrators or ordinary institutional users.
- Do not claim a provider is connected or a deployment is live until a real authenticated operation and external verification have succeeded.

## MAD operational visibility

MAD receives read-only projections for provider connection health, target readiness, deployment lifecycle, current release/commit, failed builds, health-check outcomes, domain/TLS status, configuration-sync outcomes, recent rollbacks and provider quota/usage where available. Clearly label unknown or unsupported metrics. MAC remains the only control surface for mutations.

## Acceptance gates

1. Vercel sandbox/test project: connect, discover capabilities, create a protected Preview, verify root and deep link, inspect deployment metadata, and prove no production secrets/data were used.
2. Namecheap test account: verify API access and IP allowlist; manage a test DNS record with approval; publish a static build only through the actual hosting plan's verified SFTP/FTP/cPanel mechanism; verify HTTPS and SPA fallback.
3. Bluehost test target: identify plan type and whether cPanel, UAPI, SSH/SFTP and required Apache modules are available; publish a static test build through the verified mechanism; never assume Bluehost Cloud has cPanel.
4. Cross-provider contract tests: normalized statuses, retries/idempotency, rate limits, timeout handling, webhook verification, credential redaction and unsupported-capability behavior.
5. Security tests: unauthorized user denied, stale session denied, missing MFA denied, same-person approval denied, tenant administrator cannot access platform provider credentials, and production change without independent approval denied.
6. MAD reflects deployment/provider health from server-side projections and remains read-only.
7. Browser acceptance uses a real deployed preview URL and checks root page, deep route, assets, PWA manifest/service worker, API boundary, TLS and console/network errors.

## Current implementation evidence

The repository contains a privileged, MFA-protected MongoDB provider capability registry with audited draft registration and inventory listing. The MAC Hosting workspace now consumes that authenticated registry, displays registered profiles, and submits draft-only provider capability manifests using opaque vault references. It passes the verified platform session token through the fail-closed MAC route. This is a working metadata-governance increment, not a provider account connection or deployment executor.

The repository also contains provider-specific frontend build/deployment configuration and a planning-oriented Hosting workspace. The existing Hosting workspace explicitly marks provider authorization and deployment execution as not connected/not executed. MAC environment configuration UI also states that the backend environment-configuration and Vercel synchronization API is pending. Therefore this document defines the next implementation and acceptance scope; it does not mark MAC hosting orchestration as operational.
