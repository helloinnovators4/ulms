# Phase 63 — Institutional Course-Result Release Governance

**Status:** DESIGN / IMPLEMENTATION GATE — NOT IMPLEMENTED. This document records a verified architectural gap and the acceptance contract for the next implementation. It is not evidence that result release, transcript generation, or a module is complete.

**Delivery mapping:** DOC-057 Grading, Results, and Transcripts. DOC-056 Assessment and Examination Management remains a supporting foundation.
**Module accounting:** Unchanged — 32 total, 0 complete, 7 foundation-only, 25 not started.

## Verified current-state boundary

The current Gradebook workflow supports assessment submission, independent moderation, and publication. Phase 62 adds integrity-verified, tenant/course-scoped pagination for immutable result snapshots. These are useful foundations, but neither an assessment's PUBLISHED state nor the existence of an immutable snapshot is an institutional decision to release final course results.

The snapshot currently records tenant, course offering, assessment identifiers, grading-scheme snapshot, result items, creator, creation time, and source hash. It has no institutional release decision, release approver, approval context, or release lifecycle. The current tenant-scoped collection abstraction also does not expose MongoDB ClientSession options. Therefore a new release workflow must not claim transactional coupling between a release record and audit event unless that persistence boundary is deliberately extended and tested.

## Required release model

Implement a separate append-only tenant-scoped course-result release event ledger. Never mutate or rewrite an existing result snapshot to represent approval.

Each release event must bind to the exact immutable source snapshot and include:
- tenant ID, course offering ID, snapshot ID, and verified snapshot source hash;
- a unique release-event ID and explicit event type (at minimum RELEASE, SUPERSEDE, and REVOKE);
- actor and membership attribution from verified request context, decision timestamp, and a bounded mandatory decision reason;
- a reference to the prior release event when superseding or revoking, with strict same-tenant and same-course validation;
- a schema version and integrity evidence consistent with established ULMS audit conventions.

A release is effective only when the latest valid event for that course/snapshot lineage is RELEASE and has not been superseded or revoked. Define deterministic ordering and concurrency/idempotency behavior before enabling writes. Enforce unique tenant-scoped event identifiers and the appropriate lineage/idempotency indexes. Strict MongoDB validation must reject unknown fields and malformed identifiers, dates, event types, hashes, and attribution.

## Authorization and separation of duties

- Require a dedicated permission: `academic.gradebook.course-results.release`; do not reuse assessment publication permission.
- Resolve the course offering and snapshot only through the verified tenant-scoped repositories; verify snapshot integrity and exact tenant/course association before recording a decision.
- The release actor must not be the snapshot creator. If the institutional policy requires a second approver beyond this separation, model that explicitly rather than assuming a role name implies approval.
- Evaluate authorization through the existing deny-by-default policy provider. Record denied, failed, and successful outcomes with request correlation; fail closed if audit evidence cannot be persisted.
- Do not let a caller provide tenant ID, actor ID, membership ID, release timestamp, source hash, or release state.

## Persistence and concurrency gate

Before production implementation, decide and test whether release-event persistence and its audit evidence must be one MongoDB transaction. If yes, add a narrowly scoped database operation that owns both writes in one ClientSession transaction; do not expose raw collection access or weaken tenant scoping. If no, document a durable outbox/reconciliation strategy and prove that partial failure cannot create an apparently effective unaudited release.

Use conditional writes or unique constraints to prevent competing release transitions from silently winning. A retry must be idempotent and must not create duplicate effective releases. A stale release attempt must fail with a conflict and leave the event history unchanged.

## Read and transcript boundary

Provide an authorized, bounded read model that returns only currently effective released results for a specified tenant/course offering, with explicit release-event and snapshot provenance. A read must never infer release from assessment publication or snapshot creation.

Transcript generation must consume only this authoritative released-results read model. It remains blocked until programme/academic-period/course relationships, credit rules, course attempts, awards/standing, eligibility and hold rules, approved transcript templates, issuance permissions, revocation/reissue handling, and transcript audit evidence are modeled and verified. Do not invent missing academic metadata, issue synthetic official transcripts, or enable student self-service as a side effect of this phase.

## Required tests and acceptance evidence

1. Authorized release of an intact snapshot creates one immutable release event with verified actor/membership attribution and audit evidence.
2. Snapshot creator self-release is rejected; unauthorized, cross-tenant, cross-course, malformed, missing, or integrity-corrupt snapshots fail closed.
3. Supersede/revoke requires a valid prior event in the same tenant/course lineage and a mandatory reason; stale/concurrent transitions cannot create multiple effective states.
4. Duplicate retries are idempotent; unique indexes and strict validators are verified by migration tests.
5. Failure injection proves the chosen release/audit durability contract, including partial-write and retry behavior.
6. Effective-release reads exclude unreleased, superseded, and revoked results and preserve source snapshot hash/provenance.
7. Controller, service, authorization, audit, migration, API contract, and regression tests cover all boundaries.
8. CI passes dependency installation, docs:check, lint, typecheck, tests, and production build on the exact PR head before merge.

## Explicit non-goals

This design does not implement transcript generation, GPA/CGPA, credit calculations, resits, appeals, awards, student result self-service, or full academic-record lifecycle. It does not promote DOC-056 or DOC-057 to COMPLETE. No production release workflow is enabled by this specification.
