# Frontend Phase 104 — Shareable Workspace Routes

**Status:** Implementation submitted for review; acceptance depends on exact-head CI and merge verification.

## Purpose

Make every canonical ULMS workspace addressable by a stable, shareable URL without introducing a second routing catalogue or implying that planned modules are operational.

## Delivered

- The application reads the `workspace` query parameter and resolves it only against the canonical `workspaceGroups` catalogue.
- Valid deep links open their selected workspace on initial load, including foundation and planned destinations.
- Unknown or stale workspace identifiers safely fall back to the Master Admin Console.
- Selecting a workspace updates the browser URL using the History API while preserving unrelated query parameters and the URL fragment.
- Browser back/forward navigation restores the workspace from the current URL.
- Regression tests cover valid deep links, invalid identifiers, selection URL updates and history restoration.

## Security and scope boundaries

- This is client-side navigation state only; it does not grant authorization or bypass OIDC, tenant membership, API guards, or resource-level permissions.
- Every workspace continues to use its existing operational component or its explicit planned-workspace boundary.
- Planned destinations remain non-operational until their domain APIs, authorization, workflows, tests and acceptance evidence exist.
- No functional module completion count changes as a result of routing.

## Acceptance

- [ ] docs:check
- [ ] lint
- [ ] typecheck
- [ ] unit tests
- [ ] production build
- [ ] MongoDB three-member replica-set integration
- [ ] CodeQL
- [ ] post-merge main verification

A merged navigation improvement is not completion of the whole ULMS frontend.