# Phase 53 — Active Grading Scheme Mapping in Course Results

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#121](https://github.com/helloinnovators4/ulms/pull/121) merged as `fba748c3d12ed1534b216cbb55be3d8645f30142`. CI runs [46378489706](https://github.com/helloinnovators4/ulms/actions/runs/46378489706) and [46378497731](https://github.com/helloinnovators4/ulms/actions/runs/46378497731) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 48 weighted results, Phase 50 versioned grading schemes and Phase 52 transactional lifecycle.

## Objective

When an institution has explicitly activated a grading scheme for a course offering, map calculated weighted percentages to that scheme's grade band and grade-point value. Never hard-code a default institutional scale.

## Implemented foundation

- Resolve the active grading scheme inside the verified tenant and course-offering scope.
- Validate stored active grade-band configuration before using it.
- Select the highest minimum-percentage threshold not exceeding each weighted result.
- Return the active grading-scheme ID, version and name alongside mapped grade and grade-point values.
- Continue returning percentage-only results when no active grading scheme exists; explicitly return a null scheme reference and no invented letter grade or point.
- Validate and display the optional grade/grade-point mapping in the approved Academic Gradebook workspace.
- Add service and UI regression tests for mapped results and active-scheme provenance.

## Calculation

For weighted percentage (p), select the grade band (b) with the greatest `minimumPercentage` such that `b.minimumPercentage <= p`. The response identifies the exact active scheme version used.

## Explicitly outstanding

This endpoint remains a live calculation/preview, not an immutable official result record. Persisted calculation snapshots, academic-period applicability, credits, GPA/CGPA, classification, appeals/resits, student identity projection, student-facing release and transcripts remain separate increments. DOC-056/DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
