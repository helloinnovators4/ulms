# Frontend Phase 99 — Complete ULMS Workspace Shell and Navigation

**Status:** Implemented on the review branch; exact-head CI and review pending.  
**Branch:** `frontend/phase-99-complete-workspace-shell`  
**Scope:** React application shell, canonical module navigation, responsive behavior and truthful workspace delivery states.

## Why this increment exists

The previous frontend exposed a small set of platform and academic destinations through a horizontal row of buttons. That was insufficient as the navigation foundation for the complete multi-tenant university platform. This increment makes the canonical DOC-049–DOC-080 module catalogue discoverable through one consistent application frame, without representing unimplemented module workflows as live features.

## Delivered

- Replaces the narrow horizontal workspace row with a shared ULMS header and grouped workspace sidebar.
- Adds the full canonical module navigation: institutional identity/tenant management, identity/access management, admissions, student records, academic structure/curriculum, courses, learning resources, assessment, gradebook/results, transcripts, timetabling/attendance, communication, finance, staff/faculty, library, student services, research, quality/accreditation, facilities/assets, reporting, notifications, search, MAC, MAD, hosting, AI Gateway, governed agents, marketplace, developer platform, partner onboarding, device platform, global tenant lifecycle and platform billing/entitlements.
- Retains the implemented MAC, policy, platform-audit, tenant-fixture, MAD, gradebook and student released-results workspaces.
- Adds searchable navigation and explicit Foundation / Planned labels.
- Provides honest destination pages for module routes whose full workflows are not yet implemented; no live data or operational actions are fabricated.
- Adds a skip-to-workspace link, semantic navigation landmarks, active-route indication, keyboard-operable controls, responsive mobile navigation and reduced-motion handling.
- Preserves the existing OIDC session provider, authorization-dependent data access, PWA update prompt and existing workspace components.

## Verification added

Application tests cover existing MAC/tenant/MAD/student-results navigation, presence of the wider academic/operations/ecosystem catalogue, transparent not-yet-delivered workspace messaging, and navigation filtering. Exact-head lint, typecheck, unit tests, production build and PWA artifact verification remain pending CI.

## Scope and truthful status

This is a navigation/application-shell foundation. It does not complete the underlying DOC-049–DOC-080 business modules, deliver every screen or workflow, or establish production acceptance. The canonical module count remains **32 specified / 0 complete / 7 foundation-only / 25 not started (0%)**. In particular, finance, HR, library, admissions, curriculum, course delivery, transcript issuance, reporting, messaging, records management and the broader student lifecycle still require real domain implementations and connected workflows.

## Next frontend increments

1. Shared design-system primitives and accessible component contracts for cards, tabs, tables, forms, dialogs, status, empty/loading/error states and responsive layouts.
2. Role- and tenant-aware home dashboards and workspace landing pages using verified identity and permission context.
3. Complete student, faculty, registrar, finance, library, communications, records and reporting journeys, with real APIs and tests.
4. Full MAC control-plane and MAD observability experiences beyond their current bounded foundations.
5. PWA/browser accessibility acceptance, followed by policy-approved IndexedDB/offline synchronization and Device SDK/Local Bridge implementation.
