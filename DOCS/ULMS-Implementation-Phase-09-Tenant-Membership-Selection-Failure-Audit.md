# Implementation Phase 09 — Tenant Membership Selection Failure Audit

**Status:** Reconciled into the Phase 10/11 integration branch from PR #13. Combined branch CI [run 46218813546](https://github.com/helloinnovators4/ulms/actions/runs/46218813546) passed install, docs:check, lint, typecheck, tests, and build on commit `fbb6a68716d84038786f747f73f35e4b5ce2d9cf`. Review and live operational evidence remain outstanding.
**Requirement alignment:** Partial CL-008, CL-025, and SUPP-DOC-095.
**Migration:** Additive migration `202611290001`; Phase 08 migration `202611280003` remains unchanged.

## Purpose and trust boundary

Tenant membership selection occurs after OIDC authentication but before trusted tenant context exists. Failed selection is therefore recorded in the platform audit stream, not misattributed to a tenant audit record. The requested tenant identifier is untrusted at this point and is never persisted.

## Bounded failure taxonomy

| Reason code | Meaning | Public response |
|---|---|---|
| `REQUEST_INVALID` | Missing/unverified actor or missing, multi-valued, blank, or oversized tenant selector | Generic unauthorized |
| `NO_ACTIVE_MEMBERSHIP` | No single active membership matches the verified actor and requested tenant | Generic unauthorized |
| `AMBIGUOUS_OR_INVALID_MEMBERSHIP` | Multiple candidates or malformed, mismatched, future-dated, expired, or otherwise invalid membership record | Generic unauthorized |
| `MEMBERSHIP_LOOKUP_UNAVAILABLE` | Membership store query failed | Generic service unavailable |

The database lookup remains constrained to the verified actor, requested tenant, ACTIVE status, and a maximum of two candidates. Detailed internal selection results are not exposed to callers or written with the requested tenant ID.

## Evidence behavior

- Failure evidence is appended synchronously to `platform_audit_events`.
- Actor attribution is included only when OIDC verification already established the actor; otherwise it is omitted.
- Requested tenant IDs, raw headers, JWT claims, tokens, request bodies, IP addresses, and arbitrary metadata are excluded.
- Failure evidence must persist before the guard returns its generic failure. Audit-write failure returns service unavailable and prevents the request from proceeding.
- Successful selection remains in the tenant audit stream after trusted context is established.
- Stale request tenant fields and trusted tenant context are cleared before every attempt and remain clear on failure.

## Migration and tests

Migration `202611290001` preflights existing platform audit records and extends the existing strict validator. It is registered after `202611280003` in the explicit migration runner. The Phase 08 migration is not rewritten. No migration runs automatically at API startup.

Tests cover invalid/missing/multi-valued selection, absent active membership, duplicate/invalid membership, database lookup failure, audit persistence failure, context clearing, generic errors, actor attribution, privacy exclusions, integrity verification, schema preflight, and migration ordering.

## Remaining limitations

This phase does not provision or prove MongoDB role privileges. Runtime credentials still require insert-only access to both audit collections with effective update/remove denied, including inherited broad grants. SHA-256 remains unkeyed and is not administrator-resistant. External immutable evidence, HMAC/key custody, hash chaining, audit read/export/access logging, retention/legal hold, SIEM/alerting, MAC/MAD privileged-action coverage, abuse controls, live MongoDB/OIDC integration, and production deployment validation remain outstanding.

No tenant business routes are enabled. OIDC and tenant-context guards remain opt-in. CL-008 remains BLOCKED, SUPP-DOC-095 remains OPEN, and ULMS is not production-ready.
