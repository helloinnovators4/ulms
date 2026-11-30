# Phase 61 — Student Academic History Cursor Pagination

**Status:** IMPLEMENTED — MERGED. PR [#137](https://github.com/helloinnovators4/ulms/pull/137) merged as `81ff9419576997dc19f7785fb2b5c54c343c5e4f`; CI runs [46409296393](https://github.com/helloinnovators4/ulms/actions/runs/46409296393) and [46409306813](https://github.com/helloinnovators4/ulms/actions/runs/46409306813) passed all six required gates. Follow-up hardening PR [#139](https://github.com/helloinnovators4/ulms/pull/139) merged as `69cbec5f8923b9c9d4f9443203e4577c8d3ffada`; CI run [46410190961](https://github.com/helloinnovators4/ulms/actions/runs/46410190961) passed all six gates, including strict rejection of non-string/repeated cursor query values and explicit 100/101 page-boundary coverage.
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.
**Module accounting:** No module is promoted to COMPLETE. DOC-052 and DOC-057 remain FOUNDATION ONLY; the verified module tally remains 0 complete, 7 foundation-only and 25 not started (32 total).

## Objective

Remove the hard stop at the first 100 student academic-history snapshots while retaining stable ordering, tenant isolation, separate student-history authorization, integrity verification, privacy-minimised responses and auditable reads.

## API behavior

- Extend `GET /api/academic/gradebook/students/:studentResourceId/result-history` with an optional `cursor` query parameter.
- Preserve the existing first-page behavior and 100-record page bound.
- Fetch at most 101 rows to determine whether another page exists; return no more than 100 snapshots.
- Use deterministic descending keyset ordering by `createdAt` and `snapshotId`, matching the existing tenant/student compound index.
- Resolve a supplied cursor only inside the current tenant-scoped snapshot collection and only when its anchor contains the requested student identity; reject non-string/repeated query values rather than coercing them.
- Verify the cursor anchor's SHA-256 integrity before using its ordering fields. Reject malformed, missing, expired, cross-student or cross-tenant cursors; never silently restart at page one.
- Return `hasMore` and `nextCursor`; the cursor is the final snapshot ID in the current page when another page exists, otherwise null.
- Keep student identity projection private: result rows omit internal student-resource IDs and peer-student results.
- Retain the dedicated `academic.records.student-result-history.read` authorization and tenant audit event for each page read.

## Workspace behavior

- Add a “Load more academic history” action only when the validated response indicates another page and provides a valid cursor.
- Append subsequent snapshots without duplicating already displayed snapshot IDs.
- Continue sending the verified OIDC bearer token and selected tenant context.
- Clear loaded history and cursor state when the tenant or student selection changes.
- Reject inconsistent pagination metadata, malformed cursors, duplicate snapshots and unexpected identity fields.

## Verification scope

- Service tests cover cursor anchor scoping, deterministic keyset filter construction, malformed/expired cursor rejection and integrity verification.
- Workspace tests cover continuation requests, cursor propagation, page append behavior and terminal-page handling.
- Required repository CI gates remain dependency installation, docs:check, lint, typecheck, tests and production build.

## Explicit boundaries

This is a staff-facing continuation workflow only. It does not enable student self-service, result publication/release, transcript issuance, GPA/CGPA, appeals, resits or full student-record lifecycle. A green CI run does not complete DOC-052 or DOC-057, and no production readiness claim is made.
