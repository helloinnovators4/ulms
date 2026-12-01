# Phase 76 — Gradebook Audit Failure Rollback Tests

**Status:** MERGED; exact-head CI passed.  
**Pull request:** [#208](https://github.com/helloinnovators4/ulms/pull/208)  
**Merge commit:** `b02edf31046bbdebb61c5a0adb5d264b37e775cf`  
**Depends on:** Phase 75 — Transactional Gradebook Audit Coupling (PR #206).  
**Module mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Module accounting:** unchanged — 32 specified, 0 complete, 7 foundation-only, 25 not started.

## 1. Verification gap addressed

Phase 75 moved score and assessment-submission SUCCESS audit appends inside their corresponding MongoDB transactions. A failed audit insert must therefore escape the transaction callback so the driver aborts the business mutation. The success-path tests already verified session propagation; this increment adds explicit failure-path regression coverage.

## 2. Tests added

- **Draft score:** arrange an OPEN assessment and valid active enrolment, make the tenant audit append reject, and assert that `recordDraftScore` rejects with the audit persistence failure. The test also verifies the SUCCESS audit append received the transaction session.
- **Assessment submission:** arrange an OPEN assessment, one active enrolment and its matching draft score, make the tenant audit append reject, and assert that `submitAssessment` rejects with the audit persistence failure. The test verifies the submission SUCCESS append received the transaction session.

Both tests exercise the service callback boundary. The transaction wrapper mock propagates the callback failure; the real MongoDB driver is responsible for aborting the session transaction in production.

## 3. Verification evidence

Exact-head CI run [46581865229](https://github.com/helloinnovators4/ulms/actions/runs/46581865229) passed all six gates: frozen dependency installation, `docs:check`, lint, typecheck, tests and production build. PR #208 merged as `b02edf31046bbdebb61c5a0adb5d264b37e775cf`.

## 4. Explicit remaining acceptance

1. Real MongoDB replica-set rollback acceptance is now implemented in Phase 77 (PR #212), with CI run [46582707862](https://github.com/helloinnovators4/ulms/actions/runs/46582707862) passing. Concurrent races, primary failover and production-topology acceptance remain open.
2. Verify concurrent score/submission operations, transaction retries, write conflicts, primary failover and recovery on the supported production topology.
3. Coordinate enrollment create, withdraw, transfer and archive mutations with assessment submission when writable enrollment lifecycle workflows are introduced.
4. Verify transaction timeout, retry limits, write concern, observability and operational recovery in deployed environments.

The mocked service tests do not prove real rollback; Phase 77 supplies the real replica-set rollback evidence. Concurrent races, failover and production-topology behavior remain unproven.

## 5. Scope and non-claims

Phase 76 adds tests only. It adds no production behavior, schema migration, API endpoint, user-facing screen or module completion. DOC-056 and DOC-057 remain foundation-only. Module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**.
