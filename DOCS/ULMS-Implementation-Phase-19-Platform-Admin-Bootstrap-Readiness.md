# Implementation Phase 19 — Platform Administrator Bootstrap and Rotation Readiness

**Status:** IMPLEMENTATION RECORD — OPERATIONAL DESIGN FOUNDATION ONLY  
**Date:** 2026-11-29  
**Dependency:** Phase 18 / PR #21, stacked on Phase 17 / PR #20  
**Scope:** Define and testable-acceptance-bound the first privileged platform-operator bootstrap and recovery procedure. This document does not provision identities, create grants, enable routes, or claim operational acceptance.

## Why this phase is required

Phases 14–18 established deny-by-default platform authorization, MFA step-up, independent approval, grant lifecycle operations, isolated MAC-governed demo-data controls, and transactional approval audit coupling. Those foundations deliberately create no default administrator and no bootstrap grant. Without a separately governed bootstrap and rotation procedure, the platform has no safe operational path to establish its first authorized grant manager and independent approver.

## Non-negotiable security invariants

1. No default, seeded, hard-coded, environment-variable, or self-service super-administrator grant.
2. No application endpoint, startup hook, migration, fixture, or demo-data operation may mint `platform.grant.manage` or `platform.action.approve`.
3. Bootstrap authority must originate from an independently authenticated, organization-controlled out-of-band identity process. Repository code must not infer that authority from tenant membership, institution roles, email domain, or possession of a shared secret.
4. The first grant manager and first approver must be distinct verified human identities. Neither may approve their own elevation or any action they requested.
5. Bootstrap must be time-bounded, single-use, attributable, reviewed, and evidenced. If the approved external identity/approval mechanism cannot be verified, the procedure stops without writing grants.
6. Rotation, suspension, revocation, and recovery must preserve at least one independently verified recovery path without creating overlapping or unbounded privilege.
7. All grant changes continue through the existing dual-approval, recent-MFA, target-bound, one-time approval, and transactionally coupled audit controls. No direct collection writes are permitted.
8. No credentials, bearer tokens, recovery codes, private keys, raw identity-provider claims, or secret values may be recorded in repository documentation, tickets, logs, or audit metadata.
9. The process is not permitted against production until live MongoDB replica-set transaction behavior, effective runtime/migration privilege separation, identity-provider MFA claims, backup/restore, and an approved operational change have been independently verified.
10. Demo datasets remain isolated, disabled and hidden by default; bootstrap must never rely on demo data or create institutional records.

## Required operational workflow

### A. Preflight — read-only

- Confirm the target environment and approved change record.
- Verify OIDC issuer, audience, JWKS endpoint, TLS, configured platform-admin ACR/AMR policy, and acceptable authentication-time window.
- Verify the MongoDB runtime and migration connections authenticate as distinct principals and target the same approved database.
- Run the existing effective audit-privilege verifier using the actual environment credentials; retain its sanitized result with the change record.
- Verify the platform grant/approval/audit collections and required unique indexes/migrations are present and valid.
- Confirm there are no existing active grants for either bootstrap permission, no duplicate grant references, and no unresolved bootstrap/recovery operation.
- Confirm two distinct named operators, independent approver/reviewer, operational owner, and recovery contact through the organization's approved identity process. Do not put personal data or contact details in this repository.
- Any missing, ambiguous, stale, or unverifiable precondition is a hard stop.

### B. Establish independent authority

- Authenticate the designated grant manager and approver independently through the configured identity provider.
- Require fresh MFA evidence that satisfies the configured ACR/AMR policy for both actors.
- Validate that the identities are distinct and neither is a tenant-derived or institution-derived privilege.
- Obtain documented external authorization from the organization's accountable owner. This approval is not a substitute for the platform's own one-time approval state machine.
- Use only the approved, reviewed bootstrap mechanism once such a mechanism has been implemented and independently accepted. Until then, this phase defines no executable bootstrap path and grants remain unprovisioned.

### C. Issue, verify, and record

- Create only the minimum time-bounded bootstrap grants required by the approved operating model.
- Grant manager and approver grants must be separate, independently approved, and bound to their exact actor, permission, reference, and expiry.
- Verify that the persisted grant records have the expected actor, permission, status, validity interval, grantor, and unique reference.
- Verify that each successful state mutation has its matching integrity-verified platform audit event committed atomically.
- Verify that self-approval, replay, expired approvals, missing MFA, invalid target binding, and direct generic audit append all fail.
- Never export or expose secret material in the verification evidence.

### D. Rotation, suspension, revocation, and recovery

- Rotation is a new independently approved grant operation; it is not an in-place identity substitution.
- Before revoking an incumbent, verify that the replacement has independently authenticated and passed all acceptance checks.
- Revoke or suspend the old grant through the existing grant service and one-time approval workflow. Do not directly edit MongoDB.
- Verify the old grant is ineffective immediately after the state transition and that its audit event is present.
- If the replacement fails, stop; do not weaken MFA, approval, grant validity, or database privilege controls to recover access.
- Recovery requires a new externally authorized, independently reviewed change and the same preflight controls. No permanent break-glass identity is implied.

### E. Closeout

Retain only sanitized evidence: change reference, environment identifier, operator/approver role references approved for the record, timestamps, grant references, permission names, validity windows, migration versions, verifier result, audit-event IDs, and independent reviewer outcome. Never retain authentication artifacts or secrets.

## Automated acceptance suite required before executable bootstrap

- Reject absent, malformed, expired, or unverifiable external authorization.
- Reject same-person grant manager and approver.
- Reject self-approval and requester/approver identity mismatch.
- Reject attempts to mint `platform.grant.manage` or `platform.action.approve` through ordinary grant issuance.
- Reject repeated use, stale bootstrap authorization, replayed grant references, and out-of-window grants.
- Reject any path that bypasses the existing approval service or transactional grant persistence.
- Prove grant state and success audit evidence commit together; injected audit failure leaves grant state unchanged.
- Prove rotation cannot revoke the only valid recovery path before replacement acceptance.
- Prove runtime database identity cannot update/remove platform audit records and migration identity is distinct.
- Prove all failures are fail-closed and emit no misleading SUCCESS audit event.
- Run the complete docs:check, lint, typecheck, unit/integration tests, and build pipeline.

## Explicitly not delivered by this phase record

- No bootstrap endpoint, CLI, migration, controller, UI, MAC/MAD route, default administrator, grant, secret, credential, or production configuration.
- No selected identity provider, external approval vendor, human operator, or organization-specific policy is invented.
- No live identity-provider or MongoDB environment is claimed as tested.
- No functional module is marked complete. DOC-070 MAC remains FOUNDATION ONLY; DOC-071 MAD remains NOT STARTED.
- This document is a security and operational acceptance contract, not evidence that bootstrap is executable or production-ready.

## Exit criteria for a future executable bootstrap implementation

Implementation may proceed only after the organization-approved out-of-band authority source and recovery owner are concretely identified. The executable work must then be implemented as a separately reviewed phase with code, automated negative-path tests, live-environment evidence, synchronized roadmap/closure/module registers, and explicit acceptance. Until those conditions are met, the safe state is **no platform bootstrap grants provisioned**.
