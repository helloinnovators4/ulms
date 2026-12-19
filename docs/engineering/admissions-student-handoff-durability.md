# Admissions student hand-off durability

Date: 2026-12-19

## Scope

This increment makes the accepted-admission to student-record hand-off observable after a browser refresh and across authenticated sessions. The original and development repositories retain their distinct MongoDB document models and tenant-context implementations.

## Runtime contract

- Student provisioning remains a separate, explicitly authorized operation; accepting an application does not silently grant a student role or create a login.
- The provisioning operation requires an accepted application, a canonical optimistic-concurrency version, an active student membership in the same tenant, and an active academic programme.
- Student record creation, active student identity-link creation, the `admissions.application.student.provisioned` outbox event, and the application's persisted hand-off marker are written in one MongoDB transaction.
- The application stores an internal `provisionedStudentResourceId` and `studentProvisionedAt` marker. The application projection exposes only `studentProvisioned: true`, not the internal resource identifier.
- Existing links are reconciled idempotently. Multiple active links, invalid markers, missing links for a marked application, mismatched programme links, and inconsistent identity data fail closed for manual reconciliation.
- The applicant and reviewer workspaces render the server-reported state. The reviewer refreshes the API view after provisioning before reporting the refreshed queue as verified.
- Tenant and session transitions invalidate in-flight mutations and clear tenant-bound records and references.
- Identity-provider account creation/role grants and course enrolment remain separate lifecycle gates.

## Repository commits

- Original `helloinnovators4/ulms`: `a8106c09ea38e37b7d383d4ea1c1e78972b8c641` (runtime and contract changes).
- Development `developulms/ulms`: `3a5a2894edc6090c31d14e2b7b180f98c5b64511` (runtime and contract changes).
- Development test expectation updates: `5afe520d40488e368a0da2d0f9a3f0c5e8ba5ca9` and `aa6744a53fd7562ccecfb0815e8312b5c8588608`.

## Verification status

- Original runtime commit: ULMS CI (including the three-member MongoDB replica-set job), CodeQL, repository governance and dependency audit completed successfully.
- Development runtime commit: CodeQL, repository governance and API container-image workflow completed successfully. Its first ULMS CI run exposed three stale source-regex assertions in the admissions UI tests (551 passed, 3 failed); the assertions were updated to test the persisted server-reported state. A subsequent CI run is required to verify the corrected test suite.
- This is not live authenticated deployment acceptance. It does not prove identity-provider integration, course enrolment, the full student lifecycle, or completion of any whole-project module.

## Remaining acceptance

- Add/execute service-level MongoDB replica-set tests for first provisioning, idempotent retry, conflicting existing links, marker corruption, missing linked student, duplicate active links, cross-tenant membership, concurrent provisioning and transaction rollback.
- Exercise applicant, reviewer, registrar and identity-administrator roles through the authenticated UI/API lifecycle.
- Verify outbox delivery, consumer idempotency, audit evidence and failure recovery in a deployed environment.
- Update the 91-module register only when the relevant acceptance evidence exists.
