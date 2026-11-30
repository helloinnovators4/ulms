# Phase 59 — Student Academic Result History API

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#133](https://github.com/helloinnovators4/ulms/pull/133) merged as `eb0245c3fe7d2082c4ff8d6283d5d7d02fe46301`; CI runs [46386366318](https://github.com/helloinnovators4/ulms/actions/runs/46386366318) and [46386357911](https://github.com/helloinnovators4/ulms/actions/runs/46386357911) passed all required gates.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 56 trusted student resource projection, Phase 58 immutable student provenance, and Phase 54 integrity-protected result snapshots.

## Objective

Provide an authorized staff-facing academic-history read across immutable course-result snapshots, without reconstructing historic student associations from mutable enrolment records or disclosing other students' results.

## Implemented foundation

- Add a dedicated student-resource authorization path requiring an active, trusted student record and the separate academic.records.student-result-history.read permission.
- Read only tenant-scoped snapshots containing the requested student-resource provenance.
- Verify each snapshot's SHA-256 integrity before returning any result.
- Filter each snapshot to result rows linked to the requested student; never return peer students' result rows or the internal student-resource ID.
- Bound reads to 100 snapshots and report hasMore when additional records exist.
- Add a tenant-scoped multikey history index over student-resource provenance and snapshot chronology.
- Audit successful history reads and denied/failed authorization outcomes.
- Add migration-runner, index, authorization, privacy-isolation and integrity regression tests.

## Explicit boundaries

This is an authorized staff-facing history API foundation, not a student self-service feature. Student-account linking, self-service identity proof, result-release/consent policy, programme/period/credit metadata, GPA/CGPA, official transcript issuance, appeals/resits and retention workflows remain outstanding. Historical snapshots created before Phase 58 do not have a trusted student link and are not guessed or backfilled. DOC-052 and DOC-057 remain FOUNDATION ONLY.

## API

- GET /api/academic/gradebook/students/{studentResourceId}/result-history
- Maximum 100 snapshots per response; hasMore indicates additional history.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
