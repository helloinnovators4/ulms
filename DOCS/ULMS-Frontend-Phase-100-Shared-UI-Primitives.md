# Frontend Phase 100 — Shared Accessible UI Primitives

**Status:** Implemented on the review branch; exact-head CI and review pending.  
**Branch:** `frontend/phase-100-shared-ui-primitives`

## Purpose

Establish one reusable component language for ULMS workspaces before broad migration of the academic, institutional and platform interfaces. The components follow the approved calm institutional visual baseline and keep presentation separate from domain decisions and API orchestration.

## Delivered components

- `PageHeader`: consistent page title, eyebrow, description, status and action placement.
- `SectionCard`: reusable content card with semantic heading and optional description/actions.
- `MetricCard`: compact KPI presentation with tabular numeric emphasis.
- `StatusBadge`: text-labelled neutral, information, success, warning and danger states.
- `FeedbackPanel`: explicit loading, empty, error and access-denied states with appropriate live-region announcements.
- `DataTable`: semantic caption, scoped headers, responsive overflow wrapper, keyed rows and explicit empty state.
- `FormField`: associated label, optional hint and validation error, with hint/error IDs wired to the control through `aria-describedby` and invalid state through `aria-invalid`.

The Phase 99 planned-workspace view now uses the shared page header, section cards, status badge and feedback panel. Existing domain workflows remain in their current components while migration proceeds incrementally.

## Verification

Component tests cover semantic page/section hierarchy, KPI and status presentation, assertive permission/error announcements, form control description/validation association, and accessible table captions/empty states. Exact-head lint, typecheck, unit tests, production build and PWA verification remain pending CI.

## Design and security boundaries

- Components are presentational and do not decide permissions, tenant context, workflow state or authoritative values.
- Server state remains authoritative; UI state must not be used to authorize actions or assert institutional data.
- No authenticated records, tokens or secrets are persisted by these primitives.
- All error messages and status labels must avoid exposing sensitive response bodies or tokens.
- Data tables require caller-provided stable row keys; destructive actions and confirmation behavior remain the responsibility of the owning workflow.

## Remaining frontend work

This increment does not complete the entire design system or migrate every existing screen. Continue with form controls, tabs, responsive multi-card dashboard composition, accessible dialogs/menus, notifications, charts and domain-specific tables; then migrate all current workspaces and build the remaining student/faculty/registrar/finance/library/communications/reporting/records journeys. The full browser, accessibility and performance acceptance gates remain open.
