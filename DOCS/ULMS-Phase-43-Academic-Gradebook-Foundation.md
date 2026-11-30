# Phase 43 — Academic Gradebook Foundation

**Status:** Implementation increment opened; acceptance pending CI and review.  
**Delivery mapping:** DOC-056 Assessment and Examination Management (enabling slice) and DOC-057 Grading, Results, and Transcripts (grade-entry foundation).  
**Design authority:** ULMS Approved Visual Design Baseline and Academic/Institutional Module Specifications.

## Objective and implementation boundary

Establish the first tenant-scoped gradebook API slice using existing OIDC authentication, verified tenant membership, institutional resource registry, deny-by-default authorization, tenant-scoped persistence, and append-only tenant audit evidence. This increment is not completion of DOC-056 or DOC-057 and does not complete the eight-area programme.

## Delivered code scope

- Strict MongoDB schemas and indexes for assessments and draft grade entries.
- All writes use the existing TenantScopedCollection; tenant ownership is injected from verified request context.
- Assessment creation validates name, description, maximum score, weight and optional due date.
- Assessment weights cannot exceed 100%; opening requires all configured weights to total 100%.
- Assessments transition from DRAFT to OPEN through a separately authorized operation.
- Draft scores can only be saved for an OPEN assessment and a verified active enrolment whose trusted parent course-offering reference matches the target.
- Scores must be finite, non-negative and no greater than the assessment maximum.
- Every operation evaluates server-side policy against the trusted course-offering registry resource and current verified membership.
- Business actions and denied authorization outcomes produce tenant audit events; audit failure fails the request closed.
- Routes provide assessment list/create/open and draft-score save operations.

## API contract

All routes require verified OIDC identity and active tenant membership:

- GET /api/academic/gradebook/offerings/{courseOfferingId}/assessments — academic.gradebook.read
- POST /api/academic/gradebook/offerings/{courseOfferingId}/assessments — academic.gradebook.assessment.create
- POST /api/academic/gradebook/offerings/{courseOfferingId}/assessments/{assessmentId}/open — academic.gradebook.assessment.open
- PUT /api/academic/gradebook/offerings/{courseOfferingId}/assessments/{assessmentId}/enrollments/{enrollmentId}/score — academic.gradebook.score.write

The caller must supply the tenant-selection header already required by TenantContextGuard. Client-supplied tenant identifiers are never trusted for persistence or authorization.

## Visual responsibilities

The shared ULMS shell and approved neutral card/table visual language remain authoritative. The next interface increment will deliver a gradebook overview, assessment setup form, assessment status list, active-enrolment roster, grade-entry grid, validation summary, draft-save feedback, audit reference, and responsive keyboard-accessible controls. No mock data may be presented as live academic data.

## Explicitly not delivered

Roster listing, bulk import, grade submission, moderation, independent approval, publication, grade calculation, GPA/CGPA, resits, appeals, transcript generation, student-facing results and full academic-record history remain outstanding. No module is marked COMPLETE by this phase.

## Verification and release gate

Required gates: docs:check, lint, typecheck, tests, build, cross-tenant negative tests, authorization-policy tests, migration idempotency/strict-validator tests, and review of trusted enrolment/course-offering relationships and audit failure paths. A passing CI run and review are required before merge. Module counts remain unchanged until complete module acceptance criteria are met.
