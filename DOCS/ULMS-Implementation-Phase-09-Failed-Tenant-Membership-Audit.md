# Implementation Phase 09 — Failed Tenant Membership Selection Audit

**Status:** Implemented on branch; final CI verification pending.  
**Requirement alignment:** Partial evidence for CL-008, CL-025, and SUPP-DOC-095.  
**Prerequisites:** Phase 06 tenant audit foundation, Phase 07 tenant security-event instrumentation, and Phase 08 platform authentication audit.

## 1. Purpose

Tenant membership selection runs after identity verification but before a trusted tenant context exists. Failed selection therefore cannot be written as a tenant-attributed event. It belongs in the platform audit collection and must not expose whether a tenant or membership exists to the caller.

## 2. Event contract

The new event action is `tenant.membership_selection.failed`. It contains only:
- Verified OIDC subject as actor ID
- One bounded reason code: `MISSING_TENANT_SELECTOR`, `MALFORMED_TENANT_SELECTOR`, `MEMBERSHIP_NOT_AVAILABLE`, or `MEMBERSHIP_LOOKUP_UNAVAILABLE`
- Server-generated event ID and occurrence time
- Safe server-generated request correlation ID when available; Fastify client-supplied request-ID headers are disabled
- Canonical SHA-256 integrity digest (unkeyed; not administrator-resistant); the MongoDB append boundary recomputes/verifies platform and tenant event digests before insert

The raw tenant selector, tenant ID, membership ID, authorization header, JWT, request body, IP address, and arbitrary metadata are excluded. Inactive, expired, malformed, duplicate, absent, or mismatched memberships share the generic external result `MEMBERSHIP_NOT_AVAILABLE` to prevent tenant/membership enumeration. A database lookup outage is separately recorded internally and returns service unavailable.

## 3. Fail-closed behavior

Failure evidence is synchronously persisted before the guard returns an authorization failure. If evidence persistence fails, the guard returns service unavailable. The guard never attributes an event to an unverified actor. It clears stale request and tenant context before selection. Successful selection continues to use the existing tenant-scoped success event after trusted context establishment.

## 4. Schema evolution

Migration `202611280004` expands the platform audit schema using preflight plus strict `collMod`. The already-versioned authentication migration `202611280003` is not rewritten. The new migration is explicitly registered after 003 in `pnpm db:migrate`. Apply migrations before deploying code that emits the new event type.

## 5. Verification and limits

Unit tests cover missing and malformed selectors, generic no-membership denial, database lookup failure, audit persistence failure, verified/unverified actor attribution, privacy exclusions, migration preflight, schema expansion, and migration registration. Final CI must pass on the branch head before merge. No live MongoDB, concurrent HTTP request-scope, identity-provider, database-role, retention, external WORM, or production deployment test is claimed. CL-008 remains BLOCKED and the platform audit programme remains incomplete.
