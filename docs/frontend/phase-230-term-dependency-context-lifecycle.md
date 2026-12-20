# Phase 230 — Academic term dependency context lifecycle

Date: 20 December 2026  
Status: Implemented on both repository main branches; exact-head CI verification pending.

## Changes

- Invalidate pending dependency reads and register/release mutations on institution replacement and session expiry.
- Clear protected dependency rows, selected dependency ID, release reasons and transient messages.
- Reload the dependency register for the active institution after tenant replacement.
- Mark the register unauthorized and require sign-in after session expiry.
- Remove lifecycle listeners and invalidate outstanding work on unmount.
- Harden the shared frontend response contract: dependency identifiers and actor IDs must be nonblank and bounded; record IDs are bounded; creation and release timestamps must be canonical ISO-8601 UTC strings; released records must include valid release actor/time metadata.
- Preserve parent calendar/term identity, supported dependency types, lifecycle validation, duplicate-ID rejection and exact mutation-response checks.
- Add regression coverage for loose/noncanonical timestamps, whitespace-only identifiers/actors, oversized identifiers and invalid release metadata in both repositories.

## Acceptance still required

- Exact-head CI, frontend tests, typecheck/build, CodeQL, dependency review and governance.
- Browser tests switching institutions while dependency registration/release is pending.
- Live OIDC expiry/re-authentication and multi-tab context replacement.
- Deployed cross-tenant and role-denial tests for dependency list/register/release APIs.
- Verify the API preserves immutable audit events and term lifecycle constraints.

This phase does not claim complete academic term governance or production readiness.


## Phase 231 — API dependency-writer input boundary

Date: 20 December 2026

- Development repository: added one shared runtime identity validator to the NestJS academic term dependency service and applied it before database access in register, release and release-if-registered.
- It rejects null/non-object payloads, whitespace-only calendar/dependency identifiers, overlong identifiers, invalid term-code syntax and unsupported dependency types before any collection operation.
- Added service regression coverage proving all three entry points reject malformed inputs without database reads, guard updates or writes.
- The original repository has no matching NestJS academic term dependency service path; its backend architecture is distinct. The shared frontend response contract and its regression tests remain mirrored byte-for-byte in both repositories. This backend increment is therefore intentionally development-repository-specific, not copied into an unrelated original-repository module.

Acceptance still pending: exact-head API CI/typecheck/tests, CodeQL, governance and downstream authenticated replica-set acceptance. No production readiness is implied.


## Test-runner compatibility correction — 20 December 2026

The repositories use different web test runners. Development `apps/web` runs `node --test src/*.test.mjs`; the original repository's web workspace uses Vitest. A first cross-repository import change incorrectly assumed both used Vitest and caused development web CI to fail with `ERR_MODULE_NOT_FOUND: vitest`.

Corrected the development suites to use Node's built-in test runner:
- Calendar policy tests: 7a57fe228d7d1a07b8405b7cfc2515de5b334cca
- Term dependency tests: 87a9d67efa7a4a784aa4940e6db58d654b3dd32d

The original repository retains Vitest registration, which passed its frontend test and build stages. This records the intentional runner difference; test coverage and behavior remain aligned without forcing identical tooling. Development exact-head CI is pending.


## Dependency identifier boundary alignment — 20 December 2026

The academic API validator accepts dependency identifiers up to 128 characters. The frontend previously allowed 160 characters in its input and response contract, which could let users submit values the API rejects. Aligned the input validation, HTML max length and response contract to 128 characters, and added 128/129-character boundary tests. Both repositories carry the same UI and contract implementation; the development repository additionally has a dedicated workspace source-contract test file, while the original test layout keeps the boundary assertions in the shared contract suite.

Development commits:
- UI: 152d72f8845ca0a50134ed386518fca4559cbb85
- Contract: 0ac7c913d4e4aa199ed6a8bc4448c64d2f9c623d
- Contract tests: db7a5629a70535055996a9c77192718358ff1aeb
- Workspace test: de97dd9688a2a5b8a997787cbddf5a5031436db7

Original repository commits:
- UI: e8809690ec778877925964cd47eda64f8e4939f2
- Contract: f12414943a05a5608fcad43ca30a0da1b4f9d1eb
- Contract tests: 9e961deec15a312587fd8a0bc224b8120381936d

The API's authoritative 128-character validation remains unchanged. CI must pass on the resulting heads before this correction is considered verified.
