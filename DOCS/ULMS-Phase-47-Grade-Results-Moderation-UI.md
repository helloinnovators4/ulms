# Phase 47 — Grade Results Review and Moderation UI

**Status:** Implementation increment; acceptance pending CI.  
**Delivery mapping:** DOC-056 Assessment and Examination Management and DOC-057 Grading, Results, and Transcripts.  
**Depends on:** Phase 43–46 gradebook API, roster and workflow foundations.

## Objective

Expose the server-enforced assessment submission, independent moderation, revision and publication lifecycle through the Academic Gradebook workspace.

## Delivered interface responsibilities

- Add Submit for moderation to OPEN assessments; the API verifies complete active-enrolment score coverage and locks editing.
- Add Review results for SUBMITTED assessments and View published results for PUBLISHED assessments.
- Render bounded result entries in a responsive table showing enrolment ID, score and last-updated time.
- Provide moderation note input and independent Approve / Reject actions; rejection is disabled until a reason is entered.
- Add Publish results only for APPROVED assessments.
- Add Reopen for revision only for REJECTED assessments.
- Keep the server authoritative for permissions, self-approval prevention, workflow transitions, completeness and audit.
- Preserve explicit status text, responsive panels, accessible error/status announcements and bearer/tenant request headers.
- Add component tests for submit, review, rejection reason and workflow request payloads.

## Workflow representation

DRAFT → OPEN → SUBMITTED → APPROVED → PUBLISHED

SUBMITTED → REJECTED → OPEN (authorized revision).

## Explicitly outstanding

This is the gradebook results/moderation UI foundation only. It does not deliver student-facing released results, grading scales, grade calculations, GPA/CGPA, resits, appeals, transcript generation, full academic-record history, or the remaining seven institutional functional areas. DOC-056 and DOC-057 remain FOUNDATION ONLY.
