# Phase 48 — Weighted Course Results Calculation API

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#111](https://github.com/helloinnovators4/ulms/pull/111) merged as `d9cf9885b342505a78166ca77c9fe3e37090418e`. CI run [46374288173](https://github.com/helloinnovators4/ulms/actions/runs/46374288173) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phases 43–47 tenant-scoped gradebook, trusted roster, independent moderation and publication.

## Objective

Provide an auditable, tenant-scoped course result calculation from published assessments without exposing student identity attributes that are not present in the trusted institutional resource registry.

## Delivered scope

- Add `GET /api/academic/gradebook/offerings/{courseOfferingId}/results`.
- Require the distinct `academic.gradebook.course-results.read` authorization action against the trusted course offering.
- Calculate each active enrolment's weighted percentage from published assessment scores, normalizing each score against its assessment maximum and applying the configured assessment weight.
- Require published assessment weights to total exactly 100 percent.
- Require every published assessment to contain exactly one valid score for every active enrolment; reject roster drift, missing/extra entries, invalid scores and out-of-range values.
- Bound published assessments, roster entries and returned results to 200.
- Return enrolment identifiers and weighted percentages only; do not infer or expose student names or numbers.
- Record a tenant audit event with request correlation after successful calculation.
- Add regression tests for correct calculation, incomplete weights and incomplete score coverage.

## Calculation

For enrolment (e):

`weightedPercentage(e) = Σ((score(e,a) / maxScore(a)) × weightPercentage(a))`

Only PUBLISHED assessments contribute. Results are rounded to two decimal places after summation.

## Security and integrity

Tenant scope comes from the established tenant request context. The course offering is resolved through the trusted institutional resource registry. Authorization is deny-by-default. Published score coverage is checked against the current active roster on each calculation. The endpoint returns no direct personal identifiers.

## Explicitly outstanding

This API does not issue transcripts, assign institutional grading bands, calculate GPA/CGPA, support resits/appeals, expose student-facing results, or complete DOC-057. Student identity mapping and student-facing authorization require a separately verified institutional relationship and policy design. DOC-056 and DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
