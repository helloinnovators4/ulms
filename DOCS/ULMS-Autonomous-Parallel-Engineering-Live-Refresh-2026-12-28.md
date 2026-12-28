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


## Further parallel implementation refresh — 2026-12-28 04:50 UTC

### New companion FIN-002 lane
- Draft PR #449: `feat/fin-002-ledger-policy-current-main`, exact head `d76f2f3a3efcc5382b71314704fe1acc0eaaef26`, based on current companion main `66ce261773f717e0993b9a52bba28238cd7c8dfc`.
- Adds native append-only student-account ledger policy and Jest coverage: debit/credit minor units, tenant/account/currency scope, canonical chronology, duplicate entry/idempotency identifiers, safe balance arithmetic, exact one-time reversals, historical integrity, defensive snapshots and supported ISO 4217 currencies.
- Additional hardening rejects proxies before reflection, detached/frozen history snapshots, decorated/sparse/subclassed arrays and history exceeding 10,000 entries.
- Exact-head companion CI passed, including typecheck/lint/tests/build and three-member MongoDB replica-set transactional audit rollback; CodeQL, dependency audit and governance passed.
- PR #446 remains open as a stale-base predecessor and is not the active branch for this change. FIN-002 is still In Progress: no transactional service, durable idempotency, tenant/account authorization, audit/outbox integration, finance UI or full acceptance is claimed.

### New primary FIN-004 lane
- Draft PR #1309: `fix/fin-004-fee-schedule-input-boundaries`, exact head `4f5c7afc48f54e741022f753dc7adf18bd3bfa29`, based on current primary main `89d18d341f0b079fce1a86ea98277fefc8bc9516`.
- Hardens fee-schedule and fee-line input normalization and publish/retire transitions: own-data-property snapshots, allowlists, proxy/accessor rejection, dense native arrays bounded to 100 lines, integer minor-unit totals, current-state total revalidation and lifecycle audit-state validation.
- Regression tests cover hostile proxies/accessors, sparse/decorated/subclassed arrays and forged persisted totals.
- Exact-head CI, CodeQL, dependency review, API image and governance were queued/in progress at this refresh; do not mark as passed until all exact-head workflows conclude successfully.
- FIN-004 remains In Progress: authorized service integration, reference resolution, durable version concurrency, MongoDB transactional audit/outbox, permissions, UI and replica-set/browser acceptance remain open.

### Current exact-head status for earlier primary lanes
- PR #1306 FIN-007 ISO 4217 validation, head `70342810e00ee28b69549955390fe31febab972d`: CI, CodeQL, dependency review, API image and governance passed.
- PR #1307 COM-002 membership recipient boundary validation, head `4dbfab5313446e4d65a5a1a6b366db9775a56044`: CI, CodeQL, dependency review, API image and governance passed.
- PR #1305 communication preference snapshot hardening, head `3a919d73225ecc347aa90f5e472c380dea859e57`: all required exact-head checks passed.
- PR #448 companion MAC tenant policy normalization, head `190e02d89fad01180540b7294c58bf339b2b4906`: all required exact-head checks passed.
- All remain draft PRs; no merge or full-module acceptance is asserted.

### Parallel work continues
- Continue identity/session and trusted tenant-context integration, MAC/MAD governance and worker audit, finance ledger-to-payment/refund/reconciliation integration, academic progression and gradebook lifecycle, communications dispatch and consent, library circulation, offline device synchronization and deployment operations as distinct work lanes.
- Reconcile implementation and acceptance evidence to the canonical 91-module register; policy-level CI alone is not module completion.


### 08:45 UTC parallel delivery refresh

- Primary FIN-007 PR #1306 and COM-002 persisted-recipient validation PR #1307 are now merged to primary main (merge commits `1ccd7ab6bfe31aeab1d57d5aef4930b9127663bf` and `0f222541cfd6674e66eb829ae61b23cfd5356a0c`). Their exact-head CI, CodeQL, dependency review, API image and governance checks passed before merge.
- Primary FIN-004 PR #1309 is also merged; its separate acceptance gaps remain tracked in the module documentation.
- Primary draft PR #1312 (`fix/fin-002-iso4217-ledger-currency`, head `54d350a20d2e76dcdc2a4cda479660b70383bf4a`) adds ISO 4217 runtime currency membership checks to both new student-ledger entries and historical ledger reconstruction, plus a forged-history regression and FIN-002 doc update. Governance, dependency review and API image passed at this refresh; ULMS CI and CodeQL were still running. Do not mark the PR green until those exact-head checks conclude.
- Companion FIN-002 ledger policy PR #449 is merged. Superseded stale-base predecessor PR #446 was closed; its additional historical-currency regression was preserved as companion draft PR #453 (head `b6333d3cab2490da6ab017990cdd32a34521b8ec`). All PR #453 checks were queued at this refresh.
- Companion MAC policy PR #448 remains open and draft; its code-head checks passed. It is not a merged or accepted module.
- FIN-002 remains In Progress in both repositories. Currency validation and append-only pure policy are not transactional posting: tenant-bound authenticated services, durable idempotency, replica-set transactions, immutable audit/outbox, fee/payment integration, finance UI and end-to-end acceptance remain outstanding.
- Catalogue status must be evidence-based; no module is upgraded to fully implemented solely from policy-level tests or a green pull request.


### 09:00 UTC parallel engineering delivery refresh

- Primary FIN-002 currency-validation PR #1312 was promoted from draft after all five exact-head workflows passed (ULMS CI, API image, CodeQL, dependency review and repository governance), then merged to main as `32a8b10865b72a0ea1185eac2d769783559ec253`.
- Companion FIN-002 historical-currency regression PR #453 passed both ULMS CI runs, CodeQL, dependency vulnerability audit and repository governance; promoted to ready and merged as `8d2d869fee7bcbb6c547d8cc02e3ad1a5561247c`.
- Companion MAC tenant-authorization input normalization PR #448 passed exact-head CI, CodeQL, dependency audit and governance; promoted to ready and merged as `34280107cbab6ea43a0f14e8a83b5684a3629350`.
- Primary OFF-003 PR #1313 adds structured dotted-field-path validation to offline conflict decisions. It rejects empty segments and prototype-sensitive segments in both local and server change sets and includes regression coverage plus architecture documentation. The first container build exposed a malformed escaped newline in the helper; this was corrected on the PR branch. Exact-head head `9c13c2088a72edd35922f5a3db7e750a23be6c3e`: governance and dependency review passed; ULMS CI, API image and CodeQL were still running at this refresh. Do not merge until all exact-head checks pass.
- Superseded primary stale-base PRs #1299 (COM-002) and #1301 (FIN-007) were closed after their current-main replacements #1307 and #1306 were merged; no unique implementation files were discarded.
- FIN-002 remains In Progress despite the merged deterministic ledger policies and currency validation. Transactional posting, durable idempotency, tenant/account authorization, audit/outbox, payment/refund integration, finance UI and end-to-end acceptance remain outstanding.
- OFF-003 remains In Progress. The policy does not itself persist or synchronize mutations; authenticated device binding, durable mutation receipts, transactional version revalidation, tenant isolation, audit, quota/replay handling and browser/device acceptance remain open.
- MAC tenant policy normalization is merged as a bounded input-policy increment, not full MAC acceptance. Privileged control-plane service integration, authorization enforcement, audit, persistence and authenticated UI acceptance remain separate work.


### 09:15 UTC OFF-003 merge and library security follow-up

- Primary OFF-003 PR #1313 passed all five exact-head workflows (ULMS CI, API container image, CodeQL, dependency review and repository governance) and was merged to primary main as `5afc7899639665e50706c84ab1315e53491840f3`.
- Primary PR #1314 (`fix/library-proxy-evidence-boundary`) adds Proxy rejection before reflection/property access in library hold and circulation command/evidence parsing, current lifecycle records, and trusted hold queue arrays. Added regression tests that assert hostile proxy traps are not invoked, and documented the boundary in LIB-001.
- PR #1314 head at this checkpoint: `b1f6a8ad2fbe475951eff4abcbe7650ad63ea478`. Governance, dependency review, API container image and CodeQL passed; ULMS CI was still executing its test suite. Typecheck and workspace build had passed. Keep the PR draft and do not merge until the complete exact-head CI run passes.
- The companion repository currently has no matching library circulation/hold policy source paths; this is an architecture/catalogue parity gap, not evidence that the primary implementation has been ported. Do not copy primary files into the different companion architecture without a native module design.
- OFF-003 remains In Progress: this field-path policy does not supply authenticated device/session binding, durable mutation receipts, transactional version revalidation, tenant isolation, audit, replay controls or browser/device acceptance.
- LIB-001 remains In Progress: hold/circulation policy hardening does not provide durable transactional queue sequencing, copy inventory, fine/fee integration, audited service endpoints, replica-set concurrency acceptance or browser workflows.


### 09:30 UTC parallel delivery — companion FIN-006 and primary LIB-001

- Primary OFF-003 PR #1313 is merged as `5afc7899639665e50706c84ab1315e53491840f3`.
- Primary LIB-001 PR #1314 corrected its regression test after CI exposed a legacy test that expected a benign Proxy to be accepted. The policy intentionally rejects Proxy-backed evidence before reflection, so the test was updated to assert fail-closed behavior. Corrected head: `4d9729e47dce2590a70c3d649cd7a76be2677f61`. Governance passed; other exact-head workflows were still running. Previous head CI failed on the contradictory test; hold merge until all corrected checks pass.
- Companion FIN-006 PR #454 adds detached strict snapshots and validation of current refund transition records before lifecycle field reads, with tests for Proxy/accessor/inherited/decorated records across review, submission and verified provider outcome transitions. Head: `f1fe87388bbe205569d6c85d36e58dbb055b17cd`. CI/security workflows were queued or running; no merge yet.
- Companion implementation is native to `apps/api`; primary library work is native to `services/api`. Do not copy architecture-specific files across repositories.
- Both module increments remain partial pending durable transactional persistence, authorization, audit/outbox and replica-set/browser acceptance.
