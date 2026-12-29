# Companion academic API prerequisite and attendance parity boundary

**Audit date:** 2026-12-25  
**Repository:** `helloinnovators4/ulms`  
**Scope:** source-tree inspection of the companion API, tenant resource registry, authorization boundary, migration runner and frontend academic contracts.

## Finding

The companion repository has substantial academic UI and gradebook work, but its API does not yet expose a complete canonical academic calendar, term and course-offering lifecycle boundary suitable for attendance integration.

The inspected API currently registers `GradebookController` and `GradebookService` in `apps/api/src/app.module.ts`. The academic API directory contains gradebook controller/service/types and gradebook-focused tests. The tenant institutional-resource registry supports resource types including `academic_year`, `term`, `course`, and `course_offering`, but its strict validator currently describes a limited set of attributes (including `academicYear`, `termCode`, and `parentResourceId`). It does not by itself establish the canonical calendar identity and lifecycle semantics required by attendance.

The frontend already has academic calendar and course-offering contract/workspace files. A frontend contract is not a substitute for an authenticated backend API and persisted ownership model.

## Required implementation sequence

1. **Canonical calendar model**
   - Define tenant-owned calendar identity, code, lifecycle state, revision and effective dates.
   - Define the relationship between an academic year, calendar and term explicitly.
   - Define immutable identity rules and safe archival/cancellation behavior.
2. **Term lifecycle**
   - Persist terms under a calendar with unique tenant-scoped codes.
   - Validate date windows, non-overlap policy where institution rules require it, and dependency checks before mutation.
   - Preserve historical references when a term is closed, cancelled or superseded.
3. **Course and offering lifecycle**
   - Persist courses independently from scheduled course offerings.
   - Bind each offering to exactly one canonical calendar/term identity and a tenant-owned course.
   - Validate staff assignment, capacity, enrollment lifecycle and offering state transitions.
4. **Authorization and audit**
   - Use the existing OIDC and verified `TenantRequestContext` guards.
   - Evaluate named academic actions through the existing `AuthorizationService`; do not accept caller-supplied tenant identity or role claims.
   - Append tenant audit events in the same transaction as consequential mutations.
5. **Migration safety**
   - Extend the existing strict registry validator only through a versioned, idempotent migration that verifies the current validator before changing it.
   - Add bounded tenant-scoped unique and lookup indexes.
   - Do not silently reinterpret legacy `academicYear` + `termCode` values as a new calendar ID.
6. **Integration and acceptance**
   - Add migration contract tests and service/controller tests.
   - Add replica-set HTTP tests for cross-tenant access, transaction rollback, duplicate identities and concurrent lifecycle changes.
   - Verify frontend contracts against the authenticated API.
   - Only then port attendance using the companion repository's own abstractions.

## Attendance parity gate

Attendance implementation in this repository must not begin by copying the primary repository's attendance module. The prerequisite gate is:

- a persisted and authenticated calendar/term API;
- a persisted and authenticated course-offering API;
- a canonical immutable `calendarId:termCode` (or explicitly versioned equivalent) reference on each offering;
- tenant-scoped enrollment lookup tied to that offering;
- term dependency serialization/guarding;
- transaction-bound audit/outbox behavior;
- replica-set integration tests.

Until those conditions pass, attendance parity is **blocked by a verified backend prerequisite**, not merely awaiting a UI port.

## Existing reusable foundations observed

- OIDC authentication and verified tenant-context guards.
- Tenant-scoped MongoDB collection wrapper.
- Tenant authorization policy evaluation and audit event services.
- Tenant institutional-resource registry and versioned schema migration runner.
- Gradebook API, enrollment roster lookup, grading schemes, result snapshots and release history.
- Frontend academic calendar and course-offering contracts/workspaces.

## Explicit non-claims

This audit is a source-level architecture and sequencing record. It does not claim that the calendar/course-offering APIs, attendance parity, replica-set acceptance, production migration or deployment are complete. No database or production environment was changed.


## Source re-verification — 29 December 2026

A fresh inspection of the current companion API `main` branch found a partial academic-calendar API that was not reflected in the original 25 December snapshot:

- `AcademicCalendarController` is registered in `apps/api/src/app.module.ts` and exposes authenticated `GET /academic/calendars` and `POST /academic/calendars` routes guarded by OIDC authentication and verified tenant context.
- `AcademicCalendarService` evaluates named authorization actions, reads/writes through the tenant-scoped MongoDB collection wrapper, and creates a calendar plus its audit event in one tenant transaction.
- Calendar creation validates bounded calendar/term fields, IANA timezone, date ranges, unique term codes, non-overlapping terms, and optional registration/examination windows.
- The API increment still exposes only calendar list/create. It does not yet expose the full calendar/term lifecycle, policy pinning, immutable revision/history, cancellation/archival, or term dependency integration in the companion repository.
- `app.module.ts` does not register a course-offering controller/service. A canonical authenticated course-offering lifecycle and its transaction-bound term dependency adapter remain absent.

This corrects the earlier statement that only the gradebook controller/service was registered; it does not change the attendance parity gate. Attendance must still wait for the full calendar/term and course-offering lifecycle, enrollment binding, transaction-bound audit/outbox, and replica-set acceptance described above.
