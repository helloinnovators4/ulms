# ULMS parallel engineering programme checkpoint — 2026-12-29

This is the companion repository's native checkpoint for the 91-module programme across 16 workstreams. It records a live baseline and acceptance controls; it does not declare modules complete.

## Programme controls

- Preserve all 91 canonical modules and all 16 workstreams. Continue active and planned/partial work in parallel.
- Keep implementations native to this repository's apps/api and DOCS/ conventions; reconcile behavior with developulms/ulms without wholesale copying.
- The latest inspected canonical 91-module register records 91 In Progress, 0 Planned and 0 fully verified. In Progress means partial/active delivery, not completion.
- Do not infer completion from scaffolds, routes, mocks, documentation or isolated green unit tests.

## Parallel work lanes

1. Platform/tenant foundations; 2. identity/access; 3. academic administration; 4. learning operations; 5. grades/records; 6. student/staff/faculty; 7. finance/payments; 8. library; 9. communications; 10. MAC; 11. MAD; 12. integrations/orchestration; 13. developer APIs/SDKs; 14. offline/device; 15. operations/reliability/deployment; 16. analytics/reporting/search.

Advance each lane from policy/scaffold foundations toward authenticated domain services, tenant-scoped MongoDB persistence, controlled migrations/indexes, transaction-coupled audit/outbox, idempotency/concurrency/recovery, accessible frontend journeys, telemetry/runbooks and replica-set acceptance.

## Acceptance gates

A module remains In Progress until applicable evidence proves complete lifecycle behavior, authentication and authorization, immutable tenant scoping, durable persistence, audit/event coupling, failure recovery, unit/contract/replica-set tests, frontend acceptance, operational readiness and synchronized documentation. Production claims additionally require live authenticated deployment and end-to-end evidence. External credentials and tenant policy decisions remain explicit dependencies.

## Repository reconciliation

Refresh open PR base ancestry, stacked dependencies, review threads and exact-head CI before promotion. Preserve drafts where review or acceptance is incomplete. Record exact commits, changed paths, test evidence and workflow IDs. Explicitly classify whether each primary increment has companion parity, is blocked by architecture differences, or is intentionally primary-only.

## Verified baseline at initial checkpoint

Companion main head inspected: ffc8f09bd4d77efad96691d32e0ddad6c08fe30d. Primary main head inspected: 2a0a56256490a52e73e58d7db3e258116a6ebffc. Tree-entry counts and open-PR counts are inventory signals only, not completion measures.
## Live follow-up — 2026-12-29 00:20 UTC

A fresh GitHub read after this checkpoint confirmed additional parallel implementation branches and exposed a necessary distinction between the checkpoint baseline and current repository activity.

### Newly observed primary implementation PRs

- #1330 — MAC configuration snapshot proxy-boundary rejection.
- #1329 — finance payment-event history detachment and validation.
- #1328 — financial-award evidence boundary hardening.
- #1327 — LRN-007 attendance identifier type guards.
- #1326 — LIB-001 catalogue subject/schema alignment.
- #1325 — FIN-006 persisted refund idempotency-key validation.

All six were open and draft at the time of this follow-up. They are focused increments, not module acceptance.

### Newly observed companion implementation PRs

- #460 — finance prior payment-event snapshot/validation parity.
- #459 — FIN-006 persisted refund idempotency-key validation parity.

Both were open and draft at the time of this follow-up. Companion PR #460 provides a direct parity signal for primary PR #1329; the other new primary changes still require explicit companion parity review.

### Execution controls

- Keep both repositories moving in parallel; do not treat the companion as a passive mirror.
- For each new primary change, record whether companion parity is required, already implemented, blocked by architecture differences, or intentionally primary-only.
- Review exact PR heads, diffs, required checks and base ancestry before merging or declaring acceptance.
- Prioritize security-sensitive evidence snapshots, proxy/accessor rejection, identifier validation, persisted idempotency and cross-tenant authorization boundaries across every affected workstream.
- The observed open-PR inventory remains subject to refresh; PR counts are workload signals, not completion metrics.
## Exact-head verification and companion parity — 2026-12-29 00:24 UTC

### Primary PRs with successful exact-head workflows

- #1330, head `0b3ca5742fbd207b1ba15d8cbbb1a54b9233ebee`: ULMS CI, API container image, CodeQL, dependency review and repository governance succeeded.
- #1329, head `66c215141e2dc3a4bdcd683aeb3438a84d6b1927`: the same five workflows succeeded.
- #1328, head `6f3c3fc715e9ee506f8c623981b4107fd0206993`: the same five workflows succeeded.
- #1327, head `7020730567135f30b1fc9d708ce73b0199bdd56a`: the same five workflows succeeded.
- #1326, head `da288dddf57c72479b27a27d1b6cb75386f311ec`: the same five workflows succeeded.
- #1325, head `c04da531dc7387b4e7707201c7c44a02f6df95d6`: the same five workflows succeeded.

### Companion PRs with successful exact-head workflows

- #460, head `4bb451f79b0c7e35ba3856f7b4e2061f009daaaf`: ULMS CI, CodeQL, dependency vulnerability audit and repository governance succeeded.
- #459, head `aa7355e5028a0512fa7133df0a6dcea9c03bcd5e`: the same four workflows succeeded.

### New companion MAC implementation

- #461 adds `apps/api/src/platform/platform-config-registry-policy.ts` and adversarial tests in `platform-config-registry-policy.spec.ts`, as the companion-native counterpart to primary #1330.
- Exact head: `6d52f5a2b5380c6d565a433bc509166883801cb1`.
- At the time of this checkpoint refresh, its checks were queued/in progress; no passing result is claimed.
- This is a validation-policy foundation only. It does not yet wire persistence, authenticated MAC commands, tenant authorization, audit/outbox, or frontend workflows.

All PRs listed above remain drafts. Green focused workflows do not establish module acceptance or authorize merging. Continue review, exact-head verification, integration and cross-repository parity before promotion.
### MAC parity correction — 2026-12-29 00:25 UTC

Companion PR #461 received a follow-up correction after its first exact-head typecheck identified an array-length descriptor typing error. The source now reads the array length through `Object.getOwnPropertyDescriptor(value, 'length')?.value`.

- Corrected PR head: `386f95ed844545d93d4abbe593cb37ff794dd760`.
- The earlier intermediate head `6d52f5a2b5380c6d565a433bc509166883801cb1` had a failing TypeScript check; that head is superseded and must not be treated as passing.
- New exact-head checks for the corrected commit were queued/in progress at this refresh. No success is claimed until they complete.
- Keep PR #461 draft; inspect the latest typecheck, unit-test, build, CodeQL, dependency and replica-set results before any promotion.

### MAC array-validation regression and follow-up — 2026-12-29 00:26 UTC

The first full ULMS CI run on #461 head `386f95ed844545d93d4abbe593cb37ff794dd760` passed lint and typecheck, and the three-member MongoDB replica-set/audit-rollback job passed. Its API Jest suite exposed an over-escaped digit-class regular expression in the array-key allowlist, causing valid arrays to be rejected and three policy tests to fail. The implementation was corrected to use the intended `/^\d+$/` source expression (one JavaScript digit-class escape), committed as `e63711507698a2da802f9b75544c9102c6db74f0`. Exact-head `verify` and `mongo-replica-set` checks for this corrected commit were queued at the time of this note. Do not mark PR #461 green until all required checks finish successfully; rerun the complete suite and build.


### MAC array-budget assertion follow-up — 2026-12-29 00:27 UTC

The corrected-head `verify` job ran the API suite and reduced the earlier three policy-test failures to one: the implementation correctly bounded a 2,001-element array, but emitted a generic bounded-array message while the test expects the explicit node-budget error. All other API suites passed (90 passed, 1 skipped; 648 tests passed, 8 skipped, 1 failed). CodeQL, dependency audit, canonical-register validation, TypeScript analysis and one MongoDB replica-set run passed; the latest replica-set run was still running. Updated the array-length guard to emit the same explicit maximum-node-count error used by the recursive budget check. New source head: `d16375805a0e9f3b10d968e1c2e2a5fd67a6d82d`; exact-head CI had not yet appeared at documentation time. PR #461 remains draft.


### PLT-003 companion persistence-schema increment — 2026-12-29 00:31 UTC

Expanded companion PR #461 beyond input normalization. Added `apps/api/src/database/migrations/platform-configuration-registry-20261229.ts` and its Jest spec, creating a strict `platform_configurations` schema with explicit platform-versus-tenant scope/tenantId constraints, bounded key/revision/audit metadata, and indexes for unique revisions, one current revision per scope/key, and history lookup. The migration fails closed unless the existing `platform_audit_events` collection has a strict validator and refuses an existing registry collection with validator drift. Registered migration version `202612290002` in `schema-migration-runner.ts` and added runner registration coverage in `schema-migration-runner.spec.ts`. This schema layer does not implement atomic revision promotion, tenant/platform authorization, transaction-bound audit/outbox writes, MAC API/UI or Vercel synchronization. Exact-head CI for the resulting branch is pending; do not mark PLT-003 or MAC-002 accepted.


### FIN financial-award policy parity increment — 2026-12-29 00:45 UTC

Opened companion draft PR #462 (`parity/fin-award-evidence-policy-20261229`) as the native `apps/api` counterpart to primary PR #1328. Added `financial-award-policy.ts` and Jest coverage for immutable draft proposal validation, scholarship/sponsorship/waiver categories, safe fixed minor-unit and percentage bounds, bounded identifiers/rationale, valid ordered UTC calendar dates, proxy/accessor rejection before executing traps, maker-checker approval evidence, and detached frozen approval snapshots. The companion had no financial-award policy files on `main`; this is a policy foundation only, not a lifecycle implementation. Tenant-bound authorization, funding/eligibility resolution, transactional persistence, maker-checker workflow orchestration, audit/outbox, APIs/UI and live acceptance remain outstanding. Exact-head CI is queued; do not mark FIN financial awards accepted.

### PLT-003 CI follow-up — 2026-12-29 00:45 UTC

Companion PR #461 exact-head ULMS CI, CodeQL, repository governance and MongoDB replica-set test are successful on `a72baa8f7884d32ea169e43ea4bab4c5f2edeccf`; dependency vulnerability audit remains pending. PR remains draft and unaccepted pending that audit and review.

 
### LIB-001 primary/companion contract reconciliation — 2026-12-29 01:10 UTC

Updated companion PR #455 to match the primary library create-command contract rather than a divergent generic catalogue shape. Required fields now include accession number, title, creators and supported material type; the companion accepts the same material types, applies primary-aligned accession/title/array/year bounds, normalizes ISBN, treats subjects as optional and defaults them to an empty list. Tests now exercise the contract boundary, immutable tenant-bound snapshots, hostile reflection, array edge cases and bibliographic validation. PR #455 remains draft; exact-head CI is running and service/controller persistence, holdings/circulation, transactional audit/outbox, frontend and live acceptance remain outstanding.

### FIN financial-award policy verification correction — 2026-12-29 01:10 UTC

PR #462's first full CI run exposed a date-regex escaping defect in the newly added award policy; the date validator was corrected. A subsequent lint run exposed an ESLint `no-control-regex` violation; bounded control-character detection was rewritten using character-code checks. A revoked-Proxy ordering defect was also corrected so Proxy detection precedes `Array.isArray`, with regression coverage for revoked proposal and approval inputs. The latest exact head is `60b89de71141ac466e1b18c87a15fa0e6a203b77`; fresh CI is pending/starting. No module acceptance is claimed.

 
### LIB-001 test correction — 2026-12-29 01:20 UTC

The first run for the schema-alignment increment exposed an incorrect ISBN-10 test fixture (the sample check digit was invalid), not a policy implementation defect. Replaced it with a checksum-valid ISBN-10 fixture and retained the normalization assertion. The exact current PR #455 head is `abc8279c29bfaf13c773eae17f3d9aec1019f144`; fresh CI checks are queued/running. Earlier failed run is retained as diagnostic evidence; do not treat it as a pass.

 
### PLT-003 MAC registry exact-head verification completion — 2026-12-29 01:25 UTC

Correction to the earlier pending-audit note: companion PR #461 head `a72baa8f7884d32ea169e43ea4bab4c5f2edeccf` now has successful exact-head results for ULMS CI, MongoDB replica-set, CodeQL, dependency audit, canonical register validation and TypeScript/JavaScript analysis. PR remains draft and is not merged or module-accepted; review and remaining authenticated config lifecycle, atomic revision promotion, audit/outbox, MAC UI, Vercel synchronization and end-to-end acceptance are still required.

 
### FIN financial-award policy exact-head CI completion — 2026-12-29 01:30 UTC

Companion PR #462 exact-head `60b89de71141ac466e1b18c87a15fa0e6a203b77` now passes ULMS CI, MongoDB replica-set, CodeQL, dependency audit, canonical register validation and TypeScript/JavaScript analysis. Earlier failed runs remain documented as diagnostic evidence; the final exact-head run is green. PR remains draft and is not merged or FIN-module accepted. Full lifecycle, tenant-bound authorization, funding/eligibility resolution, transactional persistence, maker-checker workflow, audit/outbox, API/UI and end-to-end acceptance remain outstanding.

 
### LIB-001 exact-head verification completion — 2026-12-29 03:55 UTC

Correction to the previous running status: companion PR #455 head `abc8279c29bfaf13c773eae17f3d9aec1019f144` now passes all reported checks: ULMS CI, MongoDB replica-set, CodeQL, dependency audit, canonical project register validation and TypeScript/JavaScript analysis. Primary PR #1326 head `da288dddf57c72479b27a27d1b6cb75386f311ec` also passes its exact-head checks (workspace install/typecheck/build, production API image, dependency review, CodeQL, governance and analysis). Both PRs remain draft; library service persistence, circulation/holdings, audit/outbox, frontend integration and end-to-end acceptance remain open.

### FIN-003 cross-repository payment-event history regression expansion — 2026-12-29 03:55 UTC

Expanded both primary PR #1329 and companion PR #460 tests to reject malformed prior history semantics: unsupported event type, invalid amount/currency, malformed or temporally inconsistent timestamps, unsupported verification method, empty verification identity and revoked nested event proxies. This extends parity beyond the already-added snapshot immutability, duplicate-ID and accessor checks. Latest heads: primary `188b0fb10379997bb398a2ee40b39d6ebbcf5361`; companion `6756ba8a20382e5cf4640fe5ddb7104e250b9a85`. New exact-head CI is queued/running; do not infer acceptance from the earlier green runs.

 
### LRN-007 attendance identifier and revision-boundary hardening — 2026-12-29 04:05 UTC

Primary PR #1327 head `7020730567135f30b1fc9d708ce73b0199bdd56a` now passes all reported exact-head checks: CodeQL, production API image, dependency review, workspace install/typecheck/build, TypeScript/JavaScript analysis and governance. It rejects coercible non-string identifiers before conversion/side effects and fails closed at the BSON signed-32-bit revision ceiling, with regression coverage. This is a primary-only service increment. The companion mainline currently exposes the deterministic attendance policy but no equivalent tenant-scoped AttendanceService implementation was found in the source search; do not claim service parity. Companion service/API/persistence/audit/outbox/UI work remains an explicit gap. LRN-007 remains In Progress in both repositories.


## Live mainline revalidation — 2026-12-29 04:47 UTC

This update supersedes the initial main-head and inventory observations above where they differ. It is a read-only GitHub revalidation; it does not merge or accept any module.

- Primary `developulms/ulms` main: `ecd544397e1b41b6e3c66b02390ab3a81d944a2b` (LRN-007 attendance identifier/revision-boundary hardening).
- Companion `helloinnovators4/ulms` main: `74379ea756b6bab2ac744eb9ff47107605dfc75d` (finance payment-event history validation).
- Exact-main push workflows inspected for both heads are green. Primary: ULMS CI, API container image, CodeQL and repository governance. Companion: ULMS CI, CodeQL, repository governance and dependency vulnerability audit. These checks validate the inspected commits, not all open PRs or all 91 modules.
- Recursive main trees: 1,403 paths in primary and 610 in companion; neither response was truncated.
- Current open PR inventory: 44 primary and 22 companion. All 66 observed PRs are drafts. Preserve their dependency stacks and review them individually; do not bulk-merge or close them.
- Both current frontend catalogues contain exactly 91 unique modules across 16 workstreams, all 91 recorded as In progress, 0 Planned, and 0 Accepted/verified. In progress is a delivery-state label, not evidence of completion.
- Five catalogue acceptance descriptions remain different between repositories: LRN-007, PPL-001, COM-002, OFF-002 and OPS-001. IDs, names, dependencies and status values match for these records; reconcile the acceptance evidence semantically before changing either copy.
- The 29 December baseline therefore remains an active dual-repository programme, not a finished or production-accepted product. Continue implementation in parallel, keep architecture-native changes, and attach exact-head tests and parity evidence to every increment.



### PLT-003 primary schema parity follow-up — 2026-12-29 06:14 UTC

Primary PR #1334 adds forward migration 0067 to correct a persistence mismatch: the primary policy accepted JSON-compatible scalars, arrays and objects, but the original migration 0058 validator accepted objects only. The new primary migration widens the validator, enforces platform/null versus tenant/string scope consistency and the BSON int32 revision ceiling, and fails closed on validator drift or legacy scope-inconsistent records. The companion PR #461 already has the equivalent value-type and scope validator. Its added regression coverage on head `0de148a3587ff733522da643d666217565e1c578` passes ULMS CI, CodeQL, dependency audit and repository governance. Primary PR #1334 exact-head checks were queued at this refresh; do not infer acceptance. This is schema parity only, not the complete MAC configuration lifecycle.


## Cross-repository CI verification update — 2026-12-29

The primary repository's PLT-003 forward-migration PR #1334 head `b9ae2ae27bbf3a60b666aaa352ad5c2d91e8d755` has now completed all five observed GitHub Actions workflows successfully: Dependency review, ULMS API container image, ULMS continuous integration, CodeQL, and Repository governance. Primary PR #1334 remains a draft and has not been merged. Companion PR #461's previously observed checks passed on its recorded head. These results are branch/commit scoped and do not establish live replica-set, authenticated API, MAC UI, provider synchronization, or end-to-end acceptance. PLT-003 remains In progress in both repositories.


## Additional cross-repository module hardening — 2026-12-29

- Primary REC-001 PR #722 hardens MongoDB score-history migration 0060 with `additionalProperties: false` and a regression assertion. Latest observed head `008994f00d8e3b64fe9a6029aba7a3743b352840`; draft; no exact-head CI pass observed yet.
- Primary OFF-002 PR #705 rejects sparse/accessor-backed offline arrays without invoking getters and adds tests. Latest observed head `8fc172d21d97753274bef2a3038f63d42af0f21c`; draft; workflows were queued/pending at last check.
- Companion OFF-002 PR #466 adds matching regression tests to the companion's existing descriptor-safe offline cache implementation. Latest head `b7fe7b9f8db41e0f0eeb1d964fbb2a9e15e65c0d`; draft; CI not yet verified.

These changes do not mark REC-001 or OFF-002 complete. Remaining acceptance includes explicit institutional permission grants/role matrix, replica-set transaction tests, browser IndexedDB lifecycle, authenticated scope wiring, encryption/key management, durable sync sender, cross-tab concurrency, revocation purge and offline E2E.


## Exact-head verification refresh — 2026-12-29 06:29 UTC

Cross-repository status was refreshed against current PR head commits:
- **OPS-001 primary PR #721:** head `19fcd5cfc38d1d5685a442a99bcd1e475dff93e1`; all eight recorded exact-head checks passed, including build/typecheck, governance, dependency review and CodeQL. The PR description was corrected. Durable MongoDB job storage, worker lifecycle, lease/retry/dead-letter execution, replica-set concurrency/crash recovery, cross-tenant negative tests and MAC/MAD observability remain open.
- **OFF-002 primary PR #705:** head `8fc172d21d97753274bef2a3038f63d42af0f21c`; CI and CodeQL passed; repository governance remains pending. Its branch is reported non-mergeable and requires divergence investigation before merge consideration.
- **OFF-002 companion PR #466:** head `b7fe7b9f8db41e0f0eeb1d964fbb2a9e15e65c0d`; all eight recorded checks passed, including canonical register verification, dependency audit, CodeQL, verification and MongoDB replica-set jobs. The PR description was updated with this exact-head evidence. This remains test parity only.
- **REC-001 primary PR #722:** head `008994f00d8e3b64fe9a6029aba7a3743b352840`; no exact-head checks were recorded at refresh; no pass is claimed.
- **PLT-003:** primary PR #1334 has five successful exact-head workflows; companion PR #461 has successful exact-head CI/security/governance results.

All affected PRs remain drafts and unmerged. No module is promoted to complete. Full acceptance still requires the module-specific authenticated, transactional, replica-set, browser/device and live operational gates.


## Additional parallel security-hardening verification — 2026-12-29 06:31 UTC

Three companion repository module streams were refreshed and their PR descriptions now record exact-head validation:
- **Finance evidence policies — PR #457**, head `ab85ac88a85e86d0c449772cceed0afbfed21ef4`: revoked-Proxy checks precede array reflection across payment receipt, reconciliation, refund and student-account-ledger policies. Tests cover revoked receipt/settlement, reconciliation record/array, refund/prior-refund and current-ledger/history inputs. All eight exact-head checks passed: CodeQL, TypeScript/JavaScript analysis, dependency audit, canonical register, unit verification and MongoDB replica-set jobs.
- **ACA-007 — PR #456**, head `9714c5cfa762eb49d12032ef506e8c579fce6714`: progression policy and evidence inputs fail closed on revoked proxies, reflection traps, accessors, hidden fields, symbols and unsupported prototypes. All eight exact-head checks passed, including replica-set jobs.
- **FIN-006 — PR #454**, head `c56135833b356520308be5125b6aaae245e3048d`: refund transition records are safely re-snapshotted and validated before reads across review, provider submission and verified outcome transitions. All eight exact-head checks passed, including replica-set jobs.

All three PRs remain draft and unmerged. These policy-boundary checks do not complete the underlying modules. ACA-007 still needs persistence, institution-approved progression policy, service wiring and appeals; FIN-006 still needs durable reservations, transactional ledger/outbox, authenticated provider outcomes and browser/HTTP acceptance. Finance parity across the two repositories remains a semantic audit task; selected primary equivalents exist, but equivalence is not assumed.


## Cross-repository OFF-002 branch integration note — 2026-12-29 06:32 UTC

Primary OFF-002 PR #705 is not mergeable because its feature branch diverges from its declared execution base by 30 commits ahead / 15 behind (merge base `a979154a1d11e016a257989cd2716c9d89754b64`). The primary PR description now records this measured divergence. Do not force-push, blindly rebase or merge; preserve the implementation and reconcile it deliberately against current canonical programme state. Primary exact-head CI and CodeQL passed; repository governance remains queued. Companion PR #466 remains a separate test-parity increment with all eight exact-head checks passing.


## Learning / results and current catalogue refresh — 2026-12-29 06:34 UTC

Primary mainline canonical catalogue commit `4bf37394858916cacd7f053ac6dc3c6a1be1da09` contains 91 unique module rows: **91 In progress / 0 Planned / 0 fully implemented and verified**. These are execution labels, not acceptance. Historical feature-branch snapshots such as 30/61 must not be copied over current mainline status. Companion mainline catalogue independently contains 91 rows with the same 91/0/0 status split.

- **REC-002 — primary PR #723**, head `bb5ba6811be855888af44e6ffa02bc16015ce2e4`: all six exact-head checks passed. Implements permissioned review queue, submitted-only bounded reads, metadata minimization, transactional outbox and moderation workspace queue states. Its branch is 34 ahead / 2 behind its REC-001 base; still a stacked draft. Institutional role mapping, full segregation, replica-set concurrency and browser/publication acceptance remain open.
- **LRN-006 — primary PR #694**, head `1d63b4b960084abe71529caf9825969b3ad833a9`: all six exact-head checks passed. Implements assignment grading policies, immutable grade records, MongoDB validators/indexes, outbox and responsive teaching workspace. Branch is 29 ahead / 7 behind COM-004 template-versioning base; still a stacked draft. Student release, delegated review/regrade, appeals and live replica-set/browser acceptance remain open. The stale 30/61 status statement was corrected in the PR description.
- **FIN-006 — primary PR #740**, head `8163934a67e6974e8a4849a9af60860ef11cce73`: CodeQL, governance and TypeScript/JavaScript analysis passed; workspace install/typecheck/build failed. Branch is 20 ahead / 13 behind its execution base and non-mergeable. The stale exact-head pass claim was corrected; build failure and branch reconciliation remain required.
- **FIN-003 / LIB-005 — primary PR #1270** merged 2026-12-27, adding recognized ISO currency validation to payment intent/provider outcome and fine assessment policy. This is a partial hardening increment only.
- **Companion finance/academic hardening PRs #454, #456 and #457** remain drafts with eight successful exact-head checks apiece; these do not promote FIN-006 or ACA-007 to complete.

Keep both repository catalogues aligned at 91/0/0 and preserve the distinction between implementation status and verified acceptance. Do not merge stale stacked branches on the strength of feature CI alone.


## Explicit cross-repository parity gap — 2026-12-29 06:35 UTC

The companion open programme PR #291 remains an older documentation/catalogue snapshot (its description states 25 In progress / 66 Planned) and does not include the new primary REC-002 review queue or LRN-006 assignment-gradebook implementation. The companion canonical catalogue has 91 rows at 91 In progress / 0 Planned / 0 verified complete; this is status parity only, not implementation parity. Both REC-002 and LRN-006 still require companion-native NestJS/TypeScript service/controller work, MongoDB Native validators/indexes/transactions, matching frontend workspaces, tests and exact-head CI. Do not copy primary code blindly or report parity before those deliverables are implemented and verified.


## FIN-006 refund-policy CI correction — 2026-12-29 12:06 UTC

A log-level review of the failed workspace test job for primary FIN-006 PR #740 (previous head `8163934a67e6974e8a4849a9af60860ef11cce73`) isolated four failures to the shared UTC-instant parser in `services/api/src/finance/refund-adjustment-policy.ts`. Its `String.replace` callback treated the full match as the optional fractional-seconds capture, so valid whole-second and fractional timestamps were incorrectly rejected. The parser now names the full-match argument separately and pads only the captured fractional part.

- Fix commit: `37d785a7a674ce9cad54a05061e43853d24d7c7e` on `feature/fin-006-refund-adjustment-policy`.
- Regression tests already cover whole-second and one-, two- and three-digit fractional UTC seconds, plus impossible dates.
- New exact-head CI was triggered at 2026-12-29 12:06 UTC. At this checkpoint, the three-member MongoDB replica-set startup was still in progress; the test fix is **not yet CI-verified**.
- PR #740 remains draft and based on the stale execution branch. Do not merge or claim FIN-006 complete; reconcile its feature branch and finish durable refund reservation, IAM/MFA approval, ledger/outbox, provider and browser/replica-set acceptance.


## Further parallel policy hardening — FIN-003 / LIB-005 / FIN-006 — 2026-12-29 12:20 UTC

- **FIN-006 refund approval policy:** primary PR #740 head `37d785a7a674ce9cad54a05061e43853d24d7c7e` fixes a timestamp-normalization callback bug found by inspecting the failed test logs (four UTC timestamp tests had failed on the previous head). Exact-head ULMS CI, CodeQL and repository governance now all report success. The PR remains a draft and non-mergeable because its declared base is the stale execution branch; this policy increment is not module acceptance.
- **FIN-003 payment attempt / LIB-005 fine policy:** primary PR #733 now uses the runtime's recognized ISO 4217 currency set for both payment intent/provider outcome checks and library fine assessment, instead of accepting any three uppercase letters. Existing tests explicitly reject `ZZZ`, so the prior regex contradicted the test contract. The two policy files were updated in commits `8545b32ed181641b75ef196b4761aeef2b1063c8` and `5ded290a1b60c798b51530efe70d6d756118f4ff`; the latter is the current branch head. Exact-head ULMS CI, CodeQL and repository governance were queued at 12:20 UTC; no pass is claimed yet.
- PR #733 remains draft on the stale execution base. Durable payment idempotency, provider authentication, ledger/outbox posting, reconciliation, tenant authorization and replica-set acceptance remain outstanding; library fines still require persisted institutional policy, authorized assessment/waiver, ledger posting and library lifecycle integration.

These are policy correctness increments only. Do not mark FIN-003, FIN-006 or LIB-005 complete and do not promote stale stacked branches without dependency reconciliation.


## Current-main reconciliation — currency policy and CI refresh — 2026-12-29

- **FIN-003 / LIB-005 currency validation:** the canonical `main` branch has now been independently inspected. Both `services/api/src/finance/payment-attempt-policy.ts` and `services/api/src/library/library-fine-policy.ts` already use `Intl.supportedValuesOf("currency")` membership rather than a three-letter regex. Both current-main test files already reject `ZZZ`; payment provider-outcome validation also rejects an unsupported currency. The policy correction is therefore present on current main; the older stacked PR #733 must not be promoted.
- PR #1270 was already merged on 2026-12-27 (merge commit `bcc041028cbb2b7fc21efe42c07a865b504b0f33`). Its six checks passed on head `d13bec1244d32ed964715a7db47865ea82901541`: CodeQL, dependency review, TypeScript/JavaScript analysis, production API image, workspace install/typecheck/build and required governance documents. Current-main inspection independently confirms both policy implementations and the `ZZZ` regression coverage are present. The branch's later comparison against the much newer mainline showed historical divergence; it is not an outstanding merge candidate.
- **FIN-006:** corrected timestamp parser commit `37d785a7a674ce9cad54a05061e43853d24d7c7e` has three successful exact-head checks: ULMS CI, CodeQL and repository governance. The draft remains stacked on the historical execution base and non-mergeable; this does not establish refund persistence, ledger reversal, provider disbursement or module acceptance.

This reconciliation records verified current-main state and branch safety. It does not mark FIN-003, LIB-005 or FIN-006 complete.


## Correction — PR #1270 merge state — 2026-12-29
GitHub's authoritative PR metadata confirms #1270 was already merged on 2026-12-27 at merge commit `bcc041028cbb2b7fc21efe42c07a865b504b0f33`. The earlier wording describing it as an open duplicate/non-mergeable candidate was incorrect and is superseded. The six successful checks and current-main source/test verification remain valid.

## ANA analytics privacy hardening — 2026-12-29

- **ANA metric-definition policy:** primary PR #1338 adds the sensitive-field classifier to aggregation value and time fields, closing a privacy gap where dimensions were guarded but fields such as student email, learner phone, person name, credentials, national identifiers and birth dates could still be selected for metric aggregation/time. Regression tests cover both value and time positions and retain safe business-field behavior.
- Exact PR head: `5b34718b84dad505d2121151965955950d460d43`. Five required checks were queued at the initial exact-head observation; no CI pass is claimed yet. PR #1338 is draft and targets current `main`.
- Companion repository does not yet contain the matching ANA metric-definition policy/test files, so source parity cannot be claimed. The change is documented here pending a matching companion implementation or explicit evidence that the companion has a different canonical analytics layout.
- This is a policy-definition increment only. Metric persistence, query execution, tenant enforcement, runtime minimum-cohort enforcement, dashboards, export controls and live acceptance remain outstanding. ANA remains In progress.

- Follow-up on primary PR #1338: the exact head is now `cbfc8eebcd3b21b38e968de21d06be4047ca3c8e`. The classifier also tokenizes camelCase paths, closing bypasses such as `studentEmail`, `primaryPhoneNumber`, `fullName`, `userId`, `nationalIdentifier`, `passportNumber` and `contactAddress`. The five exact-head workflows were queued on the refreshed head; no pass is claimed yet. Companion parity remains open because the matching ANA policy files are absent there.


## ANA follow-up — institutional report input hardening — 2026-12-29

- **ANA-001 primary PR #1339:** added strict own-data-property snapshots for report definitions and report-column records, and descriptor-based bounded snapshots for required-permission, column and dimension arrays. Proxy checks occur before reflective operations; accessors, revoked proxies, sparse arrays, array subclasses/decorations, symbol/unknown properties and unsupported prototypes fail closed. Regression tests verify getters are not invoked.
- Exact current PR head: `935e5c34ccb51dbbdad342a4c2ad5cbfc7bdb7fa`. At the latest observation, review dependency was queued and governance, TypeScript/JavaScript analysis, and workspace install/typecheck/build were running. No CI pass is claimed yet. PR #1339 is draft and targets current `main`.
- Companion repository still has no matching ANA institutional-report-definition policy/test files in its current tree; no source parity is claimed. This checkpoint is mirrored as documentation only.
- **ANA-004 PR #1338:** exact head `cbfc8eebcd3b21b38e968de21d06be4047ca3c8e` now has all five required workflows successful (dependency review, ULMS CI, repository governance, API container image and CodeQL). The PR remains draft and its policy-only increment does not complete ANA-004.
- ANA-001 remains in progress: persistence/versioning, query execution, tenant-scoped service/controller authorization, runtime cohort enforcement, audit/outbox, export delivery, dashboards and live acceptance remain outstanding.


## MAC-003 hostile-input hardening — 2026-12-29

- **Primary PR #1340** adds descriptor-based immutable snapshots and proxy rejection to the existing security-policy command, privileged context, approval and current-policy boundaries. Approval arrays reject holes, accessors, proxies and custom properties without invoking getters. Regression tests cover revoked/throwing proxies, hidden properties and accessor non-invocation.
- Exact head: `77e19148d00a85d3ccbdbb6f574d88d4bbebefcd`. Initial exact-head CI observation: Review dependency changes: queued; Build production API image: queued; Analyze TypeScript and JavaScript: queued; Workspace install, typecheck and build: queued; Required governance documents: queued. PR is draft, unmerged, and remains a policy hardening increment; authenticated MAC workspace, persistent policy registry, live IAM grant lookup and transaction-coupled audit/outbox are not implemented by this change.

## ANA CI refresh — 2026-12-29

- ANA-004 PR #1338 exact head `cbfc8eebcd3b21b38e968de21d06be4047ca3c8e`: CodeQL: success; Review dependency changes: success; Required governance documents: success; Build production API image: success; Workspace install, typecheck and build: success; Analyze TypeScript and JavaScript: success. It remains draft and policy-only.


## ANA-001 test correction — 2026-12-29

- First workspace run for PR #1339 exposed a CommonJS test syntax error (TypeScript-only `as any`) in the newly added hostile-array regression case; 1,619 of 1,620 API tests passed, with the single test file failing to parse. The test was corrected to use ordinary JavaScript property assignment.
- Corrected exact head: `b55247de926368816297ecf03b96d2989e7eec45`. Latest check observation: Required governance documents: queued; Workspace install, typecheck and build: queued; Analyze TypeScript and JavaScript: queued; Review dependency changes: queued; Build production API image: queued. No new-head CI pass is claimed until the rerun completes.
- ANA-001 remains draft and incomplete; the test correction does not change module acceptance status.


## Exact-head CI completion — ANA-001 and MAC-003 — 2026-12-29

- **ANA-001 primary PR #1339**, exact head `b55247de926368816297ecf03b96d2989e7eec45`: all five observed exact-head workflows succeeded — ULMS continuous integration, API container image, CodeQL, dependency review and repository governance. This supersedes the earlier queued/running observation. PR remains draft and unmerged. The strict report-definition input-boundary increment does not implement report persistence/versioning, query execution, tenant authorization, runtime cohort enforcement, audit/outbox, export delivery, dashboards or live acceptance. ANA-001 remains In Progress.
- **MAC-003 primary PR #1340**, exact head `77e19148d00a85d3ccbdbb6f574d88d4bbebefcd`: all five observed exact-head workflows succeeded — ULMS continuous integration, API container image, CodeQL, dependency review and repository governance. PR remains draft and unmerged. This is hostile-input hardening only; authenticated MAC workspace, persistent policy registry, live IAM grants, transaction-coupled audit/outbox, tenant administration UI and deployment integration remain outstanding. MAC-003 remains In Progress.
- **ANA-004 primary PR #1338**, exact head `cbfc8eebcd3b21b38e968de21d06be4047ca3c8e`: all six observed workflows succeeded, including TypeScript/JavaScript analysis. It remains draft and unmerged. Companion ANA source parity is not present in the inspected tree.
- These are commit-scoped workflow results, not full module acceptance or production evidence. No module status is promoted; replica-set, authenticated API/browser lifecycle, transaction/audit/outbox, operational and cross-repository parity gates remain applicable.


## Live repository reconciliation — 2026-12-29 17:00 UTC

### Mainline snapshot
- Primary `developulms/ulms` main: `b87ecbba5c246d6eb40dfd31b787b322020df873` (latest observed commit 2026-12-29 08:38:53 UTC); recursive tree: 1,406 entries.
- Companion `helloinnovators4/ulms` main: `7f155d4bf49438940ddc1cab184f8661616feddd` (latest observed commit 2026-12-29 08:38:56 UTC); recursive tree: 616 entries.
- Open pull requests observed: primary 47; companion 18. These counts describe the review queue, not implementation completion.
- The latest canonical 91-module catalogue snapshot inspected still records 91 In Progress, 0 Planned and 0 fully verified. This is the current label distribution, not a claim that 91 modules have complete implementations.

### Exact-head checks revalidated
- Primary PR #1340 / MAC-003 hostile policy-input hardening, head `77e19148d00a85d3ccbdbb6f574d88d4bbebefcd`: ULMS continuous integration, API container image, CodeQL, dependency review and repository governance all completed successfully.
- Primary PR #1339 / ANA-001 report-definition input hardening, head `b55247de926368816297ecf03b96d2989e7eec45`: the same five observed pull-request workflows completed successfully.
- Primary PR #1338 / analytics metric sensitive-field guard, head `cbfc8eebcd3b21b38e968de21d06be4047ca3c8e`: the same five observed pull-request workflows completed successfully in this recheck.
- All three PRs remain draft and unmerged. Focused exact-head CI success is not module acceptance; preserve the outstanding persistence, authenticated authorization, tenant isolation, transaction-coupled audit/outbox, frontend, operational and live-deployment gates.

### Cross-repository parity findings
- The companion main tree has a native platform configuration policy foundation under `apps/api/src/platform/platform-config-registry-policy.ts`, but no matching security-policy-administration policy, institutional report-definition policy or analytics metric-definition policy was found in the inspected tree.
- Primary #1340, #1339 and #1338 therefore have explicit companion parity work outstanding. Do not copy primary repository paths blindly: implement against companion `apps/api` modules, Jest conventions, native authorization/audit services and existing API boundaries.
- The companion's existing first-party learning-event policy is not a substitute for governed metric definitions or report definitions.

### Next parallel execution queue
1. Close the three identified companion policy parity gaps with native implementations and adversarial tests; run companion typecheck, Jest, build, CodeQL, dependency audit and repository governance on exact heads.
2. Refresh the primary #686 stacked 91-module execution branch and all open implementation PRs for base ancestry, merge conflicts, review threads and exact-head workflows before promoting any branch.
3. Continue finance refund/payment persistence and ledger atomicity; grade-entry/review/publication integration; library catalogue-to-circulation lifecycle; offline queue/conflict/replay; communications delivery/outbox; tenant-aware job execution; and MAC/MAD authenticated operational lifecycle in parallel.
4. Reconcile every accepted increment into the canonical 91-module catalogue, 16-workstream registers and both repositories' frontend/API traceability. Keep module status In Progress until complete acceptance evidence exists.

### Evidence boundary
This update records read-only repository and workflow observations plus explicit parity gaps. It does not claim that code was changed in all workstreams, that any of the three draft PRs was merged, or that any module or production deployment is accepted.


## Companion parity implementation opened — 2026-12-29 17:06 UTC

- Companion PR [#469](https://github.com/helloinnovators4/ulms/pull/469), head `934478ee6ec728e19f4d795e4b6e0c4c21616453`, adds native `apps/api/src` counterparts for the three primary policy increments recorded above: MAC security-policy administration, ANA institutional report-definition validation and ANA metric sensitive-field protection.
- Six files were added: three policy modules and three Jest regression suites. The work is on companion branch `parity/ana-mac-policy-hardening-20261229`; the PR is open, draft, unmerged and currently mergeable.
- Companion ULMS CI for the exact head was observed In Progress at 17:06 UTC. No passing result is claimed until the workflow completes. The PR remains draft pending full test/build/security checks and review.
- The new policy modules remain validation foundations; persistence, authenticated service/controller wiring, tenant-scoped runtime enforcement, transaction-coupled audit/outbox, analytics query execution and end-to-end MAC/reporting journeys remain outstanding.

## Documentation checkpoint workflow status — 2026-12-29 17:06 UTC
- Primary documentation PR #1324 exact-head ULMS CI was still In Progress; dependency review, CodeQL and repository governance had completed successfully. Do not mark the documentation PR fully green yet.
- Companion documentation PR #458 exact-head ULMS CI, CodeQL, dependency vulnerability audit and repository governance were all observed successful.
- These are documentation-checkpoint workflow results and do not alter any module's acceptance status.


## Exact-head workflow status correction — 2026-12-29 17:08 UTC

This entry supersedes the earlier checkpoint's workflow summary for the documentation PRs because both documentation branches received a second commit after the first check.

- Primary documentation PR #1324, latest head `3226cff8c71d6ed7c29f1b38a214148f982e645e`: dependency review and repository governance succeeded; ULMS continuous integration and CodeQL were still In Progress. No full green status is claimed.
- Companion documentation PR #458, latest head `c66afab395024918677492462b82fe7242b84d96`: dependency vulnerability audit and repository governance succeeded; ULMS CI and CodeQL were still In Progress. No full green status is claimed.
- Companion implementation PR #469, head `934478ee6ec728e19f4d795e4b6e0c4c21616453`: repository governance and dependency vulnerability audit succeeded; CodeQL and ULMS CI were still In Progress. A second ULMS CI run was also In Progress. No test/build/security acceptance is claimed until all exact-head runs finish.

All three PRs remain draft. Do not infer completion from queued/running jobs or mergeability metadata.
