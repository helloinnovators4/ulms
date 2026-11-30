# Phase 54 — Immutable Academic Course Result Snapshots

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#123](https://github.com/helloinnovators4/ulms/pull/123) merged as `c9c0b229709a26284fec52e32a760a109d638a0d`. CI runs [46379238342](https://github.com/helloinnovators4/ulms/actions/runs/46379238342) and [46379248450](https://github.com/helloinnovators4/ulms/actions/runs/46379248450) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 53 active grading-scheme result mapping.

## Objective

Preserve an immutable, auditable record of a calculated course result so later grading-scheme changes do not silently rewrite previously calculated results.

## Implemented foundation

- Add a permission-controlled snapshot creation endpoint and a separately permission-controlled snapshot history endpoint.
- Snapshot the exact published assessment identifiers/count, enrolment result rows, active grading-scheme identifier/version/name and complete grade-band definition used at calculation time.
- Preserve weighted percentages, grade and grade-point outputs; if no scheme is active, store a null scheme reference and percentage-only results.
- Store actor, creation time, tenant/course scope and a SHA-256 source integrity hash.
- Verify snapshot integrity before returning historical snapshots.
- Bound snapshots to 200 published assessments and 200 active enrolments; list at most 50 snapshots.
- Use strict MongoDB schema validation, tenant-scoped unique identifiers and chronological history indexes.
- Expose no update or delete API; snapshots are append-only.
- Add service and migration regression tests.

## API

- `POST /api/academic/gradebook/offerings/{courseOfferingId}/results/snapshots`
- `GET /api/academic/gradebook/offerings/{courseOfferingId}/results/snapshots`

## Explicitly outstanding

This is a course-level result snapshot, not a student transcript or complete academic record. Student identity resolution, programme/academic-period GPA and CGPA rules, credits, classification, appeals/resits and student-facing release remain separate increments. DOC-056/DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
