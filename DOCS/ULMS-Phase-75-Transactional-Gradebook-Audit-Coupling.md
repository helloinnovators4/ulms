# Phase 75 — Transactional Gradebook Audit Coupling

**Status:** MERGED; exact-head CI passed. Production and live replica-set acceptance remain open.  
**Pull request:** [#206](https://github.com/helloinnovators4/ulms/pull/206)  
**Depends on:** Phase 74 — Grade Assessment Submission and Score Serialization (PR #199).  
**Module mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Module accounting:** unchanged — 32 specified, 0 complete, 7 foundation-only, 25 not started.

## 1. Risk addressed

Phase 74 serialized draft-score writes against assessment submission, but both successful operations appended their tenant audit evidence after the business transaction committed. An audit persistence failure could therefore leave a committed score or SUBMITTED assessment without its corresponding success event.

## 2. Transaction-aware audit persistence

The tenant audit service accepts an optional MongoDB `ClientSession`. When supplied, it forwards the session to the database boundary; without a session, existing non-transactional callers retain their original persistence behavior.

The MongoDB boundary continues to verify that event tenant, actor and membership attribution match the established request context and that the integrity digest is valid. It inserts the event using the supplied session, so the event participates in the caller's transaction and is committed or aborted with the associated business mutation.

## 3. Gradebook changes

### Draft score write

The `academic.gradebook.score.draft_saved` SUCCESS event is now appended inside the same transaction as:
- the OPEN-assessment re-read;
- the shared parent-assessment serialization write; and
- the tenant-scoped score upsert.

If audit validation or insertion fails, the transaction callback fails and the score/serialization writes are aborted together.

### Assessment submission

The `academic.gradebook.assessment.submitted` SUCCESS event is now appended inside the same transaction as:
- the conditional OPEN → SUBMITTED transition;
- the active-roster read; and
- complete, bounded score-set validation.

If the roster/score validation or audit insertion fails, the transaction aborts and the assessment does not remain SUBMITTED.

## 4. Automated evidence added

- Audit service test verifies that a supplied session reaches the database persistence boundary.
- MongoDB persistence test verifies that the tenant audit insert uses the supplied session.
- Gradebook tests verify that score and submission SUCCESS events are appended with the same transaction session used for business writes.
- Existing non-transactional audit callers retain the two-argument persistence call shape.

## 5. Merge evidence and remaining acceptance

PR [#206](https://github.com/helloinnovators4/ulms/pull/206) merged as `1f6e94bcd5670b60e0c88c379521b6f05edaeb06`. Exact-head CI run [46581103902](https://github.com/helloinnovators4/ulms/actions/runs/46581103902) passed frozen dependency installation, `docs:check`, lint, typecheck, tests and production build. This verifies the repository gates for the merged change. Phase 78 later verifies five concurrent score/submission races on a single-node replica set; production-topology/load, primary-failover and enrollment-lifecycle coordination remain open.

1. Phase 78 (PR #214; CI [46583249154](https://github.com/helloinnovators4/ulms/actions/runs/46583249154)) verifies five concurrent score/submission races against a real MongoDB single-node replica set. Production-topology/load, primary-failover and retry-exhaustion acceptance remain open. Phase 77 separately verifies rollback on audit-insert failure.
2. Coordinate enrollment create, withdraw, transfer and archive mutations with assessment submission; the roster read is not yet serialized with those future write workflows.
3. Verify deployed transaction timeout, retry limits, write concern, audit-failure rollback and operational recovery behavior.

This phase adds no migration, no new workflow status and no new user-facing screen. It does not complete DOC-056 or DOC-057 and does not establish production readiness.
