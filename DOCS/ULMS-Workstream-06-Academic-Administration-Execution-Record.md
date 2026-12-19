# ULMS Workstream 06 — Academic Administration execution record

**Scope:** Organization hierarchy, calendars/terms/policies, programme/curriculum versions, course catalogue, offerings, cohorts, enrolment, timetable and attendance dependencies.

## Delivery staged in this increment

- Ported the standalone academic administration workspaces from the development repository into the original repository's approved React application shell.
- Added a multi-tab Academic Structure workspace for institutional resources, calendar policies, programme/curriculum and term-dependency inspection.
- Added a course catalogue and course-offering workspace.
- Added separate registrar enrolment and student self-registration tabs.
- Activated the existing `academic-structure`, `courses` and `student-records` navigation destinations; the existing tab/navigation design is preserved.
- Reused the session-bound authenticated API request helper: bearer authorization, omitted browser credentials, no-store caching and redirect rejection.
- Added frontend tests for workspace tab separation, calendar/term input validation and the explicit calendar/term identifier requirement before opening dependency views.

## Explicit non-completion boundaries

Workstream 06 remains **IN PROGRESS**. The original repository still requires:

1. Port and adapt the academic organization, calendar, policy, curriculum, course/offering and enrolment API services to its `apps/api` and tenant-resource schema; the development repository's `services/api` implementation is the source reference, not a drop-in replacement.
2. Add versioned strict MongoDB migrations and indexes for academic calendars, organization hierarchy, curriculum versions, course offerings, enrolment and term dependencies.
3. Enforce fresh ABAC authorization, tenant-scoped reads/writes, optimistic concurrency, audit and transactional outbox events on every mutation.
4. Add MongoDB replica-set HTTP integration tests for tenant isolation, concurrent lifecycle changes, enrolment capacity, term dependencies and audit rollback.
5. Verify the complete registrar, faculty and learner browser journeys, accessibility and live authenticated tenant deployment.

The copied workspaces do not display fabricated records. Until the matching APIs and policies are integrated, they show explicit unauthorized/unavailable states. The development repository already contains the broader academic administration backend; original-repository parity is not claimed complete.
