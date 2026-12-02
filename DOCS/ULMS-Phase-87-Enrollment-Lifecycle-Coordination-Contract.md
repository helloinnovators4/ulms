# Phase 87 — Enrollment Lifecycle Coordination Contract

**Status:** DECISION REQUIRED / DESIGN CONTRACT; no enrollment lifecycle write endpoint or service is claimed as implemented.
**Baseline:** main at `b6d4bf15f0fea3ee8fa0402c62d579ad50239fbd` (2026-12-02).
**Predecessor:** Phase 86 — Transaction-Session-Bound Enrollment Eligibility Reads, merged through PR #232.

## Purpose

Close the known consistency gap between enrollment lifecycle mutations and Gradebook score/submission transactions without inventing institution policy or overstating the Phase 86 read-session improvement. Phase 86 makes eligibility reads transaction-snapshot-aware. It does not serialize a concurrent withdrawal, transfer, suspension, or archive writer.

## Repository evidence and limits

- The current tenant institutional-resource schema recognizes `enrollment` as a resource type, but the inspected resource status vocabulary is `ACTIVE | ARCHIVED`; the resource attributes schema does not define an approved lifecycle state machine, effective dates, transfer semantics, or a lifecycle event history.
- The API source tree has Gradebook and shared tenant-resource persistence foundations, but no authoritative enrollment lifecycle write service/controller was found in the current recursive source tree.
- Gradebook score eligibility and assessment submission roster reads are transaction-session-bound after Phase 86. Those reads alone do not coordinate with an independent writer.
- The current Gradebook roster bound is 200 records. Any coordinated submission design must preserve explicit bounds and account for transaction size and contention.
- No live deployment, production database, or institution-specific policy was inspected. CI evidence is not production acceptance.

## Required institutional/product decisions — blocking

Before enabling lifecycle mutation, the institution/product authority must approve and record:

1. Lifecycle states and legal transitions, including withdrawal, suspension, transfer, archive, reinstatement, cancellation, and correction.
2. Effective-time semantics (immediate vs future-dated), timezone/source of truth, backdating limits, and treatment of events received late.
3. Whether transfer is one atomic old-offering exit plus new-offering entry, and how cross-offering/cross-term transfers are approved.
4. The effect of each state on assessment eligibility, score entry, submission, moderation, publication, released results, attendance, fees, and student self-service.
5. Treatment of already-submitted assessments and published/released results; no silent mutation or deletion of immutable academic evidence.
6. Required actor roles, separation of duties, approval/dual-control requirements, reason codes, supporting evidence, and appeal/correction route.
7. Reinstatement and reversal semantics, duplicate command/idempotency behavior, and conflict resolution for concurrent administrative requests.
8. Retention, privacy, audit visibility, and institutional reporting requirements for lifecycle history.

Do not infer these rules from the current `ACTIVE | ARCHIVED` storage enum. No government-ID, biometric, external verification, or cross-tenant identity matching requirement is implied.

## Proposed technical coordination protocol — subject to approval

The following is a technical proposal, not current behavior:

- Keep enrollment as a tenant-scoped institutional resource. Introduce a versioned per-enrollment coordination record keyed uniquely by `(tenantId, enrollmentId)`; its purpose is concurrency serialization, not a second source of lifecycle truth.
- Every lifecycle mutation must run in a MongoDB transaction, re-read the authoritative enrollment resource in that session, validate the institution-approved transition, conditionally update the resource using its expected version/state, advance the coordination record, append an immutable lifecycle event, and append the tenant SUCCESS audit event in the same transaction.
- Every Gradebook score write must participate in the same per-enrollment coordination record in its transaction before accepting the enrollment as eligible. It must re-read the authoritative enrollment resource using the same session and reject non-eligible state according to the approved policy.
- Assessment submission must coordinate every enrollment in its bounded roster in deterministic enrollment-ID order, re-read eligibility and score coverage in the same transaction, and commit its assessment transition plus audit evidence atomically. If the roster exceeds the supported bound, fail closed; do not silently truncate.
- A lifecycle mutation and any score/submission transaction touching the same enrollment must conflict on the same coordination record. MongoDB transaction retry must re-evaluate the authoritative state; a losing operation must not commit using a stale eligibility snapshot.
- Transfers spanning two offerings must coordinate both affected enrollment records in deterministic order and commit both sides plus lifecycle event/audit evidence atomically, if and only if institutional policy approves that atomic model.
- Use strict versioned migrations, tenant-leading unique indexes, least-privilege tenant-scoped access, bounded queries, idempotency keys, optimistic expected-version checks, and fail-closed audit persistence.
- Never use a process-local mutex as the correctness boundary. It cannot coordinate multiple API instances or survive process failure.

## Required acceptance tests

Run against the existing three-member MongoDB 7 replica-set CI topology, using real service methods and isolated tenant fixtures:

1. Lifecycle withdrawal wins before score: score transaction retries/re-reads and is rejected; no score or SUCCESS score audit is committed.
2. Score wins before withdrawal: score and its audit commit once; lifecycle transition then commits with its own event and audit; no partial writes.
3. Withdrawal races assessment submission in both winning orders; submission either commits against the policy-valid roster snapshot or aborts/retries and rejects incomplete/ineligible roster.
4. Archive/suspension/transfer follow the same approved eligibility and coordination contract.
5. Two concurrent lifecycle changes use expected-version/idempotency rules; exactly one valid transition wins and duplicate exact retries return the original outcome.
6. Audit insert failure aborts resource mutation, coordination version change, lifecycle event, score/submission writes, and their associated success evidence.
7. Primary stepdown, transient transaction retry, unknown commit result, and post-commit acknowledgement loss preserve exactly-once business/event/audit outcomes.
8. Cross-tenant IDs, mismatched offering/enrollment pairs, stale versions, oversized rosters, duplicate events, and unauthorized actors are rejected without leaking resource existence.
9. Verify migration upgrade behavior, strict validators/indexes, rollback/recovery procedures, and the migration/runtime credential separation.
10. Add HTTP authorization tests and browser acceptance for any lifecycle workspace before calling it delivered.

## Exit criteria

- Institution-approved policy decision record exists and is linked.
- Authoritative service/API, schema migration, immutable lifecycle event model, audit coupling, and tenant-safe authorization are implemented.
- Both winning-order race outcomes and fault-injection cases pass on the three-member replica set.
- Root README, canonical docs index, execution closure register, repository audit, and module register agree on the exact status.
- No module is marked complete solely because the lifecycle foundation exists; DOC-056/DOC-057 remain FOUNDATION ONLY until their full module acceptance criteria pass.

## Current status

**DECISION REQUIRED / BLOCKED for production lifecycle behavior.** Phase 86 remains merged and verified; Phase 87 records the next implementation contract and the institution-specific decisions required to safely implement it. Module accounting is unchanged: **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. TOOL-001 remains VERIFIED CLOSED; WEB-001, PWA-001, OFFLINE-001, DEVICE-001, production topology/load, backup/restore rehearsal, operational readiness, and institutional acceptance remain open.
