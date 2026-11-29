# Implementation Phase 14 — Platform Administrator Authorization, Step-Up, and Approval Gates

**Status:** Implemented and verified. GitHub Actions [run 46222260830](https://github.com/helloinnovators4/ulms/actions/runs/46222260830) passed install, docs:check, lint, typecheck, tests, and build on implementation commit `f31cebfa0c723d441f072481d16a5857045e9ffd`. No platform administrator grants are seeded and no MAC/MAD routes are enabled.
**Requirement alignment:** Partial DOC-094 and DOC-095; supports CL-008 and CL-010.
**Prerequisites:** Phases 03, 08–13, including verified OIDC identity, platform audit evidence, and privileged-action event contract.

## Objective

Establish an independent platform-level authorization boundary. Tenant membership and institution roles must never imply platform privileges. Every platform action must require an explicit, active, time-bounded platform grant. High-impact operations additionally require recent MFA step-up and a one-time independent approval bound to the exact actor, operation, and target.

## Delivered

- Adds a closed platform permission vocabulary:
  - `tenant.lifecycle.manage`
  - `tenant.configuration.manage`
  - `platform.policy.manage`
  - `platform.configuration.manage`
  - `identity.platform_access.manage`
  - `audit.read`
  - `audit.export`
- Adds a fixed operation-to-permission mapping. No role-name, tenant-membership, UI-state, or arbitrary JWT-role inference is permitted.
- Adds active grant lookup requiring exact actor and permission, ACTIVE status, `validFrom <= now`, and `validUntil > now`. Expired, suspended, revoked, missing, or malformed grants deny.
- Adds an opt-in `@RequirePlatformAdminAction` metadata decorator and `PlatformAdminAuthorizationGuard`. It requires a verified OIDC subject, explicit operation/target metadata, and a server-loaded `platformAdminTarget` descriptor. Route parameters, body fields, and client-supplied tenant IDs are not accepted as the authorization target.
- Requires configured OIDC ACR plus recent `auth_time` and strong AMR evidence for MFA. The default maximum age is 300 seconds; configured values must be 60–900 seconds. Missing or invalid step-up configuration denies.
- High-impact operations (tenant lifecycle, platform policy/configuration, platform identity role changes, and audit export) require an approval ID. MongoDB atomically consumes only an APPROVED, unexpired approval that matches requester, operation, target type, and target ID, and whose approver differs from requester. Reuse, expiry, mismatch, or self-approval denies.
- Adds strict MongoDB collections and indexes for `platform_admin_grants` and `platform_admin_approvals` in additive migration `202611290003`. Existing records are preflighted before strict validators are changed.
- Adds tests for permission mapping, deny-by-default, target mismatch, MFA, independent approval, atomic one-time consumption, migration preflight, and migration ordering.
- Registers the guard and authorization service as shared NestJS providers without globally enabling them or attaching them to routes.

## Required integration contract

Before a platform route can use this guard, a reviewed server-side loader must resolve the target from an authoritative repository and attach the typed `platformAdminTarget` descriptor. The guard must execute after OIDC authentication and before the handler. High-impact approval records must be issued by a separately authenticated approval workflow that verifies the approver's own independent approval permission and records the approval decision. The handler must persist the resulting `platform.admin_action` outcome after the operation actually completes; the guard does not emit a premature SUCCESS event. Failed mutations must persist FAILURE evidence. Approval consumption occurs before the handler, so an execution failure requires a fresh approval rather than replaying a consumed one.

## Explicitly not delivered

- No platform grants are seeded, no default platform operator exists, and no institution administrator is promoted.
- No API route or UI control for granting/revoking platform privileges, requesting/approving actions, or managing MAC/MAD is enabled.
- No approval issuance workflow, approver delegation catalogue, emergency/break-glass process, time-bounded grant issuance UI, policy administration UI, or revocation propagation/cache is implemented.
- No target loader or platform domain mutation handler is enabled. The guard cannot safely be attached until those route-specific components and negative integration tests exist.
- OIDC provider-specific ACR/AMR semantics must be validated against the selected production identity provider; local configuration alone is not evidence of MFA.
- The grant/approval collections and one-time approval consumption are not a substitute for transactionally coupled domain mutations and audit outbox delivery.
- HMAC/key custody, hash chaining, external immutable/WORM storage, audit retention/legal hold, SIEM/alerting, audit query/export authorization, and live MongoDB migration/privilege validation remain open.

CL-010 remains BLOCKED until approved platform role governance, approval issuance, target loaders, protected routes, institution-admin negative tests, and production identity-provider evidence are complete. CL-008 remains BLOCKED; DOC-095 remains OPEN. No production-readiness claim is made.
