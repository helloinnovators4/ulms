# Implementation Phase 09 — Tenant Membership Selection Failure Audit

**Status:** Implementation implemented in PR #13; CI passed on commit `c6a3c42dfceb7aa8f2e2c52ef31c50f7f42f0077` (run [46190975436](https://github.com/helloinnovators4/ulms/actions/runs/46190975436)). The additive migration correction is undergoing a fresh CI run; review and live operational evidence remain outstanding.
**Prerequisites:** Phase 06 tenant audit evidence, Phase 07 tenant security-event instrumentation, and Phase 08 platform authentication audit context.
**Requirement alignment:** Partial evidence for CL-008 and SUPP-DOC-095. This does not close the full audit, identity, privacy, or tenant-isolation requirements.

## 1. Purpose and audit boundary

Tenant membership selection occurs after OIDC authentication but before a trusted tenant context exists. A failed selection therefore cannot safely be written to the tenant audit collection. Phase 09 extends the existing platform audit event contract with a narrowly scoped tenant membership selection failure event.

The requested tenant identifier is never persisted. It is client-supplied at this point and could disclose tenant existence or be deliberately misleading. The platform event records only a bounded reason code, an optional request correlation ID, and an actor ID only when the OIDC guard has already placed a verified subject on the request.

## 2. Failure classifications

| Reason code | Meaning | Public response |
|---|---|---|
| REQUEST_INVALID | Missing/unverified actor or missing, multi-valued, blank, or oversized tenant selection | Generic unauthorized |
| NO_ACTIVE_MEMBERSHIP | No single active membership matches the verified actor and requested tenant; inactive or expired memberships are not accepted | Generic unauthorized |
| AMBIGUOUS_OR_INVALID_MEMBERSHIP | Multiple candidates or a malformed, mismatched, future-dated, expired, or otherwise invalid membership record | Generic unauthorized |
| MEMBERSHIP_LOOKUP_UNAVAILABLE | Membership store query failed | Generic service unavailable |

The guard does not return tenant-existence or membership-specific detail to the caller. The database lookup remains constrained to the verified actor, requested tenant, ACTIVE status, and a maximum of two records. The detailed selection result is internal and does not contain the requested tenant in the event.

## 3. Evidence and failure behavior

- Failure evidence is appended synchronously to platform_audit_events.
- Evidence includes the verified actor only if the identity has already been established by OIDC verification; otherwise actor attribution is omitted.
- Requested tenant ID, raw headers, JWT claims, tokens, request body, IP address, and arbitrary metadata are excluded.
- If failure evidence cannot be persisted, the guard returns service unavailable and does not proceed.
- If membership lookup fails, the guard first attempts to persist the bounded MEMBERSHIP_LOOKUP_UNAVAILABLE event and then returns a generic service-unavailable response.
- The existing success path remains in the tenant audit collection and still requires trusted tenant context. This phase does not duplicate successful membership-selection evidence.
- Stale request tenant fields and trusted tenant context are cleared before every attempt and remain clear on failure.

## 4. Schema and test coverage

The Phase 08 migration 202611280003 is preserved unchanged. A new ordered additive migration 202611290001 preflights existing platform audit records and upgrades the existing collection validator to allow only the new event action and four bounded reason codes. It retains the existing event ID/time/actor indexes and is registered after 202611280003 in the explicit migration runner. No automatic migration is run at API startup; run pnpm db:migrate under the separately governed migration identity before enabling dependent routes.

Unit tests cover valid selection, invalid/missing/multi-valued tenant input, missing verified actor, no active membership, duplicate/invalid membership, database lookup failure, audit persistence failure, request-context clearing, generic errors, and exclusion of the requested tenant identifier from event arguments. GitHub Actions run 46191324364 passed dependency installation, docs integrity, lint, typecheck, tests, and build on the implementation head cited above.

## 5. Remaining controls and limitations

This phase does not provision or prove database role privileges. Runtime credentials still require insert-only access to both audit collections, with update/remove denied including inherited broad grants; migration credentials must be separate. SHA-256 remains unkeyed and administrator-rewritable. External immutable evidence, HMAC/key custody, hash chaining, audit read/export/access logging, retention/legal hold, SIEM/alerting, MAC/MAD privileged-action coverage, rate limiting/abuse controls, live MongoDB and OIDC integration tests, route-level concurrency tests, and production deployment validation remain outstanding.

No tenant business routes are enabled. OIDC and tenant-context guards remain opt-in. CL-008 remains BLOCKED, SUPP-DOC-095 remains OPEN, and ULMS is not production-ready.
