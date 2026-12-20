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
