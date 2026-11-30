# Phase 58 — Immutable Student Provenance in Academic Result Snapshots

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#131](https://github.com/helloinnovators4/ulms/pull/131) merged as `5d6c0a3280633aeb774c37cb724e30b4c02c200f`; CI runs [46385248137](https://github.com/helloinnovators4/ulms/actions/runs/46385248137) and [46385240491](https://github.com/helloinnovators4/ulms/actions/runs/46385240491) passed all required gates.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 56 trusted student resource projection and Phase 54 append-only course-result snapshots.

## Objective

Preserve the trusted student-resource association that existed when an academic result snapshot was created. Historical records must not be reconstructed by joining mutable current enrolment links, and internal identity keys must not leak through the ordinary course-results snapshot API.

## Implemented foundation

- Extend the strict MongoDB snapshot validator additively with an optional student-resource UUID on each enrolment result item.
- Preserve compatibility with historical snapshots that predate trusted student identity; no backfill or guessed identity is performed.
- When a snapshot is created, capture a student-resource ID only when the linked resource is verified as an active student in the same tenant.
- Include the optional provenance key in the SHA-256 snapshot source hash so the association is integrity-protected and immutable with the result record.
- Keep this internal key out of both snapshot-create and snapshot-history API responses.
- Keep normal weighted-results responses unchanged; identity is captured only by the snapshot-creation path.
- Extend the migration runner and test strict migration upgrade, idempotency, and fail-closed handling of unexpected validators.
- Add service regression coverage for trusted capture and response non-disclosure.

## Explicit boundaries

This does not implement student account linking, student self-service authorization, programme/period/credit metadata, GPA/CGPA, transcripts, appeals/resits or result-release policy. Existing snapshots without a trusted student link remain unlinked. DOC-052 and DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
