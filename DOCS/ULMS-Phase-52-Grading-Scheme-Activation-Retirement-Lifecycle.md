# Phase 52 — Grading Scheme Activation and Retirement Lifecycle

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#119](https://github.com/helloinnovators4/ulms/pull/119) merged as `bd3cf3c6ddeabce9229b1d78b084444843badc3d`. CI runs [46377691594](https://github.com/helloinnovators4/ulms/actions/runs/46377691594) and [46377698600](https://github.com/helloinnovators4/ulms/actions/runs/46377698600) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 50 versioned grading schemes and Phase 51 grading-scheme workspace UI.

## Objective

Provide an auditable lifecycle for institution-defined grading-scheme versions. A course offering may have at most one active grading scheme. Activating a new version atomically retires the previous active version and activates the selected draft.

## Implemented foundation

- Add separate permission-controlled activate and retire actions.
- Activate only a DRAFT version belonging to the authorized course offering.
- Use a MongoDB transaction to retire any previous ACTIVE version and activate the selected DRAFT version together; transaction failure commits neither change.
- Add a tenant/course unique partial index enforcing at most one ACTIVE version even under concurrent activation attempts.
- Retire only ACTIVE versions; retired versions cannot be edited or silently reactivated.
- Preserve actor and timestamp attribution for activation and retirement.
- Extend strict MongoDB validation through an idempotent versioned migration.
- Audit successful lifecycle actions.
- Update the existing workspace to show DRAFT/ACTIVE/RETIRED states and expose activation/retirement actions through the API.

## API

- `POST /api/academic/gradebook/offerings/{courseOfferingId}/grading-schemes/{gradingSchemeId}/activate`
- `POST /api/academic/gradebook/offerings/{courseOfferingId}/grading-schemes/{gradingSchemeId}/retire`

## Explicitly outstanding

Effective academic-period rules, mapping weighted percentages to the active grade bands, reproducible grade calculation snapshots, GPA/CGPA, student identity projection, student-facing results and transcript issuance remain separate increments. DOC-056 and DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
