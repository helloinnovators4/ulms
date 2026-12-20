# ULMS 91-module planned delivery kickoff

**Kickoff date:** 2026-12-20  
**Scope:** All 91 canonical modules across 16 workstreams  
**Original kickoff baseline:** 12 In progress / 79 Planned / 0 fully implemented and verified  
**Current programme snapshot:** 16 In progress / 75 Planned / 0 fully implemented and verified  
**Delivery branch:** `execution/91-module-planned-delivery-20261220`

## Decision and scope

All 79 modules originally labelled Planned entered the execution programme. The original 12 In-progress modules remain active and must continue toward their own acceptance gates; they are not paused or reclassified. Four originally planned modules have since entered active delivery: PLT-002, LRN-004, COM-005 and MAC-001. This is a status transition, not a reduction in the original 79-module scope and not a completion claim.

The canonical catalogue remains authoritative for module IDs, names, dependencies and acceptance criteria. No module may be removed, merged, silently renamed or counted complete because a route, card, scaffold, mock, fixture or documentation entry exists.

## Delivery sequence

1. Platform and tenant foundations — PLT-001–PLT-006.
2. Identity and access management — IAM-001–IAM-008.
3. Academic administration — ACA-001–ACA-008.
4. Learning operations — LRN-001–LRN-008.
5. Grades and academic records — REC-001–REC-005.
6. Student, staff and faculty — PPL-001–PPL-005.
7. Finance and payments — FIN-001–FIN-007.
8. Library services — LIB-001–LIB-005.
9. Communication and notices — COM-001–COM-005.
10. Master Admin Console — MAC-001–MAC-005.
11. Master Admin Dashboard — MAD-001–MAD-005.
12. Integration and orchestration — INT-001–INT-005.
13. Developer ecosystem — DEV-001–DEV-004.
14. Offline and device capabilities — OFF-001–OFF-005.
15. Operations and reliability — OPS-001–OPS-006.
16. Reporting, search and insights — ANA-001–ANA-004.

Prerequisite work may be delivered ahead of the sequence where dependency analysis requires it. Cross-cutting foundations (tenant context, identity, authorization, audit, MongoDB persistence, transactional events, API contracts and frontend shell) must be reused rather than independently reimplemented by each domain.

## Required vertical-slice delivery

Every module must be advanced through all applicable layers:

- **Product UX:** dedicated responsive workspace, role-aware actions, accessible tabs/cards, deep links, and complete loading, empty, validation, unauthorized, unavailable, conflict, retry and success states.
- **Frontend:** React, TypeScript, Vite and Tailwind implementation using the approved ULMS interface direction; no success states based only on local UI state.
- **API/domain:** NestJS with Fastify, explicit DTO validation, OpenAPI contracts, domain services and authorization guards.
- **Persistence:** MongoDB Native driver, tenant-scoped collections and queries, controlled indexes, versioned migrations, replica-set transactions and optimistic concurrency where required.
- **Security:** trusted tenant context on HTTP and asynchronous paths; server-side RBAC/ABAC; MFA/step-up for privileged operations; secret isolation; attributable audit evidence.
- **Events/integrations:** transactional outbox/inbox, idempotent consumers, verified webhooks, retry/recovery and provider adapters where the domain requires them.
- **Verification:** unit/component tests, API contract tests, real HTTP + MongoDB replica-set integration tests, cross-tenant negative tests, authorization-denial tests, concurrency/retry tests, browser end-to-end tests and accessibility checks.
- **Operations/docs:** health and readiness, privacy-safe telemetry, backup/recovery guidance, OpenAPI, user/operator guidance, module catalogue and coverage-matrix updates.

## Cross-workstream commitments

- MAC remains the privileged platform control plane for tenant lifecycle, configuration, policy, integrations, infrastructure and isolated synthetic demo-data lifecycle.
- MAD remains the authenticated operational visibility plane; metrics must come from authorized authoritative services, never client estimates or fabricated fixtures.
- PWA/offline work must enforce user/tenant data boundaries, safe cache policy, durable synchronization, conflict handling and device registration.
- MongoDB Native remains the persistence foundation; do not substitute another database or introduce an ORM-based persistence layer.
- Preserve the approved multi-card, multi-tab, responsive ULMS experience and the existing modular architecture.
- Keep both repositories active. Port behavior and evidence deliberately; do not blindly copy divergent trees or overwrite repository-specific implementations.
- PLT-002 and MAC-001 currently have additional API implementation evidence in `developulms/ulms`; corresponding parity in `helloinnovators4/ulms`, including full frontend journeys, remains outstanding.

## Status and evidence rules

The original baseline was **91 total / 12 In progress / 79 Planned / 0 fully implemented and verified**. The current programme snapshot is **91 total / 16 In progress / 75 Planned / 0 fully implemented and verified**. A module is promoted only when its acceptance criteria, security and tenant tests, persistence/integration behavior, frontend journeys, documentation and required CI checks pass. Record exact repository, branch, commit, test command/results and any remaining blockers.

## Immediate execution order

1. Continue all 16 active modules and close shared tenant, identity, authorization, audit and persistence acceptance gaps.
2. Advance the 75 remaining Planned modules in dependency-aware parallel waves, starting independent modules immediately and reusing stable shared-service contracts.
3. Continue MAC, MAD, integration, PWA/device and operations capabilities alongside their prerequisites rather than deferring them.
4. Port implementation and acceptance evidence deliberately between both repositories.
5. Synchronize module-level implementation evidence, catalogues, traceability and architecture documentation after each verified slice.

## Non-claims

This kickoff does not claim that all 79 originally planned modules (or the 75 currently Planned modules) have already been coded, tested, deployed or completed. No module is complete without its full acceptance evidence.
