# 91-module frontend coverage and catalogue guard — Phase 122

## Scope

Reconciled the full 91-module frontend coverage matrix into the current mainline and restored the canonical module-catalogue contract test from the earlier frontend test-harness work.

## Coverage baseline

- 91 canonical atomic modules across 16 workstreams.
- **Historical Phase 122 snapshot:** 7 modules marked In progress and 84 Planned at that phase.
- **Current catalogue baseline (2026-12-20):** 12 modules marked In progress and 79 Planned, matching `apps/web/src/module-catalog-data.ts`, `apps/web/src/module-catalog.test.mjs`, and `docs/modules/catalog.md`.
- Status labels are roadmap classifications, not completion claims. No module is counted as fully implemented and verified merely because a workspace or route exists.
- The matrix distinguishes navigable workspace foundations, API-backed workflows and unimplemented domain workflows.
- It preserves the approved Student, Faculty, Academic Administration, University Management, Platform Operations, MAC and MAD workspace direction without claiming all underlying modules are operational.

## Catalogue guard

The dependency-free Node tests under the existing web test script verify:

- Exactly 91 unique atomic module IDs with the canonical ID format.
- The current 12 In progress / 79 Planned status split.
- All module dependencies resolve, with no duplicate or self-dependencies.
- Every module has a non-empty workstream, name and acceptance criterion, and exactly 16 workstreams are represented.

## No-omission rule

The matrix is a traceability inventory, not evidence that every workflow exists. A module only advances when its user journeys, tenant-scoped APIs, authorization, audit, failure states, tests and documentation are implemented and verified. Historical phase counts must remain labelled as historical and must never be presented as the current baseline.

## Verification

Require exact-head typecheck, production/PWA build, full test suite, CodeQL, dependency review and repository governance.
