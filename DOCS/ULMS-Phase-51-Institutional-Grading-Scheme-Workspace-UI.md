# Phase 51 — Institutional Grading Scheme Workspace UI

**Status:** IMPLEMENTED UI FOUNDATION — MERGED. PR [#117](https://github.com/helloinnovators4/ulms/pull/117) merged as `4acc9f8022543e70e7309d9e719c08c3f8fe28d1`. CI run [46376775608](https://github.com/helloinnovators4/ulms/actions/runs/46376775608) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 50 tenant-scoped immutable grading-scheme registry.

## Objective

Expose the versioned institutional grading-scheme API in the existing Academic Gradebook workspace without introducing a competing visual design or implying that a draft scale is active.

## Implemented interface responsibilities

- Load up to 100 grading-scheme versions for the verified tenant and course offering.
- Validate response identifiers, version, status and grade-band values before rendering.
- Display scheme version, DRAFT state and each grade band's threshold and grade-point value.
- Create a new immutable draft version using an explicitly entered name and grade-band definition.
- Validate JSON input client-side for 2–20 bands, unique labels, ascending thresholds starting at zero, bounded percentages and grade points.
- Preserve OIDC bearer token and tenant context on every request.
- Clear previously loaded grading-scheme data when tenant or course context changes.
- Display invalid-response and authorization-denied feedback.
- Add component tests for loading and creating a scheme.

## Design and governance constraints

The UI reuses the approved ULMS Academic Gradebook workspace, panels, headings, tables, status labels and responsive controls. It does not seed a default grading scale. Every created scheme is labelled DRAFT; this UI does not activate, retire or apply a scheme to results.

## Explicitly outstanding

Activation/retirement lifecycle, academic-period effectiveness, grade-band mapping of published weighted results, GPA/CGPA, student identity projection, student-facing results and transcript issuance remain separate increments. DOC-056/DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
