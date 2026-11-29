# Implementation Phase 08 — Platform Authentication Audit Context

**Status:** Implemented; GitHub Actions [run 46188437898](https://github.com/helloinnovators4/ulms/actions/runs/46188437898) passed install, docs:check, lint, typecheck, tests, and build on commit `e65c00ffeaa279e8052ea5570fb46f8df2b4b26f`.
**Prerequisites:** Phase 06 tenant audit persistence and Phase 07 tenant guard instrumentation.
**Requirement alignment:** Partial evidence for CL-008, CL-003, and SUPP-DOC-095. Full CL-021/CL-024 semantic decomposition and institutional security/privacy policy approval remain outstanding.

## 1. Purpose and separation

Authentication occurs before a tenant membership has been selected. It must not be forced into the tenant-scoped audit collection or attributed to an unverified tenant. Phase 08 adds a separate platform-level collection and event contract for the OIDC bearer authentication boundary.

The platform collection is intentionally limited to authentication events. It is not a general-purpose platform administrator/MAC/MAD audit system and does not authorize platform actions.

## 2. Delivered

- Adds `platform_audit_events`, independent of `tenant_audit_events`.
- Adds versioned migration `202611280003` with strict MongoDB schema validation, preflight of existing records, duplicate event-ID detection, a unique event ID index, time index, and optional actor/time index.
- Records `authentication.succeeded` only after OIDC verification succeeds. Actor attribution is the verified JWT subject.
- Records authentication failures for missing bearer token, malformed authorization header, and invalid/expired token.
- Failed authentication events deliberately contain no actor ID because the presented identity has not been verified. Raw tokens, authorization header contents, JWT claims, request bodies, IP addresses, and arbitrary metadata are never stored.
- Uses server-generated event IDs/timestamps and a SHA-256 digest over canonical fields, with a separate verifier and tamper-detection tests. This digest is unkeyed and does not protect against a database administrator rewriting both the event and digest.
- Successful identity is placed on the request only after the success event is durably inserted. If success or failure evidence cannot be persisted, the guard returns service unavailable and does not continue authentication.
- Registers the platform audit service in the Nest application module and migration in the explicit `pnpm db:migrate` runner.
- Adds unit tests for success/failure attribution, bounded inputs, migration preflight/indexes, migration registration, and fail-closed guard behavior.

## 3. Event semantics and limits

| Event | Actor attribution | Outcome | Condition |
|---|---|---|---|
| `authentication.succeeded` | Verified JWT subject | `SUCCESS` | Signature, issuer, audience, expiry and required claims pass verification, then audit insert succeeds |
| `authentication.failed` | None | `FAILURE` | Missing token, malformed authorization header, or verifier-rejected token |

OIDC configuration errors and recognized JWKS availability, rate-limit, and timeout errors propagate as service-unavailable failures rather than invalid credentials. Token/signature/expiry rejection is recorded as an authentication failure. A failure to persist either event fails closed. Event completeness depends on the authentication guard being attached to the route; this phase does not globally apply it or enable protected routes.

## 4. Operational and security boundaries

- Run `pnpm db:migrate` against the intended database before enabling routes that invoke the OIDC guard. API startup does not run schema migrations.
- Runtime database credentials need insert-only access to the platform audit collection and must not have update/remove privileges; migration credentials must be separate. The repository does not provision or prove effective MongoDB role privileges.
- The platform event digest is not a keyed signature, hash chain, WORM store, or independently administered evidence copy.
- No platform audit query/read/export API, access logging, retention schedule, legal hold, SIEM forwarding, key custody, alerting, incident workflow, or privileged-action/MAC/MAD event taxonomy is implemented.
- No automatic audit events are emitted for failed tenant membership selection yet; that is a distinct platform event requiring approved event semantics and privacy review.
- No live OIDC provider, MongoDB, role-privilege, request concurrency, penetration, or deployment test is claimed.

**Acceptance status:** The existing OIDC guard now emits platform-scoped authentication success/failure evidence and fails closed when evidence persistence fails. CL-008 remains BLOCKED, CL-003 remains BLOCKED, SUPP-DOC-095 remains OPEN, and the system is not production-ready.


## Superseding Phase 09 note

The Phase 08 statement that failed tenant membership selection is not audited describes the Phase 08 boundary only. Phase 09 adds the separate platform-scoped `tenant.membership_selection.failed` event with verified actor attribution, bounded reason codes, no caller-controlled tenant value, and fail-closed persistence. Migration `202611280004` expands the platform schema without modifying migration `202611280003`. See [Phase 09](ULMS-Implementation-Phase-09-Failed-Tenant-Membership-Audit.md). The broader platform/MAC/MAD audit programme remains incomplete.
