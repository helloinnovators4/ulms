# ULMS repository parity and engineering checkpoint — 2026-12-31

## Purpose and acceptance rule

This checkpoint records verified repository changes for the whole-ecosystem frontend programme. It covers the 91-module register and all 16 workstreams; it does not mark the ecosystem or any module fully accepted merely because a route, component, policy helper or isolated test exists.

A module is operational only after its authenticated frontend, server-enforced authorization, immutable tenant context, persistence, audit/outbox behavior, required integrations, replica-set tests, browser acceptance and deployment evidence pass for the exact release.

## Companion repository: helloinnovators4/ulms

### Merged changes

- PR [#489](https://github.com/helloinnovators4/ulms/pull/489) merged as `309bf08f9bc11bdd4c036188084e29bea1cdc3a2`. It patches `js-yaml` 3.x/4.x and `ws` to the verified secure versions. All five exact-head workflows passed, including ULMS CI (verify and MongoDB replica-set jobs), dependency audit, CodeQL, repository governance and frontend hosting validation.
- PR [#492](https://github.com/helloinnovators4/ulms/pull/492) merged as `3577265878e442b9f1267c58e94d1138e5489d8e`. The domain module detail view now passes the selected module ID to the canonical workspace route resolver, preserving dedicated destinations such as timetable, MAC policies and hosting. The corrected regression test passed exact-head CI; CodeQL, governance, dependency audit and PWA/container validation also passed.
- PR [#493](https://github.com/helloinnovators4/ulms/pull/493) merged as `bc0dbd853248e4e3b34c3c4bab230065a7328702`. Added extended Vitest security coverage for the existing tenant/subject-scoped offline cache: allowed content kinds, scope isolation, TTL, malformed/tampered entries, sensitive-data rejection, lifecycle cleanup, IndexedDB recovery and hostile inputs. Exact-head CI, MongoDB replica-set, dependency audit, CodeQL, governance and frontend hosting validation passed.

### Reconciliation

- PRs #487 and #488 were closed as superseded because their student-navigation hardening and Vitest suite-registration changes were already present in main.
- PR #484 was closed as superseded by #492, which reapplied its route fix on the current main baseline with corrected regression coverage.
- The companion offline cache implementation and declaration exist in main. The new tests add broader adversarial coverage; they do not enable background synchronization or make sensitive academic/financial data available offline.

## Primary repository: developulms/ulms

- PR [#1375](https://github.com/developulms/ulms/pull/1375) merged as `cdbdf37ae11ad3462e8f9acf6e8282f04b36d0b4`.
- Updated the root pnpm override for `js-yaml` 4.x from vulnerable 4.3.2 to patched 4.3.3, including the pnpm v10 lockfile package resolution, importer dependency reference, snapshot key and verified package integrity.
- Preserved the existing patched `js-yaml` 3.15.3 resolution.
- Exact-head PR checks passed: ULMS CI, CodeQL, repository governance, dependency review, API container image and frontend hosting validation.
- Post-merge mainline CI and CodeQL were still running at this checkpoint; they are not reported as passed here.

## Cross-repository frontend foundations verified

- Both applications load Google Fonts Inter from Google Fonts in `apps/web/index.html`.
- Both repositories have a tenant/subject-scoped offline-cache implementation and TypeScript declaration.
- Student portal navigation uses an explicit allowlist and fails closed for unresolved or privileged destinations.
- Module-specific navigation resolves using the selected module identifier rather than only the workstream name.

## Offline and device acceptance boundary

The approved offline cache is limited to published course catalogue, published learning content and published academic calendar payloads. Its contract rejects sensitive fields and contact data, enforces tenant/subject partitions and bounded expiry, and clears prior scopes on trusted tenant/session lifecycle events.

This checkpoint does **not** claim that authenticated API data is wired into the cache, that background synchronization is active, or that grades, attendance, transcripts, finance, identity or personnel records are available offline. Static-shell PWA validation is not full offline workflow acceptance.

## Whole-ecosystem programme still open

Continue all 16 workstreams in parallel, respecting dependency and trust boundaries:

1. Platform foundations and tenant management.
2. Identity, authentication and authorization.
3. Academic administration.
4. Learning management.
5. Grades, examinations and transcripts.
6. Students, staff and faculty.
7. Finance and payments.
8. Library and knowledge services.
9. Communications.
10. Master Admin Console (MAC).
11. Master Admin Dashboard (MAD).
12. Integrations and orchestration.
13. Developer ecosystem and APIs.
14. PWA, offline and device SDK.
15. Operations, hosting and reliability.
16. Reporting, analytics and search.

The 91-module register remains the canonical scope inventory. Do not infer completion from a workspace route or a policy-only implementation. Continue to replace generic API-pending shells only when the authenticated API and lifecycle are genuinely available.

## Next engineering gates

- Reconcile mainline post-merge workflows in both repositories.
- Continue module-specific frontend/API integration, prioritizing authenticated student, learning, assessment, communications and academic workflows.
- Complete MAC provider-neutral hosting and environment orchestration without exposing privileged controls to institutional users.
- Integrate approved offline content with trusted authenticated scope, revocation, conflict handling and real-browser acceptance before enabling background sync.
- Maintain repository parity through repository-native tests and lockfiles; do not copy source mechanically across different NestJS layouts, package managers or test runners.
- Report each item as inspected, changed, committed, PR-open, checks-passed, merged, deployed or live-accepted. Do not claim whole-ecosystem operational acceptance until the full release gates pass.
