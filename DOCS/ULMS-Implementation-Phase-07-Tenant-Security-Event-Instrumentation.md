# Implementation Phase 07 — Tenant Security-Event Instrumentation

**Status:** Implemented; GitHub Actions [run 46186664275](https://github.com/helloinnovators4/ulms/actions/runs/46186664275) passed install, docs:check, lint, typecheck, tests, and build on commit `088104782ea21ea8bc6a42d7d08156878bd81d96`.
**Prerequisites:** Phases 01–06, including trusted request-scoped tenant context and the tenant audit-event append boundary.
**Requirement alignment:** Partial implementation evidence for CL-008 and SUPP-DOC-095. Full CL-021/CL-024 requirement decomposition and institutional audit policy approval remain outstanding.

## 1. Delivered

- Instruments successful tenant membership selection after membership verification and trusted context establishment.
- Instruments authorization decisions after evaluating explicit permission metadata and a tenant-matched server-loaded resource:
  - `authorization.allowed` with outcome `SUCCESS`.
  - `authorization.denied` with outcome `DENIED`.
  - `authorization.context_mismatch` for request/context/resource mismatch after trusted context exists.
  - `authorization.requirement_missing` when explicit permission metadata is absent after trusted context exists.
- Includes bounded action/resource identifiers and request correlation ID. Actor, tenant and membership are sourced exclusively by the Phase 06 audit service from the established trusted context.
- Persisting the audit event is a prerequisite for allowing a tenant selection or authorization decision to proceed. If audit persistence fails, the guard returns service unavailable; authorization is not granted and a newly established tenant context is cleared.
- Adds unit tests for successful membership event emission, denied authorization evidence, missing policy metadata, and fail-closed behavior when audit persistence is unavailable.
- Preserves deny-by-default authorization; no role or permission grants are introduced.

## 2. Event coverage and boundaries

This phase instruments only the two existing guard boundaries above. It does not claim complete security or business audit coverage:
- At the time Phase 07 was delivered, OIDC authentication success/failure was not recorded because no tenant context existed. Phase 08 now addresses those outcomes in a separate platform-scoped audit collection.
- Failed tenant membership selection has no established tenant membership capability and remains unaudited pending a separately approved platform event contract and privacy model.
- No tenant business routes are enabled, so no course, enrollment, assessment, grade, student record, export, integration, or other domain mutation events are emitted.
- No MAC/MAD, platform administrator, break-glass, configuration, role/permission change, audit read/export, retention/legal hold, SIEM, or incident response events are implemented.
- No automatic audit coverage is implied for services that do not invoke these guards.

## 3. Failure semantics

Audit persistence is synchronous in the guard path. If it fails:
- A tenant membership context is cleared before returning service unavailable.
- An authorization allow decision is not returned to the route.
- An authorization denial remains denied; inability to persist the evidence returns service unavailable rather than silently dropping the event.
- There is no transaction/outbox because no tenant domain write path is enabled. When domain writes are introduced, mutation and evidence atomicity must be designed before enabling those routes.

This fail-closed behavior can reduce availability when the audit database is unavailable. That trade-off is explicit and must be approved in deployment policy before production use.

## 4. Security and operational limits

Phase 07 relies on Phase 06's unkeyed SHA-256 digest and insert-only application boundary. It does not make the collection immutable against database administrators. Runtime MongoDB update/remove privilege denial, migration/runtime role separation, effective privilege tests, HMAC/key custody, hash chaining, external WORM storage, independent verification, retention, legal hold, and audit review remain outstanding.

No live OIDC, MongoDB replica-set, concurrency, request-scope isolation, database privilege, failure-injection, penetration, or production deployment test has been performed. CI run 46186664275 passed all six repository checks; unit tests do not prove production audit completeness.

**Acceptance status:** Selected tenant membership and authorization guard decisions are synchronously instrumented and fail closed on evidence persistence failure. CL-008 remains BLOCKED and SUPP-DOC-095 remains OPEN. Not production-ready.
