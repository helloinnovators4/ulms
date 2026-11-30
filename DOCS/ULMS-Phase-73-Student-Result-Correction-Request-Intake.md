# Phase 73 — Student Result-Correction Request Intake

**Status:** IMPLEMENTATION IN PROGRESS — branch `phase-73-student-result-correction-intake`; not merged.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phases 68–72, especially membership-bound student identity, effective released-result integrity and student self-service authorization.

## Objective

Provide a safe student-initiated route to raise a query, marking review or record-correction request against the student's currently effective institutionally released result. This intake must not edit assessments, result snapshots, grades, release events or academic records.

## Implemented in this branch

- Adds additive schema migration `202611300011` for tenant-scoped `tenant_student_result_correction_requests` storage.
- Applies a strict MongoDB document validator and unique indexes for request identifiers and per-student idempotency keys, plus a bounded staff-queue index.
- Registers the migration with the versioned schema migration runner.
- Adds authenticated `POST /academic/gradebook/me/result-correction-requests`.
- Resolves the student only through the verified actor + active tenant membership + exactly one ACTIVE identity link; no caller-supplied student identifier is accepted.
- Requires the `student` role and separate deny-by-default policy action `academic.records.student-result-correction-request.self.create`.
- Accepts only `RESULT_QUERY`, `MARKING_REVIEW` and `RECORD_CORRECTION`; statement is required and bounded to 4,000 characters; request and idempotency identifiers are UUIDs.
- Requires the referenced snapshot to belong to the resolved student and course offering, verifies its content hash, verifies the current release-state points to that exact snapshot/hash, and verifies the matching RELEASE/SUPERSEDE event integrity. Revoked, superseded, unpublished, peer-owned, or invalid results cannot be used as the request target.
- Persists only an immutable `SUBMITTED` intake record. Identical idempotent retries return the existing request; reuse of a key for different content conflicts.
- Writes tenant audit evidence and attempts exact-record rollback if audit persistence fails.
- Returns a privacy-minimized response without student identity, statement, or other internal attributes.

## Deliberately not assumed

The intake does not invent institutional appeal deadlines, assigned offices, fee/hold effects, evidence types, decision authorities, approval separation, notification channels, retention periods or outcomes. Those require institution-approved policy and later workflow increments. No automatic deadline is calculated and no decision is implied by `SUBMITTED`.

## Remaining scope

1. Authorized staff queue and case workspace, including tenant/course/office scoping and bounded continuation.
2. Institution-configured deadline/eligibility policy, including approved calendars, time zones, exceptions and late-submission treatment.
3. Evidence attachment handling with malware scanning, access controls, retention and audit.
4. Triage, assignment, reassignment and separation-of-duties controls.
5. Immutable decision history for approve/reject/withdraw/close and reasoned outcomes.
6. Approved correction outcomes must flow through governed assessment moderation, snapshot supersession and institutional release; never mutate a previously released snapshot in place.
7. Student status tracking, acknowledgements and institution-approved notifications.
8. Browser-level student/staff UX, accessibility and institutional user acceptance.
9. MongoDB replica-set concurrency, unique-index, migration, transaction and audit-failure integration acceptance.

## Authorization and operational prerequisites

The tenant policy catalogue must explicitly provision and test `academic.records.student-result-correction-request.self.create` for the intended student role and student resource type. The default authorization provider grants nothing; this route must remain denied until an institution provisions the policy. No policy is seeded automatically.

## Module accounting

| Measure | Count |
|---|---:|
| Specified functional/platform modules | 32 |
| Complete modules | 0 |
| Foundation-only modules | 7 |
| Not started | 25 |
| Outstanding to complete | 32 |

This phase adds an academic-support intake foundation only. DOC-052 and DOC-057 remain FOUNDATION ONLY; module counts do not change. CI success does not establish institution-specific policy approval, live replica-set acceptance or production readiness.
