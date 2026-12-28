# ULMS Autonomous Parallel Engineering — Live Refresh (2026-12-28 07:27 +03:00)

This companion record mirrors the current programme evidence. It does not replace the canonical module catalogue or repository-specific implementation records.

## Verified repository state
- Primary: `developulms/ulms`, main `9d57fa63059fa0adc98b0fb7d7e2a57ea88f660b`, pushed 2026-12-28 04:25:53 UTC.
- Companion: `helloinnovators4/ulms`, main `4530e1fdcd7fcf81a9b641129a9d9378addec715`, pushed 2026-12-28 04:18:39 UTC.
- Recursive trees: primary 1,392 entries; companion 596 entries. These are tree entries, not module completion measures.
- Both connected repository accounts report admin/maintain/push access. Both repositories use `main`.
- Architectures differ: primary uses `services/api`, `packages/`, `infra/`, lower-case `docs/`; companion uses `apps/api` and `DOCS/`. Reconcile contracts and behavior, not by wholesale copying.

## Programme accounting
- Preserve 91 atomic modules across 16 workstreams.
- Latest dated canonical catalogue snapshot inspected: 91 In Progress, 0 Planned, 0 fully implemented and verified.
- No new module acceptance or production acceptance was established by this refresh.
- Older 12 In Progress / 79 Planned figures are historical and superseded.
- In Progress means active/partial delivery, not completion.

## Exact-head workflow evidence inspected in primary repository
- PR #1299, COM-002 persisted-membership validation, head `d64e266842254033feaa4d6f235399577ac0aad3`: CI, API container, CodeQL, dependency review and repository governance all completed successfully.
- PR #1301, FIN-007 ISO 4217 validation, head `6e19d9182242f9950f5a296a474b3d6f6f2a6f8a`: CI, API container, CodeQL, dependency review and repository governance all completed successfully.
- Both remain draft. Their recorded base SHA is `b6084c5d54471c6233ce95f7e5fc3ce950fbc30c`, while current primary main is newer. Rebase/update and rerun exact-head checks before promotion. Do not treat focused CI as module acceptance.
- Primary mainline #1304 hardens finance ledger posting against sparse and proxied arrays; its observed repository-governance push workflow completed successfully. Primary #1303 expands ACA-001 term-dependency domain tests. These are bounded increments.

## Parallel work to continue
1. Refresh open PR heads, merge bases, dependency stacks, reviews, review threads and exact-head workflows. Preserve drafts until acceptance gates pass.
2. Continue trusted tenant context, identity/session lifecycle, RBAC/ABAC, MFA, privileged worker identity and audit.
3. Close MongoDB tenant-scoped persistence, migration/index governance, replica-set cross-tenant tests, transaction rollback/retry and outbox/inbox dispatch parity.
4. Continue admissions, academic, learning, gradebook/records, finance, library, people, student-services and communications.
5. Continue MAC/MAD, provider adapters, deployment execution/rollback, developer APIs/SDKs, offline synchronization and device trust.
6. Connect frontend journeys to authenticated APIs; preserve explicit unavailable/partial/error states and accessibility requirements.
7. Reconcile accepted increments into both repositories' catalogues, workstream registers, frontend traceability and live-acceptance evidence.

## Acceptance controls
A module remains In Progress until implementation, API/persistence integration, tenant and authorization controls, audit/events, idempotency/concurrency/failure recovery, relevant unit/contract/replica-set/browser/device tests, accessibility, telemetry, runbooks and synchronized documentation pass. Production acceptance additionally requires live authenticated deployment and operational evidence.

## Evidence boundary
This is a live repository and workflow refresh, not a claim that code for every workstream was changed in this turn, all 91 modules are complete, or a production deployment is accepted. External credentials, institution policy decisions and live infrastructure acceptance remain explicit dependencies.


## Follow-on code increment — MAC-002 configuration input hardening
- Primary main received a focused implementation increment in `services/api/src/platform-admin/platform-configuration-policy.ts`: strict allowlisted data-record snapshots, rejection of unknown/symbol/accessor/non-enumerable properties, rejection of sparse or decorated arrays, explicit normalized output fields (no caller object spread), strict scope/value schemas, and safe policy evaluation without reading untrusted getters.
- Added regression coverage in `services/api/test/platform-configuration-policy.test.cjs` for injected fields, accessors, sparse arrays, explicit immutable output and non-propagation of untrusted properties.
- Primary code commits: `8ceae31ed5321ec1b6786700394ea98da5d8a835` (policy and tests), followed by `ef4c2199f2c6fe22c19dd6c58211f2f6c7019a61` (proxy/accessor trap hardening).
- Verification boundary at refresh: the primary CI workflow is still running its three-member MongoDB replica-set setup; TypeScript typecheck, workspace build and test steps have not yet started. CodeQL, API image and governance workflows are queued/pending. No passing result is claimed yet.
- Companion parity: the companion tree currently has MAC authorization/demo-data controllers and runtime configuration, but no matching versioned platform-configuration policy/service. Do not copy the primary `services/api` implementation into `apps/api`; implement a native companion equivalent against its own service, tenant-context and audit abstractions before claiming parity.

- Follow-up hardening commit: `bcbf414ac90b390a1df65375fb4b1d58326562a5` caps configuration-array length at 100 before snapshot iteration. The exact-head CI, CodeQL, API-image and governance runs for this final code head were queued at the last inspection; no passing result is claimed.


## Superseding parallel implementation refresh — 2026-12-28 04:45 UTC

### Current mainline references
- Primary `developulms/ulms`: main `b476fef595cb714efe08da4443cec6f0cfca8768`.
- Companion `helloinnovators4/ulms`: main `586747f43bb7f59a8478b88a125ae8519ef31e30`.
- This section supersedes earlier main-SHA and pending-CI statements above where they conflict. The 91-module programme count remains a scope inventory, not acceptance evidence.

### New primary-repository implementation branches
- PR #1305 (COMM preference patch snapshotting), exact head `3a919d73225ecc347aa90f5e472c380dea859e57`: CI, CodeQL, dependency review, API container and governance all completed successfully. PR remains draft; no merge or module acceptance claimed.
- PR #1306 (FIN-007 supported ISO 4217 validation), exact head `70342810e00ee28b69549955390fe31febab972d`: current-main replacement for stale draft PR #1301; exact-head workflows were in progress at refresh.
- PR #1307 (COM-002 persisted membership recipient validation), exact head `4dbfab5313446e4d65a5a1a6b366db9775a56044`: current-main replacement for stale draft PR #1299; exact-head workflows were queued at refresh.
- Older draft PRs #1299 and #1301 remain open pending validation of their current-main replacements. They must not be merged on their stale bases.

### New companion-repository implementation branch
- PR #448 (native `apps/api` MAC tenant authorization policy input normalization), exact head `190e02d89fad01180540b7294c58bf339b2b4906`: ULMS CI (`pnpm docs:check`, lint, typecheck, test, build and three-member MongoDB replica-set transactional rollback acceptance), CodeQL, dependency audit and repository governance all completed successfully.
- PR #448 remains draft. This is focused policy-input hardening, not full MAC or platform acceptance.

### Cross-repository implementation boundary
- The primary communications and finance/announcement increments remain native to `services/api`; companion MAC work remains native to `apps/api`. No wholesale code copying was performed.
- Draft status is preserved even where focused CI passes. Merge only eligible non-draft changes after exact-head checks and required reviews; no draft has been merged by this refresh.
- No new module was promoted to fully implemented/verified. Remaining acceptance gaps include end-to-end authenticated journeys, durable persistence and lifecycle integration, cross-tenant replica-set tests for each module, dispatch-time recipient re-resolution and consent enforcement, provider live certification, browser/device acceptance, deployment and operational runbooks.

### Next parallel lanes
1. Finish exact-head CI for primary PRs #1306 and #1307; fix any failures and close stale duplicate drafts only after their replacements are verified.
2. Continue MAC/MAD configuration, worker identity, audit and native companion parity beyond policy input validation.
3. Continue identity/session, tenant-context and authorization integration; expand replica-set isolation and outbox/inbox recovery acceptance.
4. Continue finance ledger/reconciliation lifecycle, academic progression, learning/gradebook, library, communications dispatch and offline sync as independent workstreams.
5. Reconcile all code increments and test evidence into the canonical 91-module register and both repository-specific workstream records.
