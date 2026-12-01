# Phase 77 — Real MongoDB Replica-Set Audit Rollback Acceptance

**Status:** MERGED; both CI jobs passed, including the real MongoDB replica-set integration job.  
**Pull request:** [#212](https://github.com/helloinnovators4/ulms/pull/212)  
**Merge commit:** `098824056b857752d45898e30aeab07121cd5d5c`  
**CI run:** [46582707862](https://github.com/helloinnovators4/ulms/actions/runs/46582707862)  
**Depends on:** Phase 75 transactional Gradebook audit coupling and Phase 76 failure-path unit tests.  
**Module mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Module accounting:** unchanged — 32 specified, 0 complete, 7 foundation-only, 25 not started.

## 1. Acceptance gap addressed

Phases 75 and 76 established session propagation and tested audit-failure propagation from mocked transaction callbacks. Those tests did not exercise the MongoDB driver's actual transaction rollback behavior. Phase 77 adds an integration test against a real, single-node MongoDB replica set.

## 2. Integration scenario

1. Start MongoDB 7 with replica-set mode in a dedicated GitHub Actions job.
2. Initiate the single-node replica set and wait for a writable primary.
3. Initialize the real `MongoDatabaseService` against a unique integration database.
4. Establish a verified tenant request context.
5. Insert a valid tenant audit event with a fixed MongoDB document `_id`.
6. Start a real MongoDB transaction and upsert a tenant-scoped draft score.
7. Attempt to append another valid tenant audit event with the same MongoDB `_id`, forcing a duplicate-key persistence failure inside the transaction.
8. Assert the transaction rejects, the score upsert is absent, the original audit event remains, and the conflicting event is absent.

The test calls the production `MongoDatabaseService.withTenantTransaction` and `appendTenantAuditEvent` methods. It does not mock the MongoDB driver or transaction boundary.

## 3. CI evidence

CI run [46582707862](https://github.com/helloinnovators4/ulms/actions/runs/46582707862) completed successfully:
- Standard `verify` job: frozen dependency install, `docs:check`, lint, typecheck, unit tests and production build all passed.
- `mongo-replica-set` job: MongoDB startup, replica-set initiation and the real transactional audit rollback integration test all passed.

## 4. Remaining acceptance

1. Phase 78 (PR #214; CI [46583249154](https://github.com/helloinnovators4/ulms/actions/runs/46583249154)) now runs five real concurrent score-write versus assessment-submission races and verifies the persisted-state invariant on the single-node replica set. Production-topology/load and primary-failover acceptance remain open.
2. Exercise primary stepdown/failover during transaction execution and recovery.
3. Validate the production MongoDB topology, transaction timeout, retry limits, write concern, monitoring and operator recovery procedures.
4. Coordinate enrollment create, withdraw, transfer and archive mutations with assessment submission when writable enrollment lifecycle workflows are introduced. The current repository has no such enrollment write service, and the roster read is not part of the Gradebook transaction.
5. Repeat the integration acceptance against the institution's supported deployment topology before production release.

## 5. Scope and non-claims

This phase verifies real MongoDB rollback for one tenant-scoped score upsert and its transaction-bound audit append under a forced duplicate-key failure. It does not prove concurrent Gradebook race correctness, primary failover, production topology acceptance, enrollment lifecycle coordination or production readiness. No migration, user-facing screen or module completion is added. DOC-056 and DOC-057 remain foundation-only; module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
