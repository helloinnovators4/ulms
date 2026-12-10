# Phase 88 — Gradebook Assessment Lifecycle Audit Atomicity

**Status:** merged through PR [#235](https://github.com/helloinnovators4/ulms/pull/235) as `24e4fe4c5888db31e24b477335602ba85d82ef5e`. The final PR head `22538e58295692d5ce8bbde8e4bd4e3468c8644c` passed docs, lint, typecheck, tests, build and the three-member MongoDB replica-set transactional audit rollback job; post-merge main CI also passed.
**Baseline:** main after Phase 87 merge `bc99088707bfc5da5392f27c8263b141c1fbd03f`.
**Scope:** assessment creation, opening, moderation, reopening after rejection, and publication.

## Finding

The Gradebook score-save and assessment-submission paths already execute business writes and SUCCESS audit inserts in one MongoDB transaction. Several adjacent assessment lifecycle operations previously performed a state write followed by an independent audit append. If the audit append failed, the business transition could persist without its corresponding SUCCESS evidence.

## Change

The Phase 88 implementation candidate moves the following paired operations into `MongoDatabaseService.withTenantTransaction`:

- Create draft assessment: bounded weight-total read, insert, and SUCCESS audit.
- Open draft assessment: state/weight reads, conditional DRAFT-to-OPEN update, and SUCCESS audit.
- Moderate submitted assessment: submitted-state read, independent-moderator check, conditional APPROVED/REJECTED update, and SUCCESS audit.
- Reopen rejected assessment: conditional REJECTED-to-OPEN update, clearing prior submission/moderation attribution, and SUCCESS audit.
- Publish approved assessment: independent moderation provenance read, conditional APPROVED-to-PUBLISHED update, and SUCCESS audit.

All participating collection operations receive the same ClientSession as the audit append. Existing authorization, state preconditions, conditional updates, bounds, and public response shapes are retained.

## Verification added

Unit tests assert session propagation for the paired state/audit writes and inject audit persistence failure for each of the five transitions. The failure must escape the transaction callback so MongoDB aborts the business mutation together with the audit insert.

The repository CI must pass standard verification and the three-member MongoDB replica-set integration job on the exact PR head. The replica-set job validates the repository's configured transaction/audit acceptance suite; this phase does not claim production topology, load, or institutional acceptance.

## Explicit scope limits

- Grading-scheme creation/retirement and course-result snapshot workflows are not changed by this increment; they require a separate transaction-boundary review.
- Read-operation audit events are not business-state mutations and are not moved into read transactions here.
- This change does not close enrollment lifecycle races, identity proofing, result release policy, or any production-readiness gate.
- No functional module is marked complete from this cross-cutting hardening increment.

## Module and platform status

Module accounting remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. DOC-056 and DOC-057 remain FOUNDATION ONLY. WEB-001, PWA-001, OFFLINE-001, DEVICE-001, production topology/load, backup/restore rehearsal, operational readiness, and institutional acceptance remain open.
