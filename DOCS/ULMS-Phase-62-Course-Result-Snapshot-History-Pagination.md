# Phase 62 — Course Result Snapshot History Pagination

**Status:** MERGED — PR [#142](https://github.com/helloinnovators4/ulms/pull/142), merge commit `3bdf7c8a4f6e1534ce01c50d0b265beb90f1e6f7`. Both latest-head verification runs [46416933159](https://github.com/helloinnovators4/ulms/actions/runs/46416933159) and [46416919514](https://github.com/helloinnovators4/ulms/actions/runs/46416919514) passed dependency installation, docs:check, lint, typecheck, tests and production build.
**Delivery mapping:** DOC-057 Grading, Results, and Transcripts; supporting foundation DOC-056 Assessment and Examination Management.
**Module accounting:** No module is promoted to COMPLETE. DOC-056 and DOC-057 remain FOUNDATION ONLY; the verified module tally remains 0 complete, 7 foundation-only and 25 not started (32 total).

## Objective

Remove the fixed first-50 snapshot history ceiling while preserving tenant/course authorization, immutable snapshot integrity verification, deterministic ordering, bounded reads and audit evidence.

## API behavior

- Extend `GET /api/academic/gradebook/offerings/:courseOfferingId/results/snapshots` with an optional `cursor` query parameter.
- Preserve the existing first-page route and 50-snapshot page size.
- Fetch at most 51 documents to determine whether another page exists; return no more than 50.
- Use deterministic descending keyset ordering by `createdAt` and `snapshotId`, matching the existing tenant/course/history compound index.
- Resolve a supplied cursor only in the current tenant-scoped snapshot collection and for the authorized course offering.
- Verify cursor-anchor SHA-256 integrity before using its ordering fields. Reject malformed/non-string, expired, cross-course or cross-tenant cursors; never silently restart at page one. Replaying a valid cursor is stateless and returns the same continuation window; the client prevents duplicate in-flight requests and deduplicates displayed snapshot IDs.
- Return `hasMore` and `nextCursor`; the cursor is the final snapshot ID in the current page when another page exists, otherwise null.
- Verify the integrity hash of every returned snapshot and preserve the existing public projection that excludes internal student-resource provenance.
- Retain the dedicated `academic.gradebook.course-results.snapshot.read` authorization and tenant audit event for every page read.

## Workspace behavior

- Add a “Load more result snapshots” action only when validated response metadata indicates another page and a valid cursor.
- Append subsequent snapshots without duplicating already displayed snapshot IDs.
- Continue sending the verified OIDC bearer token and selected tenant context.
- Clear snapshot history and continuation state when tenant or course-offering selection changes.
- Validate page size, offering identity, snapshot identity, duplicate IDs, cursor format and cursor/last-row consistency.

## Verification scope

- Service tests cover course-scoped cursor anchor resolution, deterministic keyset filters, malformed/non-string/expired cursor rejection, integrity verification and the 50/51 page boundary.
- Workspace tests cover continuation URL/cursor propagation, append behavior and terminal-page handling.
- Required CI gates remain dependency installation, docs:check, lint, typecheck, tests and production build.

## Explicit boundaries

This is a staff-facing snapshot-history continuation only. It does not implement transcript generation, student self-service, GPA/CGPA, academic programme/period credit calculations, resits, appeals or complete student-record lifecycle. DOC-056 and DOC-057 remain foundation-only; no production readiness claim is made.
