# Phase 49 — Weighted Course Results Workspace UI

**Status:** IMPLEMENTED UI FOUNDATION — MERGED. PR [#113](https://github.com/helloinnovators4/ulms/pull/113) merged as `e89355ef447dccc321c23cbbba09183417823854`. CI runs [46374934803](https://github.com/helloinnovators4/ulms/actions/runs/46374934803) and [46374942087](https://github.com/helloinnovators4/ulms/actions/runs/46374942087) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 48 weighted course-results calculation API and the authenticated Academic Gradebook workspace.

## Objective

Expose the server-calculated weighted course results through the approved Academic Gradebook workspace while preserving tenant scope, authorization, privacy and the established ULMS visual language.

## Delivered interface responsibilities

- Add a Calculate weighted course results action to the course-offering workspace.
- Send the verified OIDC bearer token and selected tenant context to the Phase 48 API.
- Validate the response shape, requested course-offering identifier, bounded assessment count, bounded enrolment rows, UUID enrolment IDs and percentages in the 0–100 range.
- Display weighted percentages in a responsive results table with enrolment identifiers only.
- Show explicit loading, success, empty, invalid-response, authorization-denied and service-unavailable states.
- Clear previously displayed results when the tenant or course-offering context changes or a new calculation begins.
- Keep the server authoritative for policy decisions, assessment publication state, weight totals, score coverage and calculation.
- Add component tests for successful result rendering and denied access.

## Privacy and design constraints

The current trusted institutional resource registry does not provide an approved student display-name/student-number projection. The UI therefore displays enrolment IDs only and must not infer student identity. The screen follows the approved ULMS workspace panels, heading hierarchy, result table and responsive interaction patterns.

## Explicitly outstanding

This is a staff-facing result-calculation UI foundation. It does not create student-facing result access, transcripts, grading bands, GPA/CGPA, resits, appeals or complete academic records. Student-facing access requires a separately verified actor-to-enrolment relationship and explicit authorization policy. DOC-056 and DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
