# Implementation Phase 13 — MAC/MAD Privileged-Action Audit Foundation

**Status:** Implemented and CI verified on commit `077943a97580c5163e8d3c23311e3c1d233f64e5`; GitHub Actions [run 46219448278](https://github.com/helloinnovators4/ulms/actions/runs/46219448278) passed dependency installation, docs:check, lint, typecheck, tests, and build. This phase does not claim that MAC routes, MAD dashboards, platform authorization policy, or production immutability exist.
**Requirement alignment:** Partial CL-008 and CL-010; supports SUPP-DOC-094 and SUPP-DOC-095.
**Prerequisites:** Platform audit foundation (Phases 08–09), separate migration credentials (Phase 10), effective runtime audit privilege verifier (Phase 12).

## Objective

Establish a server-side evidence contract for privileged platform operations before enabling Master Admin Console (MAC) or Master Admin Dashboard (MAD) actions. A platform administrator action must be attributable to a verified actor, use a bounded operation vocabulary, identify a typed target, state its outcome, and be persisted through the existing platform audit boundary.

## Delivered

- Adds the `platform.admin_action` event variant with required verified actor, bounded operation code, target type, target identifier, outcome, server-generated event ID/time, optional server-generated request correlation ID, and integrity digest.
- Defines a closed operation vocabulary for tenant provisioning/suspension/reactivation/configuration, platform policy/configuration changes, identity role assignment/revocation, and audit read/export.
- Defines a closed target-type vocabulary; arbitrary metadata, request bodies, credentials, tokens, and caller-supplied actor attribution are not accepted by this contract.
- Adds `PlatformAuditEventService.recordPlatformAdminAction`; it accepts an explicitly named verified actor input and validates operation, target type, target identifier, outcome, and request ID before persistence.
- Extends canonical digest coverage to include operation, target type, and target identifier. Altering any of these fields invalidates the digest.
- Extends the MongoDB append boundary to validate privileged action records independently of service-level validation.
- Adds additive strict-schema migration `202611290002`, ordered after `202611290001`. Existing records are preflighted before `collMod`; the Phase 08 and Phase 09 migrations are not rewritten.
- Adds unit coverage for valid event creation, digest tampering, invalid/oversized values, schema preflight, and migration ordering.

## Required integration rule

MAC handlers must call this evidence service only after actor identity and platform authorization have been verified, and must await successful evidence persistence before reporting the operation as successful. Denials and failures should be recorded with the same verified actor and the correct outcome when the actor is known. Never pass actor identity from request bodies, headers, query parameters, or UI state. Do not expose a privileged route merely because this event service exists.

## Boundaries still open

- This is an event contract and persistence foundation, not a MAC route/controller, role model, approval workflow, MFA/step-up control, or MAD dashboard.
- No platform authorization policy has been approved or wired. Institution administrators must remain unable to invoke platform-only operations.
- The event uses the existing unkeyed SHA-256 integrity digest. It detects accidental/unsophisticated changes when independently verified but is not administrator-resistant. HMAC/key custody, hash chaining, external immutable/WORM storage, and independent monitoring remain open.
- No audit query/export endpoints, access-control rules for audit reads, retention/legal hold, SIEM/alerting, or transactional outbox coupling are implemented.
- No live MongoDB migration or role verification has been performed for this phase.

CL-010 remains BLOCKED pending approved platform identity/authorization policy, protected MAC routes, approval and step-up controls, negative institution-admin tests, and operational evidence. CL-008 remains BLOCKED and SUPP-DOC-095 remains OPEN. No production-readiness claim is made.
