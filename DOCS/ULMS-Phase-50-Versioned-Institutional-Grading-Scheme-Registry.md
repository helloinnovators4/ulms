# Phase 50 — Versioned Institutional Grading Scheme Registry

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#115](https://github.com/helloinnovators4/ulms/pull/115) merged as `6f617c629e2bd05d8910072c740177daf752c1fb`. CI run [46376197059](https://github.com/helloinnovators4/ulms/actions/runs/46376197059) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phases 43–49 tenant-scoped gradebook, moderation/publication and weighted course-results foundation.

## Objective

Introduce a tenant-scoped, course-offering-bound, versioned registry for institution-defined grading scales. Percentage results must not be assigned letter grades or grade points using undocumented or hard-coded assumptions.

## Implemented foundation

- Read and create grading-scheme versions under separate deny-by-default authorization actions.
- Persist each version as an immutable DRAFT record; there are no update/delete operations.
- Validate 2–20 grade bands, unique labels and thresholds, threshold range 0–100, grade-point range 0–10, sorted thresholds and a first threshold of exactly zero.
- Allocate the next course-offering version and enforce a tenant/course/version unique MongoDB index; concurrent duplicate version creation returns a conflict requiring retry.
- Strict MongoDB-native schema validation, tenant-scoped indexes and migration history.
- Audit successful reads and creation.
- No default institutional scale is seeded.

## API

- `GET /api/academic/gradebook/offerings/{courseOfferingId}/grading-schemes`
- `POST /api/academic/gradebook/offerings/{courseOfferingId}/grading-schemes`

Create body: `{ "name": "...", "bands": [{ "grade": "F", "minimumPercentage": 0, "gradePoint": 0 }, { "grade": "A", "minimumPercentage": 80, "gradePoint": 4 }] }`

## Explicitly outstanding

Schemes are DRAFT only in this increment. Activation, retirement, effective academic-period scoping, mapping calculated results to grades, GPA/CGPA, transcripts, appeals and student identity projection remain future increments. DOC-056 and DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
