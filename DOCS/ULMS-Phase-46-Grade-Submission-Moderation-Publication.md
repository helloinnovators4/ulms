# Phase 46 — Grade Submission, Independent Moderation and Publication

**Status:** IMPLEMENTED FOUNDATION — MERGED. PR [#106](https://github.com/helloinnovators4/ulms/pull/106) merged as `b94d6a77e112e1385132955c667e28a640cd10f3`. CI run [46369940780](https://github.com/helloinnovators4/ulms/actions/runs/46369940780) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management and DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 43 gradebook API, Phase 44 workspace UI and Phase 45 trusted active-enrolment roster.

## Objective

Introduce a controlled lifecycle for assessment marks so that draft entry, submission, independent moderation and publication are distinct authorized actions with auditable transitions.

## Delivered backend scope

- Extend the strict assessment validator through additive migration 202611300003; accept DRAFT, OPEN, SUBMITTED, APPROVED, REJECTED and PUBLISHED states plus submitter, moderator, moderation-note and publisher attribution.
- Permit submission only for OPEN assessments with exactly one draft score for every active enrolment in the course offering.
- Reject empty rosters, incomplete rosters, extra/non-roster entries and rosters exceeding the bounded 200-enrolment submission limit.
- Freeze further score edits by moving the parent assessment out of OPEN state.
- Require the independent moderation action; the submitter cannot approve or reject their own assessment.
- Require a moderation reason when rejecting.
- Permit reopening only REJECTED assessments through a separately authorized revision action.
- Permit publication only after APPROVED status and verified distinct submitter/moderator attribution.
- Provide a bounded result-entry read endpoint returning enrolment ID, score and update time to authorized readers.
- Audit submit, approve, reject, reopen, publish and result-read operations using the existing tenant audit service.
- Preserve tenant scoping through TenantScopedCollection and trusted course-offering/enrolment resource registry lookups.

## Lifecycle

DRAFT → OPEN → SUBMITTED → APPROVED → PUBLISHED

A moderation rejection transitions SUBMITTED → REJECTED. A separately authorized revision reopens REJECTED → OPEN. Publication is impossible directly from OPEN or SUBMITTED.

## API contract

- POST /api/academic/gradebook/offerings/{courseOfferingId}/assessments/{assessmentId}/submit — academic.gradebook.assessment.submit
- POST /api/academic/gradebook/offerings/{courseOfferingId}/assessments/{assessmentId}/moderate — academic.gradebook.assessment.moderate.approve or academic.gradebook.assessment.moderate.reject
- POST /api/academic/gradebook/offerings/{courseOfferingId}/assessments/{assessmentId}/reopen — academic.gradebook.assessment.revise
- POST /api/academic/gradebook/offerings/{courseOfferingId}/assessments/{assessmentId}/publish — academic.gradebook.results.publish
- GET /api/academic/gradebook/offerings/{courseOfferingId}/assessments/{assessmentId}/entries — academic.gradebook.results.read

## Verification

CI passed all six repository gates: dependency installation, docs:check, lint, typecheck, tests and production build. Migration, service and schema-runner regression tests passed.

## Explicitly outstanding

This backend increment does not yet deliver the full moderator/results UI, student-facing result release, grade calculation, grading scales, GPA/CGPA, resits, appeals, transcript generation, full academic-record history or other seven institutional functional areas. DOC-056 and DOC-057 remain FOUNDATION ONLY until their complete acceptance criteria are met.
