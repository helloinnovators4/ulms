# Phase 68 — Student Released-Result History Read Model

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#158](https://github.com/helloinnovators4/ulms/pull/158) merged as `85a9567bc815e1700befa0b969f868d4907078e9`. Exact-head CI runs [46438140891](https://github.com/helloinnovators4/ulms/actions/runs/46438140891) and [46438155666](https://github.com/helloinnovators4/ulms/actions/runs/46438155666) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 56 trusted student resource projection, Phase 58 immutable student provenance, Phase 59 staff-authorized student result history, and Phase 63 institutional result-release governance.

## Objective

Provide an additional staff-authorized academic-record read that returns only the student's currently effective, institutionally released course-result snapshots. The existing staff history endpoint remains unchanged and continues to serve its established purpose. This increment does not enable student self-service or transcript issuance.

## Implemented scope

- Add `GET /academic/gradebook/students/{studentResourceId}/released-result-history`.
- Add a staff-facing released-results panel to the approved Gradebook workspace, with validated response handling, cursor continuation, and state clearing when tenant/student scope changes.
- Require the dedicated deny-by-default authorization action `academic.records.student-released-results.read` against an active student resource in the verified tenant.
- Query only immutable snapshots containing the requested trusted student-resource provenance.
- Verify each snapshot's SHA-256 source hash before using it.
- Resolve the current tenant-scoped release-state pointer for each course offering. Return a snapshot only when the pointer is RELEASED and names that exact snapshot and source hash.
- Suppress results when the effective state is REVOKED or when a different snapshot has superseded the candidate.
- Verify the exact current release event's tenant, course, snapshot, source hash, event type and integrity hash before exposing any result.
- Return only the requested student's result rows; omit internal student-resource IDs and peer rows.
- Preserve deterministic keyset pagination with a 100-snapshot scan page, integrity-verified cursor anchors, and explicit continuation metadata.
- Audit successful reads; authorization denial/failure remains handled by the established student-resource authorization path.
- Fail closed on malformed state, missing/mismatched event evidence, or invalid integrity rather than showing uncertain academic data.

## API contract

`GET /api/academic/gradebook/students/{studentResourceId}/released-result-history`

Optional query parameter: `cursor` (UUID snapshot ID from the previous page).

Response fields: `items`, `limit` (100), `hasMore`, and `nextCursor`. Each returned item contains snapshot/course identifiers, assessment and grading-scheme provenance, only the requested student's result rows, source hash, and current release event ID/version/time. A page may contain fewer than 100 returned items because the page boundary is over the student's candidate snapshot history; unreleased, revoked, and superseded snapshots are deliberately omitted.

## Security and privacy invariants

1. Tenant, actor and membership context are taken only from the verified request context.
2. Student resource authorization is separate from course-offering staff authorization and uses a dedicated permission.
3. No identity is inferred from email, display name, student number, or OIDC subject.
4. Only immutable snapshots with a trusted student-resource link are considered; legacy snapshots without that provenance are not guessed or backfilled.
5. A snapshot is not student-visible merely because it exists, was calculated, or was created. It must be the exact current effective institutional release.
6. Revoked and superseded snapshots are not returned as current released results.
7. Peer student rows and internal student-resource IDs are never included in the response.
8. Any unverifiable release pointer or event causes a fail-closed service error.
9. This API is staff-authorized academic-record access, not an authenticated student's self-service endpoint. Account-to-student linking and proofing remain explicit prerequisites for student self-service.

## Tests

Regression coverage includes a valid current release, peer-row and internal-ID exclusion, revoked-state suppression, fail-closed behavior when the current release event does not match its immutable snapshot, validated UI loading and pagination, and rejection of stale UI responses after tenant changes. Exact-head CI runs [46438140891](https://github.com/helloinnovators4/ulms/actions/runs/46438140891) and [46438155666](https://github.com/helloinnovators4/ulms/actions/runs/46438155666) passed dependency installation, `docs:check`, lint, typecheck, tests and production build. PR [#158](https://github.com/helloinnovators4/ulms/pull/158) merged as `85a9567bc815e1700befa0b969f868d4907078e9`.

## Explicitly outstanding

Student account linking/proofing and a student-principal authorization model, student-facing UI, release notification/acknowledgement policy, programme and academic-period aggregation, credits/GPA/CGPA, transcript templates and issuance governance, appeals/resits, retention policy, and institutional end-to-end acceptance remain outstanding. DOC-052 and DOC-057 remain FOUNDATION ONLY. Module accounting is unchanged: 32 total, 0 complete, 7 foundation-only, 25 not started.
