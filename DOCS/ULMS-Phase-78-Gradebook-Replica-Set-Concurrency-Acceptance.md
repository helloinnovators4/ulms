# Phase 78 — Gradebook Replica-Set Concurrency Acceptance

**Status:** MERGED; standard and MongoDB replica-set CI jobs passed.  
**Pull request:** [#214](https://github.com/helloinnovators4/ulms/pull/214)  
**Merge commit:** `2d0dcf18b02529ef6c8505e203448b3c60c9854d`  
**CI run:** [46583249154](https://github.com/helloinnovators4/ulms/actions/runs/46583249154)  
**Depends on:** Phases 74–77 — transactional score/submission serialization, atomic audit coupling, failure-path tests and real MongoDB rollback acceptance.  
**Module mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Module accounting:** unchanged — 32 specified, 0 complete, 7 foundation-only, 25 not started.

## 1. Acceptance objective

Verify that the actual Gradebook service methods preserve the score/submission invariant when they race against one another on a real MongoDB replica set. The critical invariant is: an assessment must never be committed as SUBMITTED unless every active enrolment has its matching draft score, and a score must not be committed after the assessment has been submitted.

## 2. Real-service integration scenario

The integration test runs five independent race attempts. For each attempt it:
1. Seeds a tenant-scoped course offering and one active enrolment in `tenant_resource_registry`.
2. Seeds an OPEN assessment with a 100-point maximum and 100% assessment weight.
3. Instantiates the real `GradebookService`, `MongoDatabaseService` and `AuditEventService`; authorization evaluation is stubbed as an allow decision so the test focuses on persistence concurrency.
4. Starts `recordDraftScore` and `submitAssessment` concurrently with `Promise.allSettled`.
5. Reads the persisted assessment and score entry and checks the committed-state invariant.

A SUBMITTED assessment must have its DRAFT score entry. A rejected submission must leave the assessment OPEN. A fulfilled score write must be present in persistence. The operations use real MongoDB transactions, tenant-scoped collections and transaction-bound audit appends.

## 3. CI evidence

CI run [46583249154](https://github.com/helloinnovators4/ulms/actions/runs/46583249154) passed both jobs:
- Standard `verify`: frozen install, `docs:check`, lint, typecheck, full unit tests and production build.
- `mongo-replica-set`: MongoDB 7 single-node replica-set startup, initiation, and the real audit-rollback plus concurrent Gradebook score/submission integration tests.

## 4. Remaining acceptance

1. Run the same concurrency and rollback suite against the supported production replica-set topology and realistic load.
2. Exercise primary stepdown/failover during score/submission transactions, including retry exhaustion, recovery and idempotency.
3. Validate transaction timeout, retry limits, write concern, observability and operator recovery against production configuration.
4. Coordinate enrollment create, withdraw, transfer and archive writes with submission when writable enrollment lifecycle services are introduced. The current repository has no enrollment write service and the roster read remains outside the Gradebook transaction.

## 5. Scope and non-claims

Phase 78 verifies five concurrent service-level score/submission races on a single-node MongoDB replica set. It does not prove production topology, multi-node failover, realistic high-contention load, or enrollment lifecycle coordination. It adds no migration, new API, UI or module completion. DOC-056 and DOC-057 remain foundation-only; accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
