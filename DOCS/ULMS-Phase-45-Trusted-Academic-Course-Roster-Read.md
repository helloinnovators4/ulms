# Phase 45 — Trusted Academic Course Roster Read

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#104](https://github.com/helloinnovators4/ulms/pull/104) merged as `5f78026989f8f21efb0c66ab42d44ae121a019a1`. CI run [46368723831](https://github.com/helloinnovators4/ulms/actions/runs/46368723831) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management and DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 43 tenant-scoped gradebook API and Phase 44 authenticated academic workspace UI.

## Objective

Remove manual enrolment-ID entry from the grade-entry workflow by providing a bounded, tenant-scoped, permission-checked roster of active enrolments linked to the requested course offering.

## Delivered scope

- Add a bounded resource-registry query for active enrolments belonging to one trusted parent course offering.
- Derive tenant scope exclusively from the established TenantRequestContext through TenantScopedCollection.
- Restrict the listing helper to enrolment resources, a valid UUID parent offering, and a maximum page size of 200.
- Return only enrolment identifiers; do not expose unrelated institutional registry attributes or student personal information.
- Require the separate academic.gradebook.roster.read policy action against the trusted course-offering resource.
- Audit successful roster reads with request correlation and fail closed if audit persistence fails.
- Add an API route at GET /api/academic/gradebook/offerings/{courseOfferingId}/enrollments.
- Add additive index migration 202611300002 for tenant, resource type, active status, parent offering and stable resource-ID roster lookup.
- Update the academic workspace to load the active roster, select an enrolment for the currently selected OPEN assessment, and submit draft marks without manual identifier transcription.
- Add service, migration-runner, migration and UI regression coverage.

## Interface responsibilities

The Academic Gradebook workspace now has an Active course roster panel. It displays verified enrolment identifiers, a bounded count, a Load roster action, and a Select for draft score action when an OPEN assessment is selected. Roster loading has distinct busy, empty, denied, unavailable and success states. The enrolment ID is read-only in the score-entry form after selection.

## Verification

CI passed all six repository gates: dependency installation, docs:check, lint, typecheck, tests and production build. Service, migration-runner, migration and UI tests passed.

## Privacy and scope boundary

The current institutional resource registry contains no approved student display-name or student-number attributes. Therefore the roster intentionally displays enrolment identifiers only. It must not infer student identity from an opaque identifier. A future student-profile integration must introduce an explicit trusted relationship and approved data projection before names or student numbers are displayed.

This phase does not implement bulk entry/import, score submission, moderation, independent approval, publication, grade calculations, GPA/CGPA, appeals, transcripts or full student academic records. DOC-056 and DOC-057 remain FOUNDATION ONLY.
