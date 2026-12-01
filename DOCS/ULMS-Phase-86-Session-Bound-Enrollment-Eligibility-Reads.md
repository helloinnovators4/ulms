# Phase 86 — Transaction-Session-Bound Enrollment Eligibility Reads

**Status:** merged implementation increment; documentation reconciliation follows PR #232.  
**Implementation PR:** [#232](https://github.com/helloinnovators4/ulms/pull/232)  
**Merge commit:** `2514d104bcddb2a7a4dabc42e8c732def120bbeb)  
**Exact-head CI:** PR run [46721449999](https://github.com/helloinnovators4/ulms/actions/runs/46721449999) and push run [46721435644](https://github.com/helloinnovators4/ulms/actions/runs/46721435644); both required jobs (`verify` and `mongo-replica-set`) passed on head `ca9bb6f6fa30949a4897d4e6c6f66efc6bafb85e`.

## Change delivered

- `MongoDatabaseService.findTenantInstitutionalResource` accepts an optional MongoDB `ClientSession` and passes it to the tenant-scoped `findOne` operation.
- `listTenantInstitutionalResources` accepts an optional `ClientSession` and passes it to the bounded, tenant-scoped active-enrollment roster query.
- `GradebookService.recordDraftScore` now checks active-enrollment eligibility inside the same transaction/session as the assessment serialization write, score upsert, and SUCCESS audit insert.
- `GradebookService.submitAssessment` now reads the active-enrollment roster with the same transaction/session used for the submission transition, score completeness validation, and SUCCESS audit insert.
- Persistence-boundary tests verify that both institutional-resource reads pass the supplied session. Gradebook service tests verify session use at the score and submission call sites.

## Acceptance boundary — explicitly not closed

A transaction-bound read gives the operation a consistent MongoDB transaction snapshot. It does **not** by itself serialize concurrent enrollment withdrawal, transfer, suspension, or archive operations. The repository audit did not identify a complete enrollment lifecycle write service with a shared transaction/serialization protocol that coordinates those mutations with Gradebook score and submission operations.

Therefore:

1. Do not claim that a concurrent enrollment lifecycle race is solved.
2. Do not treat the active-roster read as a substitute for a lifecycle mutation protocol.
3. Next implementation must locate or introduce the authoritative enrollment lifecycle service and define a shared serialization record/protocol used by both lifecycle mutations and Gradebook operations.
4. Add replica-set integration tests for competing enrollment withdrawal/archive and score/submission transactions, including the winning-order outcomes and atomic audit evidence.
5. Keep DOC-056 Assessment and Examination Management and DOC-057 Grading, Results, and Transcripts at FOUNDATION ONLY until their full module acceptance criteria are met.

## Repository and module status

The merge changes a cross-cutting data-access consistency foundation, not a completed functional module. Canonical accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0% complete)**. TOOL-001 remains VERIFIED CLOSED. WEB-001, PWA-001, OFFLINE-001, DEVICE-001, production-like MongoDB topology/load, enrollment lifecycle coordination, operational backup/restore and production/institution acceptance remain open.

## Verification

Exact-head CI passed both standard verification and the three-member MongoDB replica-set integration job. This establishes the repository's configured CI gates for this commit; it is not a live production deployment or institution acceptance result.
