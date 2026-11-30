# Phase 57 — Student Identity-Aware Academic Workspace UI

**Status:** IMPLEMENTATION PROPOSED — CI and review pending.  
**Delivery mapping:** DOC-052 Student Records and Enrolment; DOC-056 Assessment and Examination Management; DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 56 trusted student identity projection and Phases 43–55 academic gradebook/results workspace.

## Objective

Expose the separately authorized student identity projection in the approved Academic Gradebook workspace without changing the existing enrolment-keyed result and snapshot contracts.

## Implemented UI foundation

- Add an explicit “Load student identities” action calling the separate `/student-identities` endpoint.
- Validate a maximum of 200 unique enrolment IDs and strictly validate nullable student display names and optional student numbers.
- Display verified identity labels alongside active roster rows and weighted course results only after the separate identity read succeeds.
- Keep enrolment ID as the stable academic result key; do not infer identity or join by email, account subject or name.
- Keep immutable historical result snapshots enrolment-keyed; do not retroactively decorate them with mutable current identity data.
- Clear identity state whenever tenant or course-offering context changes and when roster identity data is reloaded.
- Preserve OIDC bearer and tenant headers; surface authorization denial and malformed response errors without showing unverified identity values.
- Add component tests for successful identity loading, results display, context clearing and malformed payload rejection.

## Privacy and authorization boundary

The identity endpoint has its own deny-by-default permission. A user who can calculate results does not automatically gain student identity access. The UI never exposes identity fields from malformed responses. Student-number/display-name projection remains limited and does not replace the full student-record module.

## Explicitly outstanding

Student provisioning/lifecycle, account linking, student self-service results, release/consent policy, programme/period credits, GPA/CGPA, transcripts, appeals/resits and records retention remain outstanding. DOC-052, DOC-056 and DOC-057 remain FOUNDATION ONLY.

## Verification

Required CI gates: dependency installation, docs:check, lint, typecheck, tests and production build. Merge only after all required checks pass.
