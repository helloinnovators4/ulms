# Phase 63 — Institutional Course-Result Release Governance

**Status:** IMPLEMENTED FOUNDATION — MERGED through PR [#146](https://github.com/helloinnovators4/ulms/pull/146), merge commit `8e5b21d683beedd4d4f03da8af27e93242279c81`. This phase implements an institutional result-release foundation; it does not complete the grading/results/transcripts module or enable transcript issuance.

**Delivery mapping:** DOC-057 Grading, Results, and Transcripts. DOC-056 Assessment and Examination Management remains a supporting foundation.
**Module accounting:** Unchanged — 32 total, 0 complete, 7 foundation-only, 25 not started.

## Delivered implementation scope

### Immutable release-event ledger

A separate tenant-scoped `tenant_course_result_release_events` ledger records RELEASE, SUPERSEDE, and REVOKE decisions against the exact immutable course-result snapshot and source hash. Each event captures its UUID, tenant, course offering, snapshot, decision type, previous event link, idempotency key, verified actor and membership, mandatory reason, timestamp, request correlation, schema version, and SHA-256 integrity hash. Events are append-only at the application boundary.

A separate `tenant_course_result_release_state` collection maintains the current course-offering release pointer and monotonic version. It is a transactional projection; the event ledger remains the decision history.

### State transitions and idempotency

- RELEASE is allowed only when no result is currently effective, including after a prior revocation.
- SUPERSEDE requires an existing effective release and a different snapshot.
- REVOKE requires the exact currently effective snapshot.
- Every transition links to the prior event when one exists. A revoked release may later be released again, preserving the chain.
- A tenant/course-scoped idempotency key makes exact retries return the original event without duplicate state or audit writes. Reusing the key for different decision content is a conflict.
- Conditional version updates and unique tenant/course state indexes prevent silent competing transitions. Invalid or stale transitions fail without changing release state.

### Authorization, provenance, and audit

- Dedicated deny-by-default actions are used: `academic.gradebook.course-results.release`, `academic.gradebook.course-results.supersede`, `academic.gradebook.course-results.revoke`, and `academic.gradebook.course-results.released.read`.
- The verified tenant context supplies tenant, actor, and membership attribution. These values, the timestamp, release state, and source hash are never accepted from the request body.
- The service loads the snapshot only through the verified tenant-scoped repository, confirms the exact course offering, and recomputes its source hash before any transition.
- The snapshot creator cannot approve release, supersession, or revocation.
- Release event, current-state pointer, and success audit event are committed in one MongoDB ClientSession transaction. Denied and failed attempts use the established tenant audit service and fail closed if audit persistence is unavailable.
- Event and state collections have strict MongoDB validators and tenant-scoped unique/history indexes. Migration version: `202611300007`.

### API surface

- `POST /academic/gradebook/offerings/:courseOfferingId/results/snapshots/:snapshotId/release` — body contains only `decision`, `reason`, and UUID `idempotencyKey`.
- `GET /academic/gradebook/offerings/:courseOfferingId/results/released` — returns the current effective released snapshot with release event, version, actor, timestamp, and snapshot provenance; unreleased or revoked results return no snapshot.
- `GET /academic/gradebook/offerings/:courseOfferingId/results/release-history` — bounded latest 50 release events with integrity verification.

The read model never infers institutional release from assessment publication or snapshot creation.

## Acceptance and regression coverage

The implementation adds service tests for independent approval, self-approval denial, malformed decisions, snapshot integrity, release provenance, revoked-state suppression, stale-transition conflict auditing, and bounded event history. Database transaction tests cover atomic event/state/audit writes, supersession, revocation, invalid transitions, idempotent retries, and idempotency-key misuse. Migration tests cover strict validators, required indexes, idempotence, and rejection of weakened schemas.

The exact PR-head CI passed dependency installation, `docs:check`, lint, typecheck, tests, and production build in both [run 46421458135](https://github.com/helloinnovators4/ulms/actions/runs/46421458135) and [run 46421471310](https://github.com/helloinnovators4/ulms/actions/runs/46421471310). PR [#146](https://github.com/helloinnovators4/ulms/pull/146) merged as `8e5b21d683beedd4d4f03da8af27e93242279c81`.

## Explicit boundaries and remaining work

- This is a result-release governance foundation, not a complete institutional grading/results/transcripts module. DOC-057 remains FOUNDATION ONLY.
- No GPA/CGPA, credit calculations, course-attempt history, resits, appeals, awards, standing, programme/academic-period transcript aggregation, eligibility/hold rules, approved transcript templates, issuance permissions, or transcript revocation/reissue workflow is implemented here.
- Transcript generation and student self-service remain disabled. No official transcript is generated from unreleased snapshots.
- Institutional policy may require additional multi-party approval beyond the enforced snapshot-creator separation; this must be specified and represented in authorization policy before such a rule is claimed.
- Live replica-set transaction acceptance, production migration execution, institutional policy provisioning, and end-to-end operational acceptance remain deployment gates.
- Module counts remain 32 total, 0 complete, 7 foundation-only, 25 not started.
