# Phase 73 — Institutional Student Identity Proofing Policy

**Status:** PLANNING — DECISION REQUIRED; no identity-proofing behavior is implemented by this document.
**Delivery mapping:** DOC-049 Institutional Identity and Tenant Management; DOC-050 Identity and Access Management; DOC-052 Student Records and Enrolment.
**Depends on:** Phase 69 tenant-scoped identity binding; Phase 71 student self-read authorization; Phase 72 audited identity-link revocation.
**Module accounting:** unchanged — 32 specified, 0 complete, 7 foundation-only, 25 not started.

## 1. Purpose and boundary

Define the safe, provider-neutral policy and workflow boundary needed before an institution may bind a human account to a student record. The goal is to prevent mistaken, fraudulent, duplicate, cross-tenant or unauthorized identity links while preserving privacy, institutional control and an auditable decision history.

This is a design and decision record, not an implementation claim. Phase 72's revocation endpoint remains the only implemented lifecycle action in this scope. Do not enable first-time identity proofing or collect identity evidence until the institution has explicitly approved its policy and the acceptance gates below.

## 2. Explicit decisions required from each institution

The platform must support tenant-specific policy configuration, but must not invent the institution's answers. Each tenant must approve and version:

1. Accepted evidence classes and whether any evidence may be checked remotely.
2. Required assurance level for each identity-link use case.
3. Whether evidence is inspected in person, by an approved provider, or through another institution-approved process.
4. Authorized verifier and approver roles, including separation of requester, verifier and approver.
5. Permitted exception, escalation and appeal paths.
6. Lawful basis, notices, consent requirements where applicable, data residency and cross-border processing constraints.
7. Evidence retention, deletion, legal hold and access-review periods.
8. Whether evidence artifacts are retained at all; prefer recording verification outcome and provenance without retaining raw evidence unless policy and legal review expressly require it.
9. Required audit visibility, reporting, and institutional oversight.
10. Effective dates, policy versioning, migration and treatment of existing identity links.

Biometrics, government-ID requirements, specific documents, third-party vendors, retention durations and automated face/document matching are not defaults. They require explicit institutional approval and separate privacy/security assessment.

## 3. Proposed lifecycle states

The following are proposed workflow states, not database enum commitments:

- UNVERIFIED — no proofing decision exists; no student self-service link may be created.
- PENDING_REVIEW — a request exists and awaits an authorized verifier.
- VERIFIED — the required institution-approved checks passed; eligible for a separately authorized link-creation action.
- REJECTED — the request was declined with a bounded reason code; no link is created.
- NEEDS_INFORMATION — more information is required; access remains denied.
- EXPIRED — the request exceeded the institution-approved validity window.
- CANCELLED — requester or authorized staff cancelled the request.
- REVOKED — an existing identity link was revoked through the Phase 72 lifecycle; historical evidence is retained according to policy.

A proofing decision and an identity link are distinct records. Verification alone must not silently create a link. Link creation must re-check tenant, student resource, verified account membership, policy version, authorization and uniqueness at commit time.

## 4. Trust and data model principles

The eventual implementation should model, at minimum, tenant-scoped proofing requests, policy versions, verifier decisions, provenance references and identity-link transitions. Final schema fields and indexes require a migration design review.

- Tenant identity comes only from verified request-scoped membership context.
- Student resource and account membership must both be resolved inside the same tenant.
- No caller-supplied tenant ID, verification outcome, approver identity, policy version or audit metadata is trusted.
- Use immutable decision events and explicit state transitions; do not overwrite prior decisions.
- Enforce one active identity link per governed uniqueness scope using database constraints and concurrency-safe writes.
- Never perform cross-tenant person matching by default. Any future cross-institution matching requires separate approved governance and legal review.
- Store the minimum data needed to demonstrate the decision. Avoid raw document numbers, images, biometric templates and secrets in ordinary application records, logs or audit payloads.
- If evidence artifacts are expressly approved for retention, use a separately governed encrypted object-storage boundary, strict access grants, access logging, malware/content validation, retention enforcement and deletion verification. No artifact-storage provider is selected here.
- Audit records contain privacy-safe reason codes and references, not raw evidence. Audit persistence failure must fail closed and must not leave a partially committed identity transition.

## 5. Proposed workflow

1. An authenticated requester initiates a tenant-scoped proofing request for a student resource; the platform derives actor and tenant context from verified membership.
2. The service checks for conflicting active links and pending requests without revealing another person's account or cross-tenant existence.
3. The request is assigned to a verifier authorized by the active tenant policy. Requester/verifier/approver separation is enforced where policy requires it.
4. The verifier performs only the approved evidence checks through the approved process; the application records the policy version, outcome, actor, timestamp, bounded reason and minimal provenance.
5. A second approver reviews the decision when required by policy.
6. A verified request becomes eligible for a distinct identity-link creation command. The command revalidates all preconditions and writes the link and audit evidence atomically where supported.
7. Rejected, pending, expired, cancelled, revoked or otherwise ineligible requests never grant student self-service access.
8. Corrections, transfers, duplicate resolution and re-linking use explicit, separately authorized workflows; they do not mutate history or bypass revocation.
9. The student workspace displays only privacy-safe status and next steps permitted by policy; it never exposes verifier notes, evidence artifacts or another person's identity.

## 6. Authorization and threat controls

- Deny by default; use distinct policy actions for request, read-own-status, review, verify, approve, link, correct, transfer, resolve-duplicate and revoke.
- Enforce tenant scope and resource-level authorization on every read and write, including background jobs and exports.
- Prevent self-verification and enforce separation of duties according to the tenant policy.
- Protect against enumeration: responses for unknown, foreign-tenant and unauthorized student resources must not reveal existence.
- Apply idempotency to exact-intent retries and concurrency-safe conflict handling to simultaneous requests.
- Revalidate authorization and policy version at commit time to prevent stale approvals.
- Fail closed on audit-write failure; test exact rollback or transaction abort behavior.
- Rate-limit and monitor proofing initiation and review operations without logging sensitive evidence.
- Ensure revoked and pending links cannot access the student released-result history endpoint or any other student self-service resource.
- Require step-up authentication for privileged review/approval only where the approved security policy specifies it; do not assume a particular MFA provider.

## 7. Interface scope

The planned staff workspace should provide a tenant-scoped proofing queue, status filters, request detail with minimal permitted evidence metadata, verifier/approver actions, conflict warnings, reason capture, decision history and audit references. The student workspace should provide request status, institution-approved instructions, accessible error recovery and a clear support route.

The interface must not display raw evidence by default, expose peer student data, or allow a reviewer to bypass authorization through client-side controls. All state changes must be backed by server-side policy checks. Responsive web/PWA presentation must follow the approved ULMS visual baseline.

## 8. Acceptance and verification gates

Implementation cannot start until institutional decisions in Section 2 are recorded and reviewed. Before release, require:

- Policy schema validation, versioning and migration preflight with no silent historical rewrites.
- Replica-set integration tests for transactions, uniqueness, concurrency, rollback and migration behavior.
- Negative authorization tests across tenant boundaries, roles, resource IDs, stale policy versions, exports and workers.
- Enumeration-resistance tests for foreign-tenant and nonexistent identities.
- Tests proving pending, rejected, expired, cancelled and revoked identities cannot access student data.
- Tests for requester/verifier/approver separation, policy changes during review and exact-intent idempotent retries.
- Audit integrity and audit-failure rollback tests, with no sensitive evidence in logs or audit records.
- Retention/deletion and artifact-access tests if artifact retention is approved.
- Accessibility, localization/time handling, privacy review, threat-model review and institutional user acceptance.
- Post-merge CI on the exact main commit; live database and deployed-environment acceptance tracked separately.

## 9. Out of scope until separately specified

This phase does not define national identity schemes, biometric processing, third-party identity providers, document types, cross-institution identity federation, student transfer semantics, duplicate merge semantics, appeal deadlines, or evidence retention durations. These require separate institutional decisions and may require later implementation phases.

## 10. Exit criteria

Phase 73 may be marked implemented only when the institution-approved policy model, secure request/review/verification/approval workflow, audited identity-link creation, negative-access guarantees, migrations, integration tests, accessible interfaces and operational controls are delivered and verified. Even then, DOC-049, DOC-050 and DOC-052 remain foundation-only until their complete module acceptance criteria are met.
