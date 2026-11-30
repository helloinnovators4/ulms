# Phase 44 — Academic Gradebook Workspace UI

**Status:** IMPLEMENTED UI FOUNDATION — MERGED. PR [#102](https://github.com/helloinnovators4/ulms/pull/102) merged as `d0597928d182ccad37a1d79e1c19ef021009e23c`. CI run [46367920357](https://github.com/helloinnovators4/ulms/actions/runs/46367920357) passed dependency installation, docs:check, lint, typecheck, tests and production build.  
**Delivery mapping:** DOC-056 Assessment and Examination Management and DOC-057 Grading, Results, and Transcripts.  
**Design authority:** Approved ULMS visual baseline and Phase 43 gradebook API contract.

## Objective

Expose the Phase 43 gradebook API through the existing authenticated ULMS web shell without bypassing tenant selection, server authorization, audit, or the approved interface design.

## Delivered interface responsibilities

- Add an Academic workspace navigation destination while preserving MAC and MAD as distinct platform workspaces.
- Provide tenant and course-offering context fields; the API verifies tenant membership and resolves the course offering from the trusted registry.
- List up to 200 validated assessment summaries with explicit DRAFT/OPEN/CLOSED text status.
- Create assessment drafts with name, description, maximum score, weight and optional due date.
- Open a draft assessment through the separately authorized API action.
- Select an OPEN assessment and save a draft score against a supplied enrolment identifier; the API validates that the enrolment is active and belongs to the offering.
- Handle no-session, invalid response, 401/403, 503, validation and success states.
- Send bearer token and tenant selector in each API request; no token or tenant identifier is persisted by the component.
- Add component tests for authentication gating, tenant header propagation, list, create, score entry and authorization denial.

## Visual specification

The workspace uses the approved ULMS shared shell, calm neutral panels, compact page headings, aligned form fields, status pills with visible text, assessment cards, contextual action buttons, responsive form grids and accessible error/status announcements. It does not introduce a new visual theme or navigation metaphor.

## Verification

CI passed all six repository gates: dependency installation, docs:check, lint, typecheck, tests and production build. Component coverage verifies authentication gating, tenant header propagation, assessment loading/creation and score-save behavior, plus denial handling.

## Explicitly outstanding

The course roster/list endpoint is not yet implemented; until Phase 45, the score-entry panel accepts an enrolment identifier supplied from an authorized roster source and the backend validates it against the trusted resource registry. Bulk score import, submission, moderation, approval, publication, grade calculation, GPA/CGPA, appeals, transcript generation and full academic history remain outstanding. This UI does not make DOC-056 or DOC-057 complete.
