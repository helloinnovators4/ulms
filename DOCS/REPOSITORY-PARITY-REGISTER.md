# Repository parity register

**Baseline observed:** 2026-12-24 (repository permissions and sizes rechecked)  
**Canonical product:** one ULMS ecosystem, represented in two GitHub repositories.

## Repositories

| Repository | Default branch | Observed repository size | Access |
|---|---|---:|---|
| `helloinnovators4/ulms` | `main` | 5,864 KB (repository API observation, 2026-12-24) | Admin / maintain / push |
| `developulms/ulms` | `main` | 15,496 KB (repository API observation, 2026-12-24) | Admin / maintain / push |

Both repositories are reachable. The connected GitHub accounts currently have admin/maintain/push access to both repositories. This was rechecked against both repository permission objects on 2026-12-24; the earlier pull-only statement is superseded. Repository sizes above were read from the current repository metadata on 2026-12-24. This register does not assert byte-for-byte synchronization.

## Verified differences requiring reconciliation

0. **Access correction (2026-12-24):** the prior pull-only restriction is superseded. Current connected GitHub metadata shows both `developulms/ulms` and `helloinnovators4/ulms` have admin/maintain/push access through their respective connected accounts. This confirms write access, not source-tree parity or identical implementation.

1. The original repository README describes a bounded Gradebook/security foundation and explicitly warns that the application is not production-ready. It uses `DOCS/` and records a 32-module delivery register plus 38 workspace destinations.
2. The development repository README describes the broader 91-module atomic catalogue, 16-workstream execution direction, and frontend coverage through Phase 122. It uses `docs/`.
3. Root package manifests are not equivalent:
   - Original: pnpm 9.15.0, Node >=20.19.0, scripts include lint, docs:check, db:migrate and db:verify-audit-privileges.
   - Development: pnpm 10.17.1, Node >=22.0.0, scripts use workspace filters and omit the original repository's explicit docs and database verification scripts.
4. The development repository README documents the React/Vite/Tailwind/PWA shell, NestJS/Fastify API, MongoDB foundations, MAC/MAD and frontend phase records. These are not evidence that every catalogue module or lifecycle is complete.
5. The original repository contains significant security, Gradebook, audit and replica-set acceptance history. Those capabilities and their evidence must not be discarded during reconciliation.

## Synchronization rules

- Preserve both repositories' unique implementation, tests, documentation, CI history and acceptance evidence. Do not replace one tree wholesale with the other.
- Reconcile file-by-file and subsystem-by-subsystem; resolve case-sensitive `DOCS/` versus `docs/` paths deliberately.
- Keep the root toolchain and lockfile coherent. Do not copy a package manifest without reconciling its scripts, workspace layout, Node/pnpm baseline, dependencies and lockfile.
- Treat the 32-module delivery register, 38 workspace destinations and 91-module atomic catalogue as distinct inventories. Never add their counts together or report scaffolds/workstreams as completed modules.
- Keep the approved whole-project frontend direction, all 16 workstreams, MAC/MAD, tenant isolation, MongoDB-native persistence and the full ecosystem lifecycle in scope.
- Demo data must remain synthetic, isolated and non-production; never seed production automatically.
- Mark a capability complete only when implementation, integration, tests and acceptance evidence support that status. Distinguish implemented, partial, blocked, unverified and production-accepted.
- Keep this register mirrored in both repositories and update it whenever a parity batch is completed.

## Immediate reconciliation sequence

1. Inventory both default-branch trees, workflows, open PRs, recent commits and module/workstream registers.
2. Build a path-level disposition map: identical, original-only, development-only, divergent, obsolete or unresolved.
3. Reconcile shared contracts and security boundaries before copying UI or domain code.
4. Reconcile frontend workspaces against the 91-module catalogue and the 16 workstreams; connect each screen to real authenticated API capabilities or label it honestly as pending.
5. Run each repository's own frozen-lockfile install, documentation checks, lint, typecheck, tests, build, security analysis and MongoDB replica-set integration gates where configured.
6. Verify deployment and live authenticated lifecycle acceptance separately from CI. Do not claim production readiness without that evidence.

## Current execution status

This initial parity record is committed to both default branches. A full tree-level comparison, cross-repository code synchronization, CI execution and live deployment acceptance have **not** yet been verified by this record.


## Execution update — 2026-12-19

### Verified workstream delivery now present in the original repository

- Workstream 04 MAD session-safe authenticated dashboard hardening is merged in both repositories. The original repository records commit `5dbcbcaae4299d6295346bf33e13e6e465c0adbb`; the development repository records corresponding implementation/test work in commit `d809093591903d041d0debf45367e7dad4f8c6e5`. Authoritative operational metrics and live acceptance remain open.
- Workstream 05 Admissions is merged in the original repository as PR #275 / commit `d84f7b91ae51d6e39fc56c3a375ad983e93f19e2`. Its tenant-scoped API/schema and UI slice is not the full admissions lifecycle; ABAC activation, outbox delivery and live acceptance remain open.
- Workstream 06 Academic Administration UI is merged in the original repository as PR #276 / commit `de03cd9bbbae3d05ea0862bb64730baaff9dee0b`. Exact-head evidence recorded in its execution record: 464 API tests, 111 frontend tests across 18 files, API/web builds, production Vite/PWA checks, 8/8 three-member MongoDB replica-set transaction tests, dependency audit and governance. Backend/schema parity, ABAC, outbox, timetable/attendance and live acceptance remain open.
- The original repository's 16-workstream register currently reports Workstreams 01–06 in progress or partial; Workstreams 07–16 remain partial or planned as detailed in that register. It records 11 roadmap labels in progress, 80 planned and 0 modules verified by live acceptance. These are roadmap labels, not module-completion counts.

### Latest parity-register commit verification

- The parity register exists on both default branches and both files have the same Git blob SHA: `f526df9138601967ca510f5d747c1f713a5b3256`.
- Original repository parity-register push: ULMS CI, dependency vulnerability audit and repository governance completed successfully; CodeQL was still in progress at last observation.
- Development repository parity-register push: repository governance completed successfully; ULMS continuous integration and CodeQL were still in progress at last observation. No separate dependency-review run was returned for that push.
- These are workflow states at observation time, not final passing results. Recheck before treating the commits as fully verified.

### Outstanding integration blockers and open changes

- Development repository PR #667 (tenant-context event de-duplication) has CodeQL, ULMS CI, dependency review and governance runs recorded as successful on its observed head, but GitHub reported `mergeable=false`; do not merge until the branch conflict/mergeability condition is resolved and current required checks are revalidated.
- Development repository PR #671 (OIDC verifier regression hardening) had no pull-request workflow runs returned for its observed head and was reported `mergeable=false`; it is not eligible for merge on the available evidence.
- The development repository does not expose the original repository's `DOCS/ULMS-16-Workstream-Frontend-Execution-Register.md` at the tested conventional `docs/` paths. Its canonical workstream register location must be discovered and cross-linked; do not assume path parity.
- A complete tree-level comparison and source-level parity audit are still outstanding. Recent mirrored workstream commits and this register do not prove whole-repository synchronization.
- No live authenticated deployment acceptance was performed in this update. Do not claim production readiness.


## Correction and execution update — 2026-12-19 07:40 UTC

- Development repository PR #667, tenant-context event de-duplication, was successfully merged to `main` using squash merge at `675045aadb82a0e322bb80cdbd2d4eea497b6ff4`. Its exact PR head had successful CodeQL, ULMS CI, dependency review and repository governance checks before merge. The earlier note saying it was still unmergeable is superseded by this verified merge.
- Post-merge CI on `675045a` has been triggered: repository governance and CodeQL were queued; ULMS continuous integration was pending at the latest observation. The merge is complete; post-merge workflow success is not yet verified.
- PR #671 (OIDC regression tests and Workstream 02 record) remains open and unmergeable on its current head `c3ad35036eb7072d3e6154234ec45721121d5fc0`. Its base SHA predates recent main changes, and no exact-head pull-request workflow runs were returned. Do not merge until the branch is reconciled, exact-head CI/security checks pass, and mergeability is true.
- The tenant-context PR #667 changed `apps/web/src/App.tsx` and two frontend regression tests in the development repository. The original repository's `apps/web/src/App.tsx` is a materially different, much smaller application entry point; a wholesale file copy would destroy original-specific implementation. Source-level parity requires a targeted adaptation after locating the original auth/tenant context implementation and tests. No such port is claimed in this update.
- The original repository's mainline has a distinct React app structure and toolchain. The two repository roots, workspace layouts and lockfiles remain divergent; no blanket mirror or unsafe overwrite has been performed.


## Follow-up verification — tenant fix merge

- PR #667 is closed and merged; GitHub confirms merge commit `675045aadb82a0e322bb80cdbd2d4eea497b6ff4`.
- Post-merge runs on that commit: governance queued, CodeQL queued, ULMS CI pending at the time checked. Await final conclusions before declaring post-merge CI green.
- The original app uses `OidcSessionProvider` and does not contain the development repository's `replaceActiveTenantContext` helper or the same tenant-context event owner. Therefore PR #667's three-file patch is not a safe direct cherry-pick into the original app. Its tenant/session isolation model requires a separate targeted design and regression test if/when an equivalent tenant-switch lifecycle is introduced there.
- PR #671 remains blocked by mergeability and missing exact-head PR workflow evidence. Its changes must be rebased/revalidated before merge; no unsafe merge attempted.


## Workstream 02 parity update — 2026-12-19

- Original repository now contains `apps/web/src/oidc-id-token.test.mjs`, commit `56f5cb4b0dcef04403b008126c5285027f28fa20`. This adds eight Vitest cases covering valid RS256 verification, tampered signatures, issuer/audience/nonce/expiry failures, multi-audience and `azp` behavior, malformed/future `iat` and `nbf`, unsupported algorithms, missing JWKS keys, and JWKS endpoint failure.
- Development repository already carries equivalent OIDC verifier edge-case coverage on its Workstream 02 branch; its current PR #671 still contains the corresponding test changes and a Workstream 02 execution note. The test suite has now been added to the original repository using its Vitest test runner rather than copying the development repository's Node test-runner conventions.
- Original CI for the new test commit `56f5cb4` has been triggered (run 50461071104); its install/build/test stages were pending at the latest poll. Dependency audit (run 50461071086) was in progress; CodeQL (run 50461071076) was pending; governance (run 50461071062) succeeded.
- The original mainline CI run 50460986397 had install, docs check, lint, typecheck, unit tests and build steps complete successfully; the three-member MongoDB transaction integration job was still running at the latest poll. Development mainline CI run 50460989736 had provisioned its three-member replica set and authenticated MongoDB test service and was in typecheck; CodeQL run 50460989755 was in analysis; governance run 50460989789 succeeded.
- PR #671 branch comparison against current development `main` is diverged: four commits ahead and 17 behind. It remains unmergeable and must be reconciled before its changes can be accepted. No merge is claimed.
- Workstream 02 remains IN PROGRESS. The regression coverage addition does not complete MFA, account recovery, identity provisioning, full session/token revocation, provider lifecycle, backend authorization enforcement, or live authenticated acceptance.


## Workstream 02 — OIDC verifier hardening and test parity — 2026-12-19

The OIDC ID-token verifier has now received a targeted security-hardening pass in both repositories. These are source-code and test changes, not documentation-only changes.

- Original verifier: `apps/web/src/oidc-id-token.mjs`, commit chain ending `82d36741de9a4c5a5ac22b204dffd89a0ccb2923`.
- Development verifier: same path, commit chain ending `546657fe99f8e991c2c158dd79a024c98f7ce871`.
- Original regression tests: `apps/web/src/oidc-id-token.test.mjs`, commit `5357431be3c55722480d41b6875cc8d02b3a2aef`.
- Development regression tests: same path, commit `2ab6a90c203737e1f5c2a971aca6022638768fb5`.
- Both implementations reject unsupported JOSE critical extensions and unencoded-payload mode, reject ambiguous duplicate signing key IDs, require a 2048-bit-or-stronger RSA modulus with exponent 65537, reject private key material in public JWKS entries, require a non-empty subject, and fail closed on missing/empty issuer, client ID or nonce expectations. Existing RS256 signature, issuer, audience, authorized-party, time and nonce checks remain.
- Regression suites cover those cases in each repository's native runner (Vitest in original; Node test runner in development) alongside the prior OIDC acceptance/rejection cases.
- CI for original commit `5357431` was queued/pending at latest poll: ULMS CI run 50461257647, CodeQL 50461257651, dependency audit 50461257668, governance 50461257725. No green result is claimed yet.
- Development mainline CI/security runs were visible on preceding verifier commit `546657f` (CI 50461249356, CodeQL 50461249339, governance 50461249344); the final test-only commit `2ab6a90` had no workflow result returned at latest poll. The latest exact-head test run therefore remains unverified.
- PR #671 remains open and unmergeable (head `c3ad350`, base predates current main). Its branch must be reconciled and exact-head checks must pass before any merge.

Workstream 02 remains IN PROGRESS. This verifier hardening does not complete identity-provider lifecycle integration, MFA, account recovery, user provisioning/deprovisioning, refresh-token rotation/revocation, privileged session controls, backend RBAC/ABAC, or live authenticated acceptance.

 
## Workstream 02 verification update — 2026-12-19

- Original repository source commit `5fa1b8c1b26f31206ee9240fbbc701d9688fc5e0`: exact-head ULMS CI verification job passed documentation check, lint, typecheck, unit tests (including the repaired OIDC suite), and build. Workflow run `50461374107`, verify job `155701511121` concluded success.
- The same original workflow's MongoDB replica-set job successfully installed dependencies, started all three members and initialized/verified the replica set. Transactional audit-rollback verification remained in progress at the latest poll; do not treat the full workflow as completed.
- Original CodeQL run `50461374047` remained in progress.
- Development repository source/test commit `27ee392e499c20a931c34d998c6d631916524c3b`: frozen install, authenticated MongoDB test service, replica-set startup, typecheck, workspace build and test steps all completed successfully in CI run `50461333342`. Job cleanup was still completing; CodeQL run `50461333329` remained in progress.
- These results establish successful code verification jobs, not production/live authenticated acceptance or completed WS02 lifecycle.
- The repositories retain equivalent OIDC verifier source and runner-native regression coverage. Keep the original and development branches independently governed; no direct PR #671 merge is authorized until its stale branch is reconciled and exact-head checks pass.

 
### Final CI result correction — 2026-12-19

- Original exact-head run `50461374107` completed successfully: both the verify job (docs check, lint, typecheck, unit tests and build) and MongoDB replica-set job (three-member replica-set initialization plus transactional audit-rollback verification) concluded `success`.
- Development exact-head run `50461333342` completed successfully: authenticated MongoDB test service and three-member replica-set startup, frozen install, typecheck, workspace build and tests all concluded `success`.
- CodeQL analysis jobs on the corresponding runs were cancelled while the overall workflow was still cleaning up; no CodeQL success is asserted. A rerun request was rejected because GitHub still considered the workflow run active. Recheck and rerun after the run fully closes.
- Repository governance / dependency review must still be confirmed on the latest exact heads. These CI results do not constitute production deployment, end-to-end live authentication, or full ecosystem acceptance.

 
## CI execution reliability hardening — 2026-12-19

- Identified a workflow concurrency configuration that cancelled CodeQL runs on repeated pushes to the same branch. The development CI workflow also used a shared branch-level concurrency group, causing validation runs to be cancelled or superseded during rapid repository updates.
- Updated both repositories' CodeQL workflows to use commit-specific concurrency groups (`workflow-ref-sha`) and `cancel-in-progress: false`, so each pushed commit receives an independent security-analysis run.
- Updated the development repository's ULMS CI workflow to use commit-specific concurrency groups and `cancel-in-progress: false`, preserving exact-head validation instead of cancelling it on subsequent pushes.
- Original CodeQL workflow change: `8a888f7d0ea0ff5f29c4d07dde75417337c46aa9` (includes earlier false setting at `6d9b8b3`).
- Development CodeQL workflow change: `eb0084bbfe087871d3b4826dc7128e4c44f736d7` (includes earlier false setting at `8e76233`).
- Development CI workflow change: `c1284627fcb1d6e54d324c7b1c64ce19c3fa08a2` (includes earlier false setting at `ff3285f`).
- The workflow changes have triggered new CI/security runs. Their final results are not yet verified; do not treat configuration commits as evidence of passing CodeQL or full CI.
- Historical CodeQL cancellations remain recorded as cancelled, not passed. The new commit-scoped runs must complete successfully on the latest heads.

 
## Stale Workstream 02 PR disposition — 2026-12-19

- Development PR #671 was closed without merging after comparing its branch to current main.
- Its branch was 4 commits ahead and 32 behind main. The PR's three changed files were inspected: the current main branch already contains the OIDC regression cases plus additional verifier hardening tests, the Workstream 02 execution record, and the documentation index entry.
- Closing the stale PR avoids an unsafe merge and does not discard unique required implementation. The main-branch source/tests/docs remain the authoritative implementation.
- PR URL: https://github.com/developulms/ulms/pull/671 (closed, not merged).

 
## Workstream 01 accessibility increment — 2026-12-19

- Added WAI-ARIA tab keyboard navigation to the workspace tab strip in both repositories: ArrowLeft/ArrowRight move between tabs with wraparound; Home/End move to the first/last tab. The selected workspace callback is invoked and keyboard focus follows the destination tab.
- Added a shared pure keyboard-target helper and regression coverage for arrow wraparound, Home/End, unsupported keys, empty tab lists and unknown active tabs in both repositories.
- Original implementation commits: helper `1ae6e972e9ed62e8affbd05a5f5af2029d678aaf`, helper tests `a319c87458e4613525c6d0315713df1bc48abae3`, component `e3a95103fa7bf464806d412b8838dab735801902`, component interaction tests `ce45487c8f1ac5001b0bd3a2f9a1be72ee05887e`.
- Development implementation commits: helper `a1805c4c53b505ce9c481a6bbdf53219e7d5b6c1`, helper tests `57a79669be00314f20303bcb977b38131fe5c415`, component `610a07feb8dca0cb84c48928e0b77319af98cbc6`.
- This is an application-shell accessibility increment, not a declaration that Workstream 01 or any catalogue module is complete. Screen-reader/browser accessibility audit and live authenticated acceptance remain outstanding.

 
## Workstream 01 tab-panel association correction — 2026-12-19

- The development repository's workspace tab buttons previously referenced a generic `workspace-tabpanel` ID that did not match the actual application panel ID. Added a configurable panel ID to the tab component and bound it to `ulms-app-panel-workspace` at the application call site.
- The original repository already used the matching `workspace-tabpanel` ID and remains unchanged for this correction.
- Development commits: `16c8421b21bfd732981edb87c5ea2ec84682723c` (component) and `f3530b2382ccbc2be8206201a5c59cc7b0f18e34` (application binding).
- This corrects the ARIA relationship; full browser/screen-reader accessibility acceptance remains pending.

 
## Workstream 01 keyboard-navigation CI correction — 2026-12-19

- The first CI run of the tab-navigation increment exposed a failing interaction test: the committed original workspace-tab component did not actually bind the keyboard handler. Inspection also found stale close-focus references without their required local refs/helper in both components.
- Replaced both components with complete implementations that bind ArrowLeft/ArrowRight navigation with wraparound, Home/End navigation, focus transfer, and safe adjacent-tab focus after closing a tab. The original component retains its application panel ID; the development component accepts and uses the actual `ulms-app-panel-workspace` ID.
- Original component correction: `0380e260fd59b7f5fc74d6221ebca9d80420eaa7`.
- Development component correction: `c2566de3584607c0af627916c10c6358f9c8cfd2`.
- The failing test was observed in original CI run `50461947300`; the correction has triggered new exact-head CI and security runs. The new runs are not yet verified as successful.
- No Workstream 01 completion claim is made. Full browser/screen-reader accessibility and live authenticated acceptance remain open.

 
## Workstream 01 keyboard focus lifecycle hardening — 2026-12-19

- Completed the workspace-tab keyboard interaction increment in both repositories: ArrowLeft/ArrowRight navigation with wraparound; Home/End navigation; focus follows the selected tab; closing the active tab moves focus to the adjacent surviving tab, and closing an inactive tab returns focus to the active tab.
- The development repository's tab controls reference the actual workspace tabpanel ID (`ulms-app-panel-workspace`); the original repository's existing `workspace-tabpanel` association is retained.
- Original final implementation/test commits: keyboard helper `9095ce9bbbd33c867652a220a9d7623a092642f8`, tab component `d450c4fca6054ef0d4c7db97aeb371f7841545c4`, helper regression tests `70b410d5af567192db32d5e182dfe69ba6d7e247`, component interaction tests `61e028d1685c3db6bb6643437ca0f75ef0a1a4b7`.
- Development final implementation/test commits: keyboard helper `4daf6be288d77d7c27826e6983093150f5c3f036`, tab component `aeb5e393ca7de622551f3f3aeb249a4a05b4c2c1`, helper regression tests `9a46c9bb0677a0c26d3b76146fb494d7a0cfb353`, application tabpanel binding `f3530b2382ccbc2be8206201a5c59cc7b0f18e34`.
- Exact-head CI, CodeQL and repository checks must complete on the resulting latest commits before this increment is marked verified. Full screen-reader/browser accessibility audit and live authenticated lifecycle acceptance remain outstanding; Workstream 01 remains IN PROGRESS.

 
## Workstream 01 type-safety and CI correction — 2026-12-19

- CI exposed TypeScript issues while integrating the new keyboard helper: the development component initially referenced missing helper/ref declarations, and both repositories needed an explicit declaration for the imported `.mjs` helper.
- Replaced the tab components with complete implementations that define and maintain the tab-button refs, invoke the keyboard-navigation helper, restore focus after close, and retain the correct tabpanel relationship.
- Added generic TypeScript declarations for both helper functions in `workspace-tab-keyboard.d.mts` in each repository.
- Original declaration commit: `d074901c36948a6e1a0086fc93227768a018d4d9`; final component commit: `d450c4fca6054ef0d4c7db97aeb371f7841545c4`.
- Development declaration commit: `bfcdbebc7da4ab8bbac996f2483e3af46c0081c1`; final component commit: `aeb5e393ca7de622551f3f3aeb249a4a05b4c2c1`.
- Earlier CI failures are retained as failures, not relabelled as passes. Exact-head validation on the corrected latest commits is queued/in progress and must pass before this increment is accepted.

 
## Workstream 13 notification creation response integrity — 2026-12-19

- Development repository follow-up: the authenticated notification sender previously treated any fulfilled POST request as success. The form now validates the persisted notification UUID, creation timestamp and `in-app-persisted` delivery state before clearing input or reporting success; submitted recipient/title/body values are trimmed.
- Development commits: `9133722e46fde77d836d244b6ee484f49a1d8331` (frontend) and `c3c872135d11eeb594a3775a4a8d887656196d1b` (regression test).
- The original repository does not yet contain the Phase 233 notification API/workspace slice. This is a known repository parity gap, not a claim that the two repositories have equivalent communications functionality. Porting must include the complete controller/service/module/migration, tenant/permission checks, outbox, tests and frontend; copying only the component would be unsafe.
- External email/SMS/push delivery and full communications lifecycle remain unimplemented; Workstream 13 is not complete.

 
## Workstream 13 notification composer UI correction — 2026-12-19

- Development notification sender now validates the POST response before displaying success and isolates inbox feedback from composer feedback. Previously, a fulfilled but malformed create response could be reported as saved, and the same shared message state could display the sender result in both panels.
- Development commits: `9133722e46fde77d836d244b6ee484f49a1d8331` (create response validation), `c3c872135d11eeb594a3775a4a8d887656196d1b` (validation regression), `c73c43e01100e22eb8919787b3120c18a73ade76` (separate feedback state), `949b51e5dd5ad77f01e0d95f5305e3c7f3c00a9d` (feedback regression).
- The original repository does not yet contain this notification API/workspace slice. This remains a known parity gap; safe parity requires porting the full API, migration, tenant/permission checks, outbox, tests and frontend as one integrated feature.
- CI on the latest changes is pending. External delivery and the complete communications lifecycle remain open.

 
## Workstream 01 exact-head CI evidence — 2026-12-19

- Original repository code commit `d074901c36948a6e1a0086fc93227768a018d4d9`: ULMS CI completed successfully. TypeScript checks passed; frontend tests passed (130 tests across 20 files); API tests passed (464; 8 skipped); API/web builds and PWA build verification passed; MongoDB replica-set job passed. Repository governance passed. The CodeQL run remains in progress; the dependency-audit run for this exact commit was cancelled by subsequent pushes, while the subsequent original-main dependency audit completed successfully on commit `d2588102bf36b29c0afe3df85791c248770e4392`.
- Development repository code commit `bfcdbebc7da4ab8bbac996f2483e3af46c0081c1`: ULMS continuous integration completed successfully. Typecheck and workspace build passed; API tests passed (642) and frontend tests passed (548); repository governance passed. CodeQL remains in progress. The test log includes Vite/esbuild shutdown diagnostics during test discovery, but the job completed successfully with zero test failures.
- These results verify the workspace-tab implementation on the exact code commits listed above. They do not establish full Workstream 01 completion, live deployment acceptance or screen-reader/browser audit completion.

 
## Workstream 01 security-analysis completion — 2026-12-19

- Follow-up exact-head checks completed: CodeQL succeeded on original commit `d074901c36948a6e1a0086fc93227768a018d4d9` and development commit `bfcdbebc7da4ab8bbac996f2483e3af46c0081c1`. Repository governance and ULMS CI also succeeded on both code commits.
- The original repository's dependency vulnerability audit succeeded on subsequent main commit `d2588102bf36b29c0afe3df85791c248770e4392`; the audit run attached specifically to `d074901` was cancelled by subsequent pushes and is not reported as a pass.
- The development repository's configured exact-head CI, CodeQL and repository governance checks all succeeded. No separate development dependency-audit result is asserted here.
- The workspace-tab implementation is now verified by CI and CodeQL in both repositories. Live authenticated deployment acceptance and full screen-reader/browser accessibility audit remain outstanding.

 
## Workstream 13 read-state mutation guard — 2026-12-19

- Development notification inbox now enforces a single in-flight Mark read mutation per notification ID, disables the corresponding control, and clears pending state after completion or tenant/session invalidation.
- Development commits: `0f28d4d9855953d0c57f70c9457866c99a2ba99a` (implementation) and `85c79461a1ffc4fc0e1117a1ce5094177e142342` (regression test).
- Exact-head CI, CodeQL and governance validation is pending. The original repository still lacks this complete notification feature slice; the existing architecture-specific parity gap remains open.

 
## Workstream 13 recipient eligibility regression tests — 2026-12-19

- Development notification-service tests now prove that creation fails closed for a missing active recipient membership and produces neither a tenant notification nor an outbox event. They also cover invalid path-like recipient identifiers and unsupported notification categories with no persistence side effects.
- Development test commit: `38f92ae9baddc50c57f291eeb4aae79450b5cb55`.
- The original repository still lacks this integrated notification API/workspace slice. Full architecture-specific port and live acceptance remain open. Exact-head validation for the new tests is pending.


## Verified repository inventory — 2026-12-19 11:10 UTC

The following is a fresh default-branch observation, not a claim of full parity or production acceptance.

| Evidence | `developulms/ulms` | `helloinnovators4/ulms` |
|---|---|---|
| Default branch | `main` | `main` |
| Recursive Git tree entries | 879 | 472 |
| Latest observed commit | `1bc20b5f60025a7a75eafb62d48fee278f510745` | `b396d48ef0d05b3ac82a258efed1dc86d0582b22` |
| Latest commit subject | docs: track notification recipient eligibility regression tests | docs: track notification recipient eligibility regression tests |
| Open pull requests returned by connected account | 0 | 0 |
| Frontend | `apps/web/src` with extensive workspace components and tests | `apps/web` plus legacy application structure |
| API source root | `services/api/src` | `apps/api/src` |

### Newly confirmed parity gaps

1. The development tree contains a tenant-notifications API, service, controller, module, database migrations, HTTP integration tests, service tests and an authenticated notifications workspace. No corresponding notification implementation paths were present in the original repository's inspected recursive tree. The recent notification recipient-eligibility and read-mutation commits therefore do not establish implementation parity.
2. The 16-workstream execution register is present in the original repository at `DOCS/ULMS-16-Workstream-Frontend-Execution-Register.md`; the development repository's current canonical register is `docs/roadmap/16-workstream-frontend-execution-register-2026-12-19.md`. These must be cross-linked and reconciled, not treated as identical paths.
3. The repositories use different API roots (`apps/api` versus `services/api`), root package-manager baselines and workspace layouts. The current development root uses pnpm 10.17.1 / Node >=22; the original root uses pnpm 9.15.0 / Node >=20.19.0. No package manifest or lockfile was copied.
4. The observed tree sizes and inventories are not comparable completion metrics. Neither the 879 nor 472 tree-entry count is a module-completion count.

### Safe next actions

- Keep the notification recipient-eligibility and read-mutation regression fixes in the development repository until a source-level port is designed against the original API's actual notification/domain/event conventions.
- Add an explicit module/workstream crosswalk between the two register paths and preserve the original's existing evidence.
- Continue comparing API contracts, tenant/authentication guards, audit/outbox behavior, UI request/session invalidation and test coverage before any implementation port.
- Run exact-head checks in each repository after each source change. This inventory call did not execute CI, typecheck, builds, tests, security scans or live authenticated acceptance.
- Do not merge or claim whole-project completion solely because both parity-register files are mirrored.



## 91-module catalogue parity correction — 2026-12-19

- The development repository's canonical source remains `docs/modules/catalog.md`.
- The original repository now contains an exact byte-for-byte mirror at `DOCS/ULMS-91-Module-Catalog.md`.
- Both files were fetched after the write and have identical Git blob SHA `d3ca3cd6e332f4191d2ce8195ae35443fe99d36b`.
- The mirror contains 91 unique atomic module IDs; the ordered ID list matches the source exactly.
- The original live-acceptance ledger `DOCS/ULMS-91-Module-Live-Acceptance-Register.md` now links to the mirrored catalogue. The ledger remains the evidence register; the catalogue's historical status totals are not current completion claims.
- This closes the missing catalogue-file parity gap only. It does not port implementation code or establish module acceptance. Future catalogue changes must be reviewed and mirrored in both repositories in the same delivery batch.


## Frontend source parity increment — device readiness workspace (2026-12-19)

- The original repository now includes `apps/web/src/DeviceWorkspace.tsx`, copied from the existing development implementation. Post-write fetch confirms both files are byte-identical (blob SHA `ff6e36f3fd7096a39d7ee37327e76e2521974ed7`).
- The original application shell now imports and routes the existing `devices` workspace ID to the diagnostics component; responsive styles were added to `apps/web/src/styles.css`.
- An application-shell regression test now verifies the route, live browser-readiness panel and explicit boundary that persistent browser storage does not create an offline data cache.
- Original-repository commits: component `5eb9bcb`, route `b11f933`, styles `c579018`, test `7f5ff58`.
- Development already contains and routes this workspace. The two app shells remain architecturally different; do not copy the development app shell wholesale.
- **Acceptance boundary:** this increment exposes browser network/service-worker/storage capability diagnostics only. It does not implement trusted-device registration, encrypted academic-data caching, durable synchronization, conflict resolution or device revocation. Original-repository CI for the test commit was queued when recorded; no passing result is claimed here.


### Device workspace install-flow follow-up

The original repository's device workspace is now connected to the browser's `beforeinstallprompt` and `appinstalled` events. It reports accepted/dismissed/unavailable outcomes, guards display-mode detection where `matchMedia` is unsupported, and passes the actual prompt state into the device workspace. A frontend regression test dispatches a browser install event and verifies the native prompt is invoked. Commits: original App `4d077e0`, compatibility guard `3bfa506`, install-flow test `490d93c`. CI for the latest test commit has not yet been confirmed.


### Device display-mode compatibility hardening

Both repositories now guard the DeviceWorkspace's `matchMedia` access, matching the app-shell guard, so browsers/test environments without that API still render diagnostics. The component files were fetched after the updates and have identical blob SHA `716ff5828f7b442d07d7a02ad6b59fa8d62debfa`. Commits: development `e9c1ab0`; original `80f4916`. The original app test suite also covers the unsupported display-mode API (`dbfee93`). Automated CI remains the authority for test/build acceptance.


## Device readiness delivery and execution-register synchronization — 2026-12-19

- Device workspace source parity is verified: `apps/web/src/DeviceWorkspace.tsx` has identical blob SHA `716ff5828f7b442d07d7a02ad6b59fa8d62debfa` in both repositories. The original repository also received its missing route, responsive styles, native PWA install-prompt integration and regression coverage; the development repository retained its existing route and install lifecycle with the same component compatibility guard.
- The synchronized 16-workstream execution register now records source commits, the verified component parity hash, explicit offline-device acceptance gaps, and exact-head CI/security status. Register commits: original `46735ac1942e6d30408a9233ed91bf38477ba594`; development `80c4f93d9e5875d953a935ee2fd49b0f95c62d1e`.
- Validation snapshot at register update: original docs check/lint/typecheck/tests succeeded while build and MongoDB replica-set validation were still running; development typecheck succeeded while build/tests were still running. CodeQL remained in progress in both. Repository governance passed on the preceding parity-register updates. These are interim statuses, not full acceptance.


## Latest validation and communications-domain parity — 2026-12-19

- Main CI acceptance passed on the device-readiness implementation heads: original run `50464022961` passed docs check, lint, typecheck, tests, build, MongoDB three-member replica-set validation and transactional audit rollback; development run `50464026746` passed replica-set startup, authenticated worker-role database setup, frozen install, typecheck, build and tests.
- Original dependency audit run `50464023014` was cancelled before executing its audit step; do not record it as a pass.
- A concrete workstream 13 source-parity gap was confirmed: development has `services/api/src/notifications` and `apps/web/src/AuthenticatedNotificationsWorkspace.tsx`; original has neither corresponding API domain under `apps/api/src` nor the authenticated workspace. Original app-shell notice states notification delivery is not connected.
- This is intentionally not resolved by copying the UI alone. The backend, tenant membership checks, send permission, read-state mutation, pagination/response contracts, persistence and event/outbox semantics must be ported and tested together. The workstream register records this as open.


## Device status accessibility hardening — 2026-12-19

- Both repositories now expose browser online/offline transitions through a polite, atomic `role="status"` announcement in the Device Readiness workspace. The component source remains exactly identical in both repositories (blob SHA `4bd8a777f50ba0c201ef0d5bfd76e513ce7df8e2`).
- Original repository adds a regression test that dispatches offline and online browser events and verifies accessible status announcements (source test commit `71f916b5e71edea6e70a0adf425a37195de02d61`). A further regression test ensures the original Communications/Notifications workspace remains explicitly marked unimplemented and exposes no false send action (test commit `7994beea55730560606c00ae61c6c3880a31adb6`).
- Development repository retains its Node-based test harness; the matching React component change is covered by its TypeScript/build CI rather than a new browser-component unit-test harness.
- Validation snapshot: original dependency audit rerun `50464401557` passed. Original full CI and CodeQL were still running when recorded; development CI and CodeQL were also still running. Do not mark the new source/test commits fully accepted until their corresponding workflows finish successfully.


## CI regression diagnosis and correction — 2026-12-19

- The original repository CI run `50464401545` exposed one failing browser regression test (134 passed, 1 failed): the test dispatched offline/online events but jsdom's read-only `navigator.onLine` value remained true, so the component correctly continued to report Online. This was a test-fixture defect, not evidence of a browser implementation failure.
- Corrected `apps/web/src/App.spec.tsx` to explicitly control and restore the `navigator.onLine` property, dispatch both transitions, and verify that the visible status is inside a polite live region. Fix commit: `5ccde7fe1feb8cfba82b6037480852a92b4b74db`.
- The source component remains byte-identical across repositories at blob SHA `4bd8a777f50ba0c201ef0d5bfd76e513ce7df8e2`. Original test suite before the fixture fix: 134 passed / 1 failed; after the fix, acceptance is pending the new CI run and must not be inferred from typecheck/lint alone.
- The earlier original dependency audit `50464401557` passed. The previous original CI failure `50464401545` had a successful MongoDB replica-set and transactional audit rollback job; only the web test job failed and consequently skipped build.
- The development repository CI `50464355565` remained in progress at the last inspection (typecheck passed, workspace build in progress, tests pending); CodeQL `50464355589` passed and governance `50464355596` passed.


## Offline availability truthfulness and regression recovery — 2026-12-19

- Both repositories now avoid implying that the offline application shell is always cached. When the browser is offline, the workspace reports that previously cached resources may load only when a service worker is active; otherwise offline shell availability is explicitly unconfirmed.
- Identical component blob SHA after this change: `fdddff807d8f0ed7e055ef9d2431115675afa78e`.
- Source commits: development `774d1d85f82505612a186d8ead39eb19f39db428`; original `c87ff53e263828cb715f57a91e9d05faedf44f3c`.
- The original CI run `50464613914` has now passed docs check, lint, typecheck and all tests (including the repaired online/offline test). At the latest check, the production build and MongoDB transactional audit rollback step were still running. CodeQL run `50464613845` was still in progress. This CI run predates the offline-copy change, so the latest source commits still require their own CI.
- The development repository CI run `50464355565` remained in progress at last inspection. Its prior typecheck had passed; build/test acceptance was not yet confirmed.


- **Workstream 13 implementation increment (original repository):** added authenticated GET /notifications/me, POST /notifications and PATCH /notifications/me/:notificationId/read API routes; request-scoped OIDC + verified tenant guards; own-recipient inbox scoping; bounded cursor pagination; read-state mutation; active recipient membership validation; explicit communications.notification.send authorization; audit evidence; and notification creation + outbox persistence in one MongoDB transaction. Added the authenticated React notifications workspace, navigation route/status, responsive styles, and API/UI/migration regression tests.
- Added strict tenant_notifications MongoDB schema validation, recipient timeline/unread indexes and migration version 202612190014, registered after the existing outbox migration. The original implementation uses tenant_outbox_events and verified actorId identity fields; it was adapted to this repository's actual API/security/database contracts rather than copied from the other repository.
- **Parity boundary:** the development repository already had its own authenticated notifications API/workspace and migration 0051 using its outbox_events collection and subjectId identity model. Its migration was hardened to require the strict outbox foundation and fail closed on existing validator drift; the regression was moved into the repository's existing Node test harness at services/api/test/tenant-notifications-migration.test.cjs. The two implementations are feature-equivalent at this slice, not byte-identical because their API/database identity contracts differ.
- **Read authorization hardening:** both repositories now require `communications.notification.read` for inbox listing and mark-read operations. The original service evaluates the read permission before querying and before mutation, with tests for allowed and denied inbox access and mark-read resource authorization. The development controller enforces the same permission at both HTTP routes; its HTTP integration test checks that an authenticated subject without read permission receives 403. The original repository CI has passed these changes; the development test run is being rerun after correcting the unrelated catalogue count assertion.\n- **Delivery boundary:** this increment persists in-app notifications only. Email, SMS, web push, templates, notification preferences, delivery receipts, retries/dead-letter processing and channel provider orchestration are not implemented or claimed. Workstream 13 is therefore partially operational, not complete; live authenticated tenant acceptance remains outstanding.
- **Original CI evidence (2026-12-19):** run 50465691688 passed docs check, lint, typecheck, all tests, build, three-member MongoDB replica-set verification and transactional audit rollback. Latest branch-head CI run 50465864650 passed; dependency audit 50465864688 and repository governance 50465864686 passed. CodeQL 50465864694 was still running at the last poll.
- **Development CI evidence (2026-12-19):** run 50465684724 reached tests and failed because the module-catalogue test still expected the historical 11 In progress / 80 Planned count after the canonical catalogue had advanced to 12 / 79. The assertion was corrected in commit `5ecd9148743bb9a06aacb428a102dbb285550d88`; the resulting CI run 50466016142 was in progress at the last poll. Earlier run 50465867917 failed on the same stale count assertion. Typecheck and workspace build passed in both runs. Do not mark development CI accepted until the corrected run and CodeQL complete.


## Notification authorization, outbox parity and CI revalidation — 2026-12-19

- **Read authorization:** inbox listing and mark-read require `communications.notification.read`. The original API evaluates the tenant policy and audits allow/deny decisions; the development API requires the permission at the authenticated route boundary. Tests cover denied inbox access, resource-scoped read authorization and HTTP 403 for an authenticated development subject without the permission.
- **Validation:** original repository CI run `50466123785` passed documentation checks, lint, typecheck, tests, build, three-member MongoDB replica-set verification and transactional audit rollback. Dependency audit `50466125461` and repository governance `50466123771` passed. CodeQL `50466126235` was still running at this snapshot.
- **Development validation:** CI run `50466127802` passed typecheck, workspace build and tests; repository governance `50466127808` passed. CodeQL `50466128238` was still running. The production API image build `50465684716` passed for the latest backend-code increment.
- **Outbox parity boundary:** both APIs persist tenant-scoped notification events transactionally. The development repository has a privileged generic outbox worker, dispatcher and HTTPS webhook transport. The original repository currently has tenant outbox writers but no corresponding worker/dispatcher under `apps/api/src`; its events are durable but are not yet dispatched. This is an explicit outstanding parity gap, not completed delivery.
- **Delivery boundary:** neither repository is to be marked complete for email, SMS or native web-push provider delivery, templates, user channel preferences, delivery receipts or complete provider retry/dead-letter operations. Workstream 13 remains partially operational; live authenticated tenant acceptance remains outstanding.


## Admissions provisioning retry correction — 2026-12-19

- Reconciled a real CI regression in the development repository: the accepted-application provisioning operation updated the durable application version, so a client retry using the original acceptance version was rejected before the existing identity link could be verified.
- Both repository implementations now permit a stale request version only when a durable student-provisioning marker already exists; the existing tenant-scoped identity-link and student-record integrity checks remain mandatory before idempotent success is returned.
- The development repository's provisioning unit-test harness now models the application's atomic `updateOne` marker write rather than failing with an incomplete mock.
- Development commits: `bb5d59bea741839d1a5395f3eb58287e16c28789` (service) and `cff3a0c3f929e202dc9fa393c394c79a9d35cfe6` (test harness). Original repository commit: `a16dfb07141c23b4cd9f1fc2656e85c894d0630e`.
- **Verification:** development provisioning commit `cff3a0c3f929e202dc9fa393c394c79a9d35cfe6` passed ULMS continuous integration, repository governance, CodeQL and API container-image workflows. Original provisioning commit `a16dfb07141c23b4cd9f1fc2656e85c894d0630e` passed ULMS CI and CodeQL; its governance and dependency-audit runs were superseded/cancelled by the subsequent documentation-only head commit, whose governance, dependency audit, CI and CodeQL workflows all passed. This correction does not certify the full admissions lifecycle or live deployment acceptance.


## Live repository recheck — 2026-12-19 14:37 UTC

### Default-branch and access verification
- Both repositories are reachable, on `main`, and the connected accounts report admin, maintain, pull and push permissions.
- Original head: `8d9a596718978ac012ea812ab9d098dce1b7f319`.
- Development head: `e0efcdc61db1f283065a67138419c0c822a9b98e`.
- Both latest commits record the same notification cursor-page regression evidence update, authored within seconds of one another. The commits are distinct; matching commit messages do not establish identical trees.

### Current tree and frontend breadth
- Recursive Git tree snapshot: original repository 489 paths; development repository 883 paths.
- Root package manifests remain materially different: original uses pnpm 9.15.0 / Node >=20.19.0 and exposes lint, docs and database verification scripts; development uses pnpm 10.17.1 / Node >=22.0.0 and has a different workspace script/override set.
- Static frontend source inventory: original has 84 immediate files under `apps/web/src`; development has 254. The original tree preserves `DOCS/` workstream and 91-module registers, while development has a much broader service, package, infra, tests and frontend tree.
- The frontend parity gap remains material. Do not copy or replace either application shell wholesale; reconcile workspace/module IDs, auth/session contracts, APIs, tenant/role enforcement, lifecycle actions and acceptance tests.

### Latest exact-head CI evidence
- Original head `8d9a596718978ac012ea812ab9d098dce1b7f319`: ULMS CI, CodeQL, dependency vulnerability audit and repository governance all completed successfully.
- Development head `e0efcdc61db1f283065a67138419c0c822a9b98e`: ULMS continuous integration, CodeQL and repository governance all completed successfully.
- These checks verify the latest pushes only. They do not prove live authenticated deployment acceptance, complete frontend/module parity, or production readiness.

### Next execution priorities
1. Preserve the larger development repository's additional services, packages, infrastructure, tests and frontend work; preserve original-only security, audit, replica-set and workstream evidence.
2. Complete a path-level diff and reconcile unique implementation in controlled, tested batches, keeping the repositories equally updated without destructive tree replacement.
3. Prioritize whole-project frontend parity and authenticated API lifecycle wiring, then run each repository's own full test/build/security gates.
4. Verify live tenant provisioning through academic, learner/staff, finance, library, communications, reporting, integrations and retirement journeys before claiming ecosystem acceptance.


## Authenticated browser session parity — 2026-12-19

### Cross-tab sign-out and expiry
- Original repository: merged PR #277, squash commit `01c0c8319327f1bfcb05baa1e99db29f045cd027`. The OIDC session provider now broadcasts a credential-free invalidation marker on explicit sign-out and local token expiry; other tabs clear in-memory access tokens and return to the ready/sign-in state. The helper tolerates blocked browser storage. Focused Vitest coverage was added.
- Development repository: existing `apps/web/src/session-invalidation.mjs` is already wired into `apps/web/src/App.tsx`. Explicit sign-out and both authenticated request paths broadcast invalidation; the app subscribes and clears session plus active-tenant context in receiving tabs. Existing Node tests cover the marker, event filtering, listener cleanup and storage failure.
- Parity assessment: capability is present in both frontends. Implementation is intentionally framework-appropriate (OIDC context provider in original; app-level auth client in development); do not duplicate or overwrite either architecture.

### Verification status
- Original PR head `c6a39d17c2de5d9c35198f9eb767ca839eb3226a`: ULMS CI and MongoDB three-member replica-set integration jobs passed; CodeQL, dependency audit and repository governance passed. PR #277 was clean and merged.
- Original post-merge head `01c0c8319327f1bfcb05baa1e99db29f045cd027`: governance passed; CI, CodeQL and dependency audit were still running at the last poll. Recheck exact-head results before treating post-merge validation as complete.
- Development default branch remained at `853efb5768507266e227ef53e649a6d40a249229`; its latest CI, CodeQL and governance runs passed. No open PRs were reported in either repository at this check.

### Follow-on
Continue the whole-frontend reconciliation by matching the remaining authenticated lifecycle contracts, tenant switching and abort behavior, role/permission-gated workspace actions, API error handling, and end-to-end acceptance. A green repository workflow is not proof of a live authenticated deployment or complete ecosystem lifecycle.


## Proactive OIDC token-expiry parity follow-up — 2026-12-19

- Original repository already schedules a token-expiry timer in `apps/web/src/auth/OidcSessionProvider.tsx`; merged cross-tab invalidation now broadcasts when that timer fires. Post-merge CI, CodeQL, dependency audit and repository governance all passed on commit `01c0c8319327f1bfcb05baa1e99db29f045cd027`.
- Development repository previously cleared an expired token only when `getAccessToken()` or an authenticated API path was next invoked. PR #677 adds a proactive expiry timer after validated OIDC sign-in, cancels it on session cleanup/replacement, and uses the existing cross-tab invalidation plus application session-expired event.
- Development PR #677 head at this check: `2a8a8fd2dd8b156b517f80939dbfd9526b3379fb`. CodeQL, dependency review and governance passed; the CI workflow was still running its three-member MongoDB replica-set setup before install, typecheck, build and test steps. Do not merge until the exact current PR head's required checks complete successfully and mergeability remains clean.
- The timer callback uses a token-expiry identity guard so a superseded timer cannot clear a newer session. `getAccessToken()` returns null for an expired token while leaving cleanup/broadcast to the scheduled expiry callback; clearing a session cancels the scheduled timer.
- Remaining acceptance: verify browser-level idle expiry, multiple-tab invalidation, tenant-context clearing and authenticated route re-entry in a deployed environment. GitHub CI does not establish live deployment acceptance.


## Proactive OIDC token-expiry parity — 2026-12-19

- Original repository: the merged OIDC session-provider implementation already schedules expiry cleanup and broadcasts invalidation to peer tabs. Its post-merge CI, CodeQL, dependency audit and governance checks passed on `01c0c8319327f1bfcb05baa1e99db29f045cd027`.
- Development repository: PR [#677](https://github.com/developulms/ulms/pull/677) adds an expiry timer to the OIDC auth client, clears it when a session is cleared/replaced, and broadcasts a credential-free invalidation marker plus the existing application expiry event when the accepted token expires. It also adds regression assertions for expiry and timer cleanup.
- At this register update, PR #677 head is `2a8a8fd2dd8b156b517f80939dbfd9526b3379fb`; CodeQL, dependency review, JavaScript/TypeScript analysis and governance checks passed. The full CI workflow was still running its three-member MongoDB replica-set startup/integration stage. The PR is intentionally not merged until that required workflow completes successfully.
- Parity remains pending for this specific idle-session-expiry behavior until PR #677 is merged and its resulting main-branch checks are verified. No live authenticated deployment acceptance is implied.


## Correction — proactive session-expiry PR merged — 2026-12-19

This entry supersedes the earlier pending-PR statements above.

- Development PR [#677](https://github.com/developulms/ulms/pull/677) was merged by squash as `7da30cb13b7abf6a8b4249420a87f32a21d8214e`.
- The PR-head required checks all passed before merge: workspace install/typecheck/build including the three-member MongoDB replica-set workflow, TypeScript/JavaScript analysis, CodeQL, dependency review and required governance.
- Post-merge validation on exact main commit `7da30cb13b7abf6a8b4249420a87f32a21d8214e`: repository governance passed; CodeQL and ULMS continuous integration were still running at the last poll. Do not describe those post-merge runs as passed until rechecked.
- The two repositories now contain complementary, architecture-appropriate proactive expiry handling and cross-tab invalidation. The original implementation is in the OIDC session provider; the development implementation is in its auth client and app-level session event flow.
- Outstanding acceptance remains browser-level multi-tab idle expiry, tenant-context clearing, authenticated route re-entry, and live deployment smoke tests. CI passing does not establish those deployed behaviours.


## Canonical 91-module catalog CI guard — 2026-12-19

- Original repository PR [#278](https://github.com/helloinnovators4/ulms/pull/278) merged as `8035e0a06dd59e562c5c37c8fcc4b1b26582ed05`.
- Added `apps/web/src/module-catalog-integrity.test.ts` to validate the canonical Markdown catalog: exactly 91 unique atomic module IDs, representation of all 16 workstreams, resolvable dependencies, explicit status/evidence fields, and the recorded 12 in-progress / 79 planned split. This is a completeness guard, not a claim that the 91 modules are implemented.
- The first test attempt failed because the jsdom/Vitest environment supplied a non-file `import.meta.url`; the test was corrected to read the catalog from the workspace-relative path. The corrected PR head `3cbeeae52a77e825e9af3a23a2d470292e88e3d3` passed the full ULMS CI workflow (including the three-member MongoDB replica-set job), CodeQL, dependency audit and governance before merge.
- The development repository already has a structured module-catalog integrity test; the new original-repository test supplies equivalent guardrails for its Markdown source-of-truth rather than copying the development implementation.
- Post-merge workflows on original main commit `8035e0a06dd59e562c5c37c8fcc4b1b26582ed05` were queued at the last poll; recheck those exact-head results before recording post-merge validation as complete.
- Still outstanding: connect every catalog module to its actual frontend workspace, backend API, authorization/tenant enforcement, automated integration and live acceptance evidence. Catalog validation alone does not operationalise any module.


## Follow-up verification and dependency-graph guard — 2026-12-19 12:13 UTC

- Correction to the previous catalog-guard note: original PR #278's final amended head `3cbeeae52a77e825e9af3a23a2d470292e88e3d3` passed the full ULMS CI workflow before merge; the merge commit `8035e0a06dd59e562c5c37c8fcc4b1b26582ed05` also has successful CI, MongoDB replica-set, CodeQL, dependency audit and repository governance checks. An earlier superseded PR-head run failed while the test used a jsdom-incompatible `import.meta.url`; the workspace-relative path correction is present in the merged source.
- Original PR [#279](https://github.com/helloinnovators4/ulms/pull/279) adds dependency-cycle detection to the Markdown-backed catalog test. It traverses all 91 modules, rejects cycles and confirms full graph coverage. A direct static check of the current catalog found 91 rows, all 91 reachable in the graph traversal, and no cycles.
- PR #279 head is `e06ba988eccdab29635bcf4a7b29c64c9ad54afe`; verify, MongoDB replica-set, CodeQL, dependency audit and governance workflows were queued at the last poll. Do not merge until required checks finish successfully.
- The development repository already tests that its structured 91-module dependency graph is acyclic; PR #279 brings the original Markdown catalog's test coverage closer to that existing guardrail without copying the other repository's catalog representation.
- Exact original main `8035e0a06dd59e562c5c37c8fcc4b1b26582ed05` post-merge checks: ULMS CI, MongoDB replica-set, CodeQL, dependency audit and governance all passed. Newer original main workflows for the parity-register synchronization commit were still in progress at the last poll.
- Development main `a45c27e0108d91e6afa2cadd93ab463cc6f05e3a`: ULMS continuous integration, CodeQL and repository governance passed.


## Catalog dependency DAG and cross-repository evidence parity — 2026-12-19 12:15 UTC

- Original PR [#279](https://github.com/helloinnovators4/ulms/pull/279) merged as `0e7980c84e00a1d584950a2b391125ca17bf2f73`. It adds full graph traversal to the canonical Markdown catalog integrity test, rejecting dependency cycles and asserting all 91 modules are visited. The PR-head verify, MongoDB replica-set, CodeQL, dependency audit, governance and register checks all passed before merge.
- A semantic comparison of the two repositories' 91-module catalogs found all 91 IDs, workstreams, names, dependency lists and statuses already matched, but seven acceptance-evidence descriptions had drifted (PLT-005, ACA-001, ACA-003, ACA-004, ACA-005, ACA-006 and LRN-005).
- Development PR [#678](https://github.com/developulms/ulms/pull/678) addresses that drift: it copies the original canonical Markdown catalog into `docs/ULMS-91-Module-Catalog.md`, aligns those seven structured acceptance fields, and adds a test comparing all six catalog fields for every module. The Markdown copies were verified byte-for-byte identical before PR submission. PR #678 current head is `720718424a77a5c912d871656f913c1632adac79` after correcting the Markdown line parser in its parity test and clarifying the canonical source-of-truth note in both catalog copies. The previous code-equivalent head `8bd100527b3a389e3008cfd0ed0d17c40b393337` passed the full workspace CI, including tests (the new structured-to-Markdown parity test passed), CodeQL, dependency review and governance. On the current head, governance, CodeQL and dependency review passed; workspace install/typecheck/build/test was still running at the last poll. Do not merge until current-head CI completes successfully.
- The development repository already has a dependency-cycle test; the original PR #279 adds equivalent cycle protection to the Markdown-backed catalog.
- These changes improve catalog integrity and evidence parity only. They do not operationalise the remaining modules or establish live authenticated acceptance.


## Catalog parity PRs merged — 2026-12-19 12:19 UTC

- Original PR [#279](https://github.com/helloinnovators4/ulms/pull/279) merged as `0e7980c84e00a1d584950a2b391125ca17bf2f73`. Its PR-head full CI, three-member MongoDB replica-set, CodeQL, dependency audit and governance checks passed before merge. Post-merge validation at the time of this register update: ULMS CI verify and MongoDB replica-set jobs passed; CodeQL was still running.
- Development PR [#678](https://github.com/developulms/ulms/pull/678) merged as `656767f850305e25be50bb805a4d89f26c3f4f76`. Its final PR head `720718424a77a5c912d871656f913c1632adac79` passed CodeQL, TypeScript/JavaScript analysis, required governance documents, workspace install/typecheck/build/tests and dependency review before merge.
- The development repository now contains an exact copy of the canonical 91-module Markdown register under `docs/ULMS-91-Module-Catalog.md`; both copies were verified byte-for-byte identical. Its structured frontend catalogue now matches all 91 Markdown rows across ID, workstream, name, dependencies, status and acceptance evidence. A direct post-merge semantic comparison found zero field mismatches.
- The original repository's Markdown-backed catalog test now rejects dependency cycles and traverses all 91 modules. The development repository's test checks the structured dependency graph and enforces structured-to-Markdown parity.
- The catalog header now accurately declares the Markdown register as the cross-repository canonical inventory and distinguishes the original repository's direct Markdown validation from the development repository's structured mirror CI validation.
- Post-merge validation for development commit `656767f850305e25be50bb805a4d89f26c3f4f76` had just been queued at this poll; recheck exact-main CI, analysis and governance before recording post-merge checks as passed.
- These are catalog integrity and evidence-parity improvements, not module implementation completion. Full workspace-to-API operationalisation and live authenticated ecosystem acceptance remain outstanding.


## Verified mainline status and outbox schema boundary — 2026-12-19

### Catalog integrity PRs — final status

- Original PR [#279](https://github.com/helloinnovators4/ulms/pull/279) is merged as `0e7980c84e00a1d584950a2b391125ca17bf2f73`. Its final PR-head required checks completed successfully: ULMS CI, MongoDB replica-set, TypeScript/JavaScript analysis, CodeQL, dependency audit and governance.
- Development PR [#678](https://github.com/developulms/ulms/pull/678) is merged as `656767f850305e25be50bb805a4d89f26c3f4f76`. Its final PR head completed workspace install/typecheck/build/tests, TypeScript/JavaScript analysis, CodeQL, dependency review and governance successfully.
- The canonical 91-module Markdown catalog in both repositories is byte-identical (blob `890434f96eae48331581176d09ce1ee95d66d858`). The development structured catalog matches all 91 Markdown rows across ID, workstream, name, dependencies, status and acceptance text; the automated parity test is merged.
- Original exact-main commit `ea3d73eb9d08a2901f7215f22ee03c19d8676838`: ULMS CI, MongoDB replica-set, CodeQL, dependency vulnerability audit and repository governance all passed.
- Development exact-main commit `55e5f209296093351215dd093764ec379fe98d23`: ULMS CI, CodeQL and repository governance all passed.
- Earlier entries in this register that describe PR #279 or PR #678 as pending are superseded by this verified final status.

### Notification outbox runtime — implementation gap confirmed, not ported

A fresh source-level comparison confirms that the two outbox implementations are not wire-compatible and that copying the development worker into the original API would be unsafe:

- Original notification writer: collection `tenant_outbox_events`; status `PENDING`; attempt field `attemptCount`; creation timestamp `createdAt`; tenant request context plus caller-supplied MongoDB transaction; notification audit appended in that transaction.
- Development generic writer/worker: collection `outbox_events`; statuses `pending | processing | retry | published | dead-letter`; attempt field `attempts`; timestamps `occurredAt`, `availableAt`, `updatedAt`; separate least-privilege system-worker MongoDB client, verified short-lived worker credential, permission checks, owner-token leases, retry/backoff and dead-letter transitions.
- The event field names, collection names, status casing, worker identity, audit implementation and dependency-injection graph differ. The original repository has no corresponding privileged dispatcher/standalone worker. Its notification events are transactionally durable but are not yet dispatched.
- Do not claim email, SMS, web-push, webhook delivery or notification delivery completion. The next safe implementation sequence is: approve a versioned cross-repository event contract; add a migration/compatibility reader without weakening tenant isolation; implement a dedicated verified worker identity and least-privilege database role in the original repository; add lease/retry/dead-letter and idempotent transport semantics; add replica-set and failure-mode acceptance; only then enable deployment scheduling and provider delivery.
- No worker code was copied or deployed in this update because the current event schemas and privilege boundaries are incompatible. This is a deliberate security boundary, not a completed fix.

### Overall completion boundary

These merged changes strengthen session lifecycle and catalog integrity. They do not complete the 91 modules, 16 workstreams, all 39 navigation destinations, the remaining frontend/API vertical slices, or the live authenticated ecosystem lifecycle. Keep all unaccepted modules/workstreams marked in progress or planned until their full UI/API/authorization/persistence/audit/test/live-acceptance gates pass.


## Frontend navigation and catalog integrity follow-up — 2026-12-19 13:35 UTC

- Original PR [#279](https://github.com/helloinnovators4/ulms/pull/279) is merged. It adds a dependency-graph traversal to the canonical Markdown catalog integrity test; the check rejects cycles, detects unknown dependency IDs, and verifies that all catalog rows are visited. The 91-row catalog was statically checked: all 91 nodes are reachable and no dependency cycle was detected.
- Original PR [#280](https://github.com/helloinnovators4/ulms/pull/280) is merged as `f4eef4c4cdecf34606514c18de63b6907cfcee8f`. Workspace search now indexes the stable workspace ID as well as label, code, description and status. A regression test searches for `student-results` and verifies the released-results workspace is found.
- Development already had stable-ID workspace search and an equivalent regression test; no duplicate implementation was added there. The same parity register update is mirrored in both repositories.
- The PR #280 head's observed checks all completed successfully: ULMS verify, MongoDB replica-set, canonical-register verification, CodeQL, and locked-dependency audit. The merge was performed only after the PR was reported mergeable and those checks had succeeded.
- This is a focused frontend parity and catalog-quality improvement, not evidence that all workspace destinations or the complete frontend are operational. The 91 modules, 16 workstreams and live authenticated lifecycle remain subject to their complete UI/API/authorization/tenant/persistence/audit/test/acceptance gates.


## Workspace catalogue coverage and repository security recheck — 2026-12-19 13:55 UTC

- Original PR [#281](https://github.com/helloinnovators4/ulms/pull/281) merged as `36719d9f2850feedb0cb392e7585911ae376afac`. It adds an explicit integrity test for the original repository's 39 workspace destinations: stable IDs must be unique, every item must resolve through `findWorkspace`, labels/descriptions must be non-empty, and availability states must remain within the documented values.
- PR #281 exact-head verification passed: ULMS CI (including typecheck, full test suite/build and three-member MongoDB replica-set transactional audit rollback), CodeQL, locked-dependency audit, canonical-register verification and repository governance. PR was merged only after the PR was mergeable and all listed checks were successful.
- The development repository already has broader `workspace-coverage.test.mjs` coverage for navigation, metadata, role/faculty route mapping, and representation of all 91 catalog workstreams; the original-repository test now closes a direct 39-destination uniqueness/resolution guard gap. No development implementation was overwritten or duplicated.
- Fresh source-of-truth check of `developulms/ulms/docs/modules/catalog.md` confirms **91 modules: 12 In progress, 79 Planned, 0 fully implemented and verified**. Older issue descriptions containing 11 / 80 are stale historical snapshots; corrections were posted to development issues #641 and #517.
- Fresh GitHub administration reads confirm both `main` branches remain unprotected: `protected=false`, protection disabled, required-status enforcement off, and no repository rulesets in either repository. This is a material governance risk. The connected tools available in this session can read but cannot write branch-protection/ruleset settings; an owner-level settings action is still required. The finding and required action were recorded on development issue #29. No protection change is claimed.
- These improvements protect catalog integrity and workspace traceability; they do not complete the 91 modules, 16 workstreams, 39 workspace lifecycles, or live authenticated ecosystem deployment. Keep completion statuses evidence-based.

## Workspace tab-panel accessibility parity — 2026-12-19

- Original repository PR [#282](https://github.com/helloinnovators4/ulms/pull/282) merged to `main` as `f85ca63e0a5b1c8d38751cda35573484732bd4a1`.
- The change makes the `WorkspaceTabs` panel ID configurable through an optional `panelId` prop, preserves the existing `workspace-tabpanel` default, and binds each tab's `aria-controls` to the configured panel. A regression test covers a caller-provided panel ID.
- Exact PR-head checks all passed before merge: ULMS verification, three-member MongoDB replica-set, canonical-register verification, CodeQL, locked-dependency audit and repository governance. GitHub reported the PR mergeable; merge completed successfully.
- The development repository already exposes the same optional `panelId` contract in `apps/web/src/WorkspaceTabs.tsx`; no duplicate implementation was needed there. Its component API is generic and includes a `labelFor` callback, so preserve that repository-specific interface rather than replacing it with the original repository's narrower component.
- This is a narrow accessibility/contract parity fix. It does not complete the whole-project frontend, all 91 modules, all 16 workstreams, or live authenticated ecosystem acceptance. Keep those statuses evidence-based.


## Catalogue totals and workstream-route regression guard — 2026-12-19

- Original repository PR [#283](https://github.com/helloinnovators4/ulms/pull/283) merged successfully. It corrects the canonical 91-module Markdown summary to **12 In progress / 79 Planned**; no module was promoted to implemented or verified.
- Development repository PR [#679](https://github.com/developulms/ulms/pull/679) merged as `794fcb261af53c34961615abdb67ab63acb41db8`. Final PR head `1eef81168929c4fc7f88cb51e562cf12177922bb` passed workspace install, typecheck, build and tests; TypeScript/JavaScript analysis; CodeQL; dependency review; and required governance documents.
- The development regression suite now checks that all 16 canonical workstreams resolve to known application views, navigation entries and page metadata. It validates MAC and MAD against their dedicated authenticated console/dashboard renderers, rather than incorrectly requiring those specialised routes to use generic domain-workspace configuration.
- Development issue #641 and related stale catalogue references in #517 and #133 were updated to the verified 12 / 79 split. Roadmap labels are not completion evidence; the catalog still records 0 fully implemented and verified modules.
- This closes the catalogue-count mismatch and adds route-coverage regression protection. It does not operationalise the remaining domain workflows or establish live authenticated lifecycle acceptance.


## Live-acceptance register baseline synchronization — 2026-12-19

- Updated `docs/frontend/91-module-live-acceptance-register.md` in the development repository (commit `0e40df2872e01035487b79981976f63ad97a3627`) and `DOCS/ULMS-91-Module-Live-Acceptance-Register.md` in the original repository (commit `86bcf0dd0625848b0bd1c1fdda18cfa60353f6be`). Both now state the verified 91-module roadmap split of **12 In progress / 79 Planned / 0 verified**, and identify COM-003 as In progress rather than Planned.
- The 12/79 count was recomputed from all 91 structured catalogue records and checked against the canonical Markdown catalog. The two live-acceptance registers retain repository-specific route/evidence columns; their implementation evidence is not asserted equivalent by this status correction.
- Exact-head CI/security/governance workflows have been triggered on both register commits. They were queued at the time of this entry; final results must be rechecked before reporting those commits as fully verified.
- This fixes a stale acceptance-ledger baseline and row-level status mismatch. It does not mark COM-003 or any other module live-accepted; all 91 live-acceptance states remain Not verified.


## Exact-head verification completed — 2026-12-19

- Development route/catalogue merge commit `794fcb261af53c34961615abdb67ab63acb41db8`: workspace install, typecheck, build and tests; TypeScript/JavaScript analysis; and required governance documents all completed successfully.
- Development parity-register commit `b6f01938dd4a03ac23eedb894e10fde81cde9614`: workspace install, typecheck, build and tests; TypeScript/JavaScript analysis; and required governance documents all completed successfully.
- Original parity-register commit `a5d1b3e85764180d15af03812364fb8dacc870b2`: verify, MongoDB replica-set, canonical-register verification, TypeScript/JavaScript analysis and locked-dependency audit all completed successfully.
- Development live-acceptance baseline commit `0e40df2872e01035487b79981976f63ad97a3627`: workspace install, typecheck, build and tests; TypeScript/JavaScript analysis; and required governance documents all completed successfully.
- Original live-acceptance baseline commit `86bcf0dd0625848b0bd1c1fdda18cfa60353f6be`: verify, MongoDB replica-set, canonical-register verification, TypeScript/JavaScript analysis and locked-dependency audit all completed successfully.
- These are exact-commit CI/security/governance results only. They do not prove browser-level live deployment acceptance or complete any module lifecycle; the acceptance register remains 0 verified.


## Whole-project frontend traceability baseline — 2026-12-19

- Added the 91-module frontend traceability matrix at `docs/frontend/91-module-frontend-traceability-matrix.md` (commit `e1ca2e768cf13e15ae32ae78ef454161c3d5f4df`). The matrix maps every catalogue module to its workstream, explicit frontend route, roadmap label and declared dependencies.
- The matrix was generated from the development repository's structured catalogue and 16-entry workstream route map, then the original repository's canonical 91-module catalogue was checked for the same 91 module IDs before mirroring.
- All 91 acceptance states remain Not verified. The matrix explicitly distinguishes route presence from domain API integration, server authorization, tenant isolation, persistence, audit, end-to-end testing and deployed lifecycle acceptance.
- The matrix is a traceability improvement, not a claim that generic workspace placeholders are operational or that either repository is production-ready.


## Execution update — 2026-12-19 16:00 UTC

### Verified development-repository frontend correction

- Development repository PR [#681](https://github.com/developulms/ulms/pull/681) merged to `main` at `0091b2af5a8e73dad7b2bc9d81683409dafe0bfd`.
- The generic domain workspace now labels its static category list as intended record scope and explicitly states that live records are not loaded in that workspace. Regression coverage checks the rendered disclosure.
- Exact-head checks passed: CodeQL, TypeScript/JavaScript analysis, dependency review, required governance documents, and workspace install/typecheck/build.
- This is a truthful frontend-scope correction. It does not implement pending domain APIs, persistence or transactions, and it does not establish production acceptance.

### Current completion boundary

- The 91-module frontend traceability and live-acceptance registers remain the governing inventory. The latest verified register state remains 12 modules marked In progress, 79 Planned, and 0 live-acceptance verified; these are roadmap statuses, not completed-module counts.
- The admissions slice includes tenant-scoped intake/application workflows and a bounded accepted-applicant student-record/identity-link provisioning operation. It still does not provision/link an identity-provider account, grant tenant membership/student roles, or complete course enrolment.
- Both repositories remain intentionally distinct implementations. This update mirrors the execution evidence, not source code, where the original repository has no equivalent generic `DomainWorkspace` implementation.
- Live authenticated deployment acceptance and full ecosystem lifecycle verification remain outstanding.


## Execution update — 2026-12-19 16:30 UTC

### 91-module frontend traceability integrity guard merged in both repositories

- Original repository PR [#284](https://github.com/helloinnovators4/ulms/pull/284) merged to `main`; the merge was verified before this entry.
- Development repository PR [#680](https://github.com/developulms/ulms/pull/680) merged to `main` as `90d6e88540146ab94ca8f222c9f6db7d30e262c6`.
- The development repository guard now parses the canonical 91-module catalogue and frontend traceability matrix, validates unique module IDs, all 16 workstreams, the 12 In progress / 79 Planned roadmap split, dependency resolution and acyclic dependencies, route mappings, and the explicit Not verified acceptance state.
- Exact-head development checks passed on `7074b90875e7d3265537a42a0e113ae94ff38cb6`: ULMS continuous integration, CodeQL, dependency review and repository governance.
- The original repository's corresponding integrity check was merged after its PR checks passed. These are repository-level regression protections; they do not prove all modules operational or live accepted.

### Current completion boundary unchanged

- The canonical inventory remains 91 modules across 16 workstreams: 12 In progress, 79 Planned, and 0 verified for live acceptance.
- The integrity test validates catalogue/matrix consistency and route traceability; it does not assert that a route is a fully implemented business workflow.
- Both repositories retain distinct application structures and toolchains. This change intentionally did not copy or overwrite either application tree.
- Full source-level parity, remaining domain integrations, live authenticated deployment acceptance and complete lifecycle verification remain outstanding.


## Execution update — 2026-12-19 16:45 UTC

### Authenticated notifications inbox validation hardened in both repositories

- Development repository PR [#682](https://github.com/developulms/ulms/pull/682) merged to `main` as `64535404e77e05cb202f723826f46aab00188213`.
- Original repository PR [#285](https://github.com/helloinnovators4/ulms/pull/285) merged to `main` as `3e77917932bf87de2545150c26068a4728851453`.
- Both changes reject malformed inbox metadata, oversized pages, malformed or duplicate notification IDs, invalid categories/timestamps and invalid cursor values before rendering API data. Regression tests cover invalid response handling. The original repository pagination fixture was corrected after CI exposed that its test data repeated an ID within a single page; the separate duplicate-ID rejection test remains.
- Exact-head checks passed before merge in both repositories: CI/tests, MongoDB replica-set checks (original repository), CodeQL, dependency review/audit and governance/register validation.
- Scope is defensive in-app inbox response validation. It does not activate external email/SMS/push delivery, delivery receipts/retries, or complete the communications workstream.

### Completion boundary

- This is another verified frontend hardening slice, not whole-project completion. The canonical inventory remains 91 modules across 16 workstreams (12 In progress, 79 Planned), with 0 live-acceptance verified. Full domain integration, authenticated tenant lifecycle, external delivery and deployment acceptance remain open.


## Notification mutation response validation — 2026-12-19

- Follow-on hardening is committed on both default branches. Development source/test head: `21857afce0b60c87d5f84b137c0ce9f55b94366f`; original source/test head: `b1b821687650f45076463c0dca4936dd7a3bc835`.
- Creation responses now require a canonical UUID notification ID and canonical ISO timestamp. Read-state mutation responses require a canonical ISO timestamp; malformed responses fail closed rather than changing the displayed read state.
- Regression coverage includes malformed non-canonical read timestamps and create/read timestamp contract guards.
- Exact-head checks completed successfully on both repositories. Development: required governance documents, workspace install/typecheck/build, and TypeScript/JavaScript analysis. Original: verify, three-member MongoDB replica-set, canonical-register verification, TypeScript/JavaScript analysis and locked-dependency audit.
- The paired parity-register commits that recorded the preceding inbox hardening also completed their exact-head CI/analysis/governance checks successfully.
- These checks verify code and workflow quality only. They do not prove external notification delivery, full communications lifecycle, complete module operation, production deployment, or live authenticated acceptance.

### Remaining ecosystem scope

The whole-project frontend and backend lifecycle remains incomplete. The 91-module catalogue remains 12 In progress / 79 Planned / 0 live-acceptance verified across 16 workstreams. Domain API integrations, server-side RBAC/ABAC and tenant-isolation acceptance, transactional event dispatch and external provider delivery, MAC/MAD authoritative operational integrations, production deployment and end-to-end authenticated university lifecycle acceptance remain open.

## Admissions input contract hardening — 2026-12-19

- Mirrored a strict date-time and numeric-input validation correction in both repositories' `apps/web/src/admissions-input.mjs`.
- Intake opening/closing values must now use an ISO date-time shape (including the browser's local `datetime-local` format or an explicit timezone offset), with calendar/time components validated before parsing. Loose date strings, date-only values, impossible calendar dates, invalid clock values and unsupported timezone offsets are rejected.
- Qualification scores now accept only finite numbers or non-empty numeric strings. Empty strings, whitespace, null and booleans no longer pass through JavaScript coercion as valid numeric values. Existing 0–100 bounds remain.
- Development regression coverage was added in `apps/web/src/admissions-input.test.mjs`; original-repository Vitest coverage was added in `apps/web/src/admissions-input.test.ts`. Both cover loose/impossible date values, timezone-offset normalization, coercion edge cases and numeric input compatibility.
- Source and tests are committed on both main branches. Exact-head CI, MongoDB replica-set, CodeQL, dependency audit and governance checks were still running at the time this entry was written. Do not treat this increment as verified until those exact-head checks conclude successfully.
- This is client-side input validation. Server-side validation remains authoritative; this change does not complete the admissions lifecycle or any module's live acceptance.


## Paired repository audit and CI recheck — 2026-12-19 14:49 UTC

### Tree-level inventory (default branch `main`)

- Recursive Git tree comparison: `developulms/ulms` contains 831 tracked files; `helloinnovators4/ulms` contains 472 tracked files.
- 81 file paths are shared; 39 of those shared paths have different Git blob contents.
- 750 files are development-repository-only; 391 files are original-repository-only.
- These are path/content inventory counts, not measures of implementation completeness. The repositories have materially different service, API, frontend, documentation and tooling layouts. A bulk copy or force-sync is unsafe and is not authorized by this audit.
- In particular, preserve the original `DOCS/` history and its implementation/acceptance records while retaining the development repository's `docs/`, `services/`, broader workspace and 91-module catalogue. Reconcile contracts and capabilities by subsystem with explicit path disposition and tests.

### Latest observed CI and security workflow states

- Development repository head `61f624bb16640491f3ce6e868b2d80ff32a2ae68`: ULMS continuous integration completed successfully, including workspace install, typecheck, build and tests. Repository governance completed successfully. CodeQL remained in progress at the latest check.
- Original repository head `b43faa10f68e581cf8acc32c90a29ce1794baf08`: ULMS CI completed successfully, including documentation check, lint, typecheck, tests and build. The three-member MongoDB replica-set transactional audit rollback job completed successfully. Dependency vulnerability audit and repository governance completed successfully. CodeQL remained in progress at the latest check.
- These checks apply to the stated heads only. Recheck CodeQL and subsequent mainline commits before declaring all required checks green.

### Execution boundary

- No live authenticated production deployment or end-to-end university lifecycle acceptance was performed in this audit.
- No module is promoted to live-accepted based on CI alone. The latest 91-module register remains 12 In progress, 79 Planned and 0 live-acceptance verified across 16 workstreams until its own acceptance evidence is updated.
- Next reconciliation work must preserve both histories and proceed by subsystem: identity/session/tenant context and authorization; API/domain contracts and MongoDB persistence; frontend workspace-to-API integration; transactional events and external providers; MAC/MAD; deployment and live acceptance. Keep both repository registers synchronized as each batch is actually implemented and verified.


## Paired audit correction — 2026-12-19 16:00 UTC

### Current default-branch tree inventory

- Rechecked both recursive Git trees on `main`: development repository has 831 tracked file blobs; original repository has 472.
- The path-level comparison remains 81 shared paths, 39 shared paths with differing blob contents, 750 development-only paths and 391 original-only paths.
- Recursive API tree entry totals include directory entries and should not be confused with tracked file-blob counts.

### Exact-head workflow recheck

- Development repository current head: `9a7a2c73f3ddb5c94d0bb662827f7eba99485687`. ULMS continuous integration completed successfully; repository governance completed successfully; CodeQL was still in progress at the 16:00 UTC observation. Recheck CodeQL before declaring every check green.
- Original repository current head: `8392288ab67d6176b30c8b36dd50ad8fa3e27aad`. ULMS CI, dependency vulnerability audit, repository governance and CodeQL all completed successfully.
- These are exact-head repository checks. They do not establish live deployment, production configuration, end-to-end authenticated lifecycle acceptance or operational completeness.

### Reconciliation boundary

- Both repositories remain writable and intentionally retain distinct source trees, toolchains and documentation roots. No bulk synchronization was performed.
- The current frontend inventory contains numerous implemented workspaces and regression tests in both repositories, but visible routes and workspace scaffolds must not be counted as completed business workflows without live API integration and acceptance evidence.
- The governing product scope remains 91 atomic modules across 16 workstreams. The latest recorded status is 12 In progress, 79 Planned and 0 live-acceptance verified; this remains a roadmap snapshot pending a fresh module-by-module acceptance review.
- Next engineering batches must prioritize authenticated tenant/session boundaries, API-backed workflows for each workspace, server-side RBAC/ABAC, MongoDB transactional persistence and outbox delivery, authoritative MAC/MAD data, external integrations, and live deployment acceptance. Preserve distinct repository architecture and mirror each compatible change with repository-specific tests.


## Paired repository recheck — 2026-12-19 21:53 UTC+03:00

### Current GitHub snapshot

| Repository | Observed main SHA | Repository size | Open pull requests | CI/security result |
|---|---|---:|---:|---|
| `developulms/ulms` | `21a7b53faa90e055001b2bbd995f5b821151fdc7` | 10,451 KB | 0 | ULMS continuous integration, CodeQL and repository governance all completed successfully on this observed head. |
| `helloinnovators4/ulms` | `4c8fc30fb799b6b3146169f43aca9da79adf3bd7` | 6,736 KB | 0 | ULMS CI, CodeQL, dependency vulnerability audit and repository governance all completed successfully on this observed head. |

### Confirmed structural divergence

- Both repositories contain a React/Vite frontend at `apps/web` and a NestJS/Fastify API, but the development repository places its API at `services/api` while the original repository places it at `apps/api`.
- The development repository uses the lowercase `docs/` documentation tree, pnpm 10.17.1 and Node 22 in CI. The original repository retains the uppercase `DOCS/` historical delivery register alongside `docs/`, pnpm 9.15.0 and Node 20.19.0 in CI.
- These are intentional compatibility and history boundaries until a migration is planned and validated. Do not copy root manifests, lockfiles, CI workflows, API paths or documentation trees wholesale between repositories.
- The development repository's API manifest currently exposes Nest build/start/typecheck/test/migrate/worker scripts; the original API has a separate Jest/Vitest-based test and database verification workflow. Keep each repository's native test and migration conventions intact during targeted parity ports.

### Scope and acceptance boundary

- Both repositories are writable and their `main` branches were readable at this recheck. Neither repository had an open pull request in the observed snapshot.
- The observed GitHub Actions results are green for the listed latest main heads. This verifies those configured CI/security workflows only; it does not prove a live authenticated deployment, production MongoDB topology, all 91 modules, all 16 workstreams, or the complete institutional lifecycle are production-accepted.
- Preserve the 91-module catalogue and the 16-workstream programme as the unified product scope. Continue to report per-repository implementation and acceptance separately; do not infer parity from matching filenames or green CI.
- The next engineering batch remains targeted source-level parity: compare corresponding auth/session/tenant boundaries, MAC/MAD contracts, academic lifecycle APIs and frontend workspace capabilities; port only changes whose destination architecture and tests have been inspected. Maintain the existing responsive modular frontend direction and explicit pending/unavailable states.

### Verification limitations

This recheck used GitHub repository metadata, recursive default-branch trees, package manifests, CI workflow definitions, recent workflow runs and open-PR listings. It did not execute a new local build, run a live deployment, access production secrets, or exercise the live Atlas deployment. Those remain separate acceptance gates.


## Paired repository execution recheck — 2026-12-19 (latest connected snapshot)

### Exact observed main-branch state

| Repository | Main tree entries | Tracked file blobs | New reconciliation commit | Latest workflow state at observation |
|---|---:|---:|---|---|
| `developulms/ulms` | 887 | 834 | `88dad50655b3752964309c2a705cf998e22ab333` | Governance passed; CI and CodeQL in progress. |
| `helloinnovators4/ulms` | 495 | 474 | `1a3a1ad9299e3045f5db446a9b4bb7271fcd9ba2` | Governance and dependency audit passed; CI and CodeQL in progress. |

- Recursive tree comparison at this recheck: 834 development tree entries and 474 original tree entries; 82 shared file paths, 39 shared paths with different blob content, 752 development-only file paths and 392 original-only file paths. These counts use tracked file blobs only (not directory entries) and are a path-level snapshot, not a feature-completion metric.
- Both repositories contain the newly committed `docs/REPOSITORY-RECONCILIATION-AUDIT-2026-12-19.md` with identical file content; the original repository also retains its uppercase `DOCS/` documentation history.
- Documentation roots are case-sensitive: development's canonical register is `docs/REPOSITORY-PARITY-REGISTER.md`; original's is `DOCS/REPOSITORY-PARITY-REGISTER.md`. The repositories also retain distinct API locations, workspace layouts, Node/pnpm versions and lockfiles. Do not bulk-copy or force-sync these files.

### Verified scope and remaining boundary

- Development's current frontend execution register describes 16 ordered workstreams and a 91-atomic-module catalogue. Its recorded catalogue snapshot is 12 In progress, 79 Planned, 0 fully implemented and verified; it explicitly treats live acceptance as a separate gate.
- The original repository has its own uppercase `DOCS/` workstream and module registers and a distinct implementation history. A fresh row-by-row 91-module comparison across both repositories has not yet been completed in this pass; do not infer original-repository status from the development register.
- The new commits are documented and fetched back successfully. Their CI and CodeQL jobs were still running at the last status poll; only the governance and (for original) dependency-audit workflows had passed on the new commits. Recheck exact-head results before claiming green.
- No code, API contract, database schema or UI feature was copied in this pass. This was a verified documentation and inventory increment. Whole-project parity, runtime/Atlas acceptance, deployment and full 16-workstream completion remain open.

### Next engineering batch

1. Produce a complete file disposition and feature crosswalk, including the 91 module IDs and all 16 workstreams, with separate evidence for each repository.
2. Compare auth/OIDC/session/tenant-context boundaries and server-side RBAC/ABAC before porting any UI tenant behavior.
3. Compare API contracts, MongoDB migrations/indexes/transactions, audit and transactional outbox/inbox implementations.
4. Compare frontend route/workspace journeys against authoritative API capabilities; keep unsupported workflows visibly unavailable rather than simulating success.
5. Reconcile MAC/MAD, integrations, PWA/offline/device, finance, library, transcripts and reporting.
6. Run each repository's native CI, security and MongoDB replica-set acceptance gates; update both registers only with exact-head evidence.


### 2026-12-19 notification validation parity increment

- `apps/web/src/AuthenticatedNotificationsWorkspace.tsx` now requires a canonical UUID-shaped notification identifier in create responses; the previous permissive 36-character hex/hyphen pattern accepted malformed identifiers.
- Inbox refresh clears the prior unread count while the new authoritative page is loading, preventing stale count display.
- Regression coverage added in `apps/web/src/notifications-workspace.test.mjs` for strict identifier validation and refresh-state clearing.
- Source commit: `c228f76658d7a658ae66ba0364335d2ab210e006`; regression test commit: `0df204791fca84ae4fb0d244354ab85f88a30552`.
- Exact-head CI, CodeQL and repository governance were queued at the time of this register update; no passing result is claimed.


### 2026-12-19 Workstream 02 OIDC transaction expiry parity

- Development already enforces a ten-minute pending OIDC authorization lifetime, rejects future-dated state, binds issuer, validates PKCE verifier/nonce shape, and consumes the pending transaction once (`apps/web/src/oidc-callback-validation.mjs` and tests).
- The original repository has now been brought to equivalent behavior in `apps/web/src/auth/OidcSessionProvider.tsx`: sign-in records `ulms.oidc.created-at`; callback consumes the timestamp and rejects missing/malformed, future-dated or older-than-ten-minute transactions; state/verifier/nonce lengths are bounded; sign-out clears the timestamp.
- Original source commit `d94e37f5ffc468cfd968f890b469cafb20fe201a`; regression test commit `0781c60896aa4f6eadbd3975dd497f62d5ccc027`. Development's existing implementation and tests were retained; no redundant code copied.
- At register update, development exact-head CI and CodeQL were in progress and governance passed; original exact-head CI and CodeQL were in progress, governance/dependency checks queued. No overall CI acceptance is claimed. Workstream 02 remains IN PROGRESS.


- **OIDC regression-test correction:** a follow-up assertion was corrected to exercise a mismatched provider-error callback state (rather than treating a matching state as invalid). Updated test commit: `0781c60896aa4f6eadbd3975dd497f62d5ccc027`; CI remains pending.


## Live parity audit — 2026-12-20

This section supersedes earlier time-bound workflow observations where the same run has since completed. It is an inspection snapshot of each repository's current `main` branch, not a declaration of full synchronization.

### Default-branch and CI evidence

| Measure | `helloinnovators4/ulms` | `developulms/ulms` |
|---|---:|---:|
| Latest observed main commit | `dde2a00d9aa178277b1395a15475442592e82257` | `d92ff81b6dd52d8ba9a36984326ab8b94b319528` |
| Latest commit timestamp | 2026-12-19 21:03:52 UTC | 2026-12-19 21:03:50 UTC |
| Recursive Git tree entries | 496 | 888 |
| Frontend source paths under `apps/web/src/` | 93 | 255 |
| Test/spec paths (filename pattern inventory) | 99 | 100 |
| Documentation paths (`DOCS/` + `docs/`) | 196 | 218 |
| GitHub Actions workflow files | 4 | 7 |
| Open pull requests at inspection | 0 | 0 |
| Latest CI | success | success |
| Latest repository governance | success | success |
| Latest CodeQL | success | success |
| Latest dependency audit/review | success | no separate run in latest observed batch |

The latest observed successful runs were:
- Original: ULMS CI `50539467120`, repository governance `50539467257`, CodeQL `50539467106`, dependency vulnerability audit `50539467073`.
- Development: ULMS continuous integration `50539463812`, repository governance `50539463604`, CodeQL `50539463581`.

Immediately preceding CI runs had failures, but later main-branch runs completed successfully. Do not treat the superseded failed runs as the current status; retain them as history. No open PRs were returned by the repository API at this inspection.

### Confirmed source-tree divergence

- The original repository contains `apps/api/` (176 paths), while the development repository uses `services/` (365 paths) and has no `apps/api/` tree. These are different layouts and must be reconciled by domain/API contract, not copied blindly.
- The development repository has 255 frontend source paths versus 93 in the original. The development tree contains additional frontend workspaces, contract modules and regression tests; these are a priority for file-by-file disposition and safe porting.
- The original repository retains the uppercase `DOCS/` archive (191 paths) alongside lowercase `docs/`; the development repository uses lowercase `docs/` (218 paths). Case-sensitive path migration must preserve history and avoid duplicate or conflicting documents.
- Workflow sets differ: original has CI, CodeQL, dependency audit and repository governance; development additionally has API container build, dependency review and two deployment workflows.
- Root toolchains remain intentionally divergent pending full reconciliation: original uses pnpm 9.15.0 / Node >=20.19.0; development uses pnpm 10.17.1 / Node >=22.0.0. Lockfiles and scripts must be migrated only with a tested workspace/toolchain plan.

### Required next parity batches

1. Build a complete path disposition map across all 496 and 888 tree entries, including content-hash comparisons for same-path files. Classify each as identical, divergent, original-only, development-only, obsolete or unresolved.
2. Prioritize the 162-path frontend-source count difference: map every workspace, contract, component and test to the 91-module catalogue and 16 workstreams; port only after checking imports, API contracts, authorization, tenant scope and existing original implementations.
3. Reconcile backend domains between `apps/api/` and `services/`, including MongoDB repositories, migrations, tenant context, ABAC, transactional outbox, worker identity, audit and integration tests.
4. Reconcile docs by semantic topic and module/workstream ID; preserve original DOC evidence while adopting the canonical lowercase `docs/` organization through an explicit migration plan.
5. Align security workflows, dependency review/audit coverage, branch protections and deployment workflows without weakening either repository's checks.
6. Run exact-head frozen-lockfile install, lint, typecheck, unit/component/integration tests, build, PWA verification, CodeQL, dependency checks and governance independently in both repositories. Re-run MongoDB replica-set acceptance and cross-tenant negative tests where credentials/topology permit.
7. Update both parity registers with commit SHAs and test evidence after each completed batch. A batch is complete only when the same intended change is present and verified in both repositories.

### Explicit limitations of this audit

- Tree counts are path counts, not feature-completion counts.
- Test/spec counts are filename-pattern counts, not test case totals or pass counts.
- Green CI/security workflows do not establish production readiness or live authenticated lifecycle acceptance.
- No production deployment, external identity-provider flow, live Vercel sync, payment transaction or production MongoDB failover was exercised in this audit.
- Full repository parity is **not achieved**. The confirmed frontend, backend, documentation, workflow and toolchain differences remain open work.


## Frontend parity batch — 2026-12-20

### 91-module catalogue workspace brought into the original repository

The original repository now contains the canonical catalogue data and a usable, searchable catalogue workspace ported from the development repository's source of truth:

- `apps/web/src/module-catalog-data.ts` mirrors the development repository's catalogue source at the time of this batch (source blob `b699fb2ec9952dbeda014204e6bd1e577a7aec3f`).
- `apps/web/src/ModuleCatalogWorkspace.tsx` provides search across module IDs/names/dependencies/acceptance criteria, workstream and status filters, module selection, dependency display and acceptance criteria.
- `apps/web/src/WorkspaceNavigation.tsx` adds a dedicated 91-module catalogue navigation entry.
- `apps/web/src/App.tsx` routes that entry to the new workspace.
- `apps/web/src/ModuleCatalogWorkspace.test.tsx` covers the 91-record count, unique IDs, dependency referential integrity, search and selected-module details.

The catalogue remains an inventory, not evidence that modules are complete. Its current source snapshot states 91 total, 12 in progress, 79 planned and 0 verified by live acceptance. The original repository's 32-module historical delivery inventory and 38 workspace destinations remain distinct and have not been overwritten.

### Original repository commits

- Catalogue data: `e4434f824318be30af46e03b143df410e81b9001`
- Workspace component: `2f67ef42fb32c0d534c04ce7eb5cd3057bf4620e`
- App route: `e9ec5443842c5e75255b21cbc65e9a5834e5f9dd`
- Navigation: `e606e77dafbbf532b0e73558740281f0c71544f9`
- Regression tests: `abe756277b1ff5d0d97041fc332cf35de584bf86`

### Verification state

CI, typecheck, build, dependency audit, CodeQL and repository governance for the frontend batch must be judged from exact-head workflow runs after the final test commit. Earlier intermediate commits may have superseded/cancelled runs; do not treat an intermediate green run as final acceptance. The new feature has been committed directly to the original repository's `main` branch through the authorized GitHub connection. It has not yet been mirrored as source code into the development repository because that repository already contains the richer catalogue implementation and should retain its existing component and tests.

### Remaining parity work

- Integrate the catalogue data/acceptance model with the 16-workstream execution register and all 91 module IDs.
- Compare all 255 development frontend source paths against the original's 93 paths by content and dependency graph, then port missing capabilities in dependency-safe batches.
- Reconcile backend service/API contracts and tenant-security boundaries before porting backend code.
- Continue mirroring governance changes to both repositories and verify each exact head independently.


## Frontend catalogue documentation parity batch — 2026-12-20

The original repository was missing the canonical 91-module frontend coverage matrix, Phase 122 coverage/guard record and atomic module catalogue present in the development repository. The exact source contents were copied without alteration into the original repository:

| File | Source repository blob | Original repository commit |
|---|---|---|
| `docs/frontend/91-module-frontend-coverage-matrix.md` | `201c8e9161de5cfb1bbc35f8ee6ea15539d8a7f1` | `eb289bfad7768c0675a7ba2ace3e3b87c742b2fd` |
| `docs/frontend/91-module-coverage-phase-122.md` | `7f50afbbd7943bd0b55f698d49ef4036d00c8c5a` | `531cfd96c8ca9bfa7836f33989a84862670ce3ae` |
| `docs/modules/catalog.md` | `1bd74c6081b1b579314c227f8027e0d28d9ec1fd` | `c872d8951c9cb2b3f2e79b29d05bae91d5752eb6` |

This restores the explicit 91-module inventory and frontend traceability documentation to the original repository. It does **not** port the corresponding 255-path frontend source tree, does not make the catalog's historical status counts current automatically, and does not constitute implementation or acceptance of all 91 modules. The source documents retain their own dated status snapshots; future catalogue changes must be reconciled by module ID and verified commit evidence.

The next safe code batch remains source-level frontend reconciliation: compare same-path file contents, identify development-only workspaces/contracts/tests, and port each capability only after validating dependencies, API behavior, session/tenant boundaries, authorization and exact-head tests. Keep both repositories' toolchains and lockfiles independent until a tested migration plan exists.


## CI regression diagnosis and correction — 2026-12-20

The exact-head CI run for original-repository commit `e8afa4557c9bc8a7267c259f8df7afad484660e2` failed in `pnpm test`; MongoDB replica-set integration passed, and CodeQL, dependency audit and governance passed. The failure log identified two deterministic stale/ambiguous frontend assertions:

1. `apps/web/src/ModuleCatalogWorkspace.test.tsx` used `getByText('IAM-001')` after selecting PLT-001. The identifier legitimately appears in both the module list and selected-module dependency details. Updated the assertion to scope the lookup to the accessible `Selected module details` panel using Testing Library `within`.
2. `apps/web/src/WorkspaceNavigation.test.tsx` expected 39 destinations although the current navigation catalogue contains 40 unique destinations, including the 91-module catalogue workspace. Updated the assertion and description to 40.

Changes were committed to original `main`:
- `ee44dd0a9b97f31f1d4906b7bf62eba48f3bea57` — scope dependency assertion.
- `ce9af389922d9acfb9c932a7003b20effb148753` — correct workspace destination count.

These are test corrections only; no production component behavior was changed. The new exact-head CI must pass before this regression is considered closed. The code change is specific to the original repository's `apps/web` layout and must not be copied into the development repository's different frontend structure. Both repositories retain this shared diagnosis and parity record.


## Follow-up CI regression fixes — 2026-12-20

A rerun of original-repository CI after the first two test corrections exposed three additional stale frontend expectations:

- `apps/web/src/App.spec.tsx` contained two more assertions expecting 39 workspaces and two filtered-result assertions expecting a total of 39. Updated the catalogue-size assertions and visible count expectation to 40.
- `apps/web/src/ModuleCatalogWorkspace.test.tsx` assumed searching `PLT-001` would return exactly one record. The search intentionally indexes dependency references as well as module IDs, so dependent modules may also match. Updated the test to validate the live result-count status format while still asserting that the exact PLT-001 module is present.

Commits on original `main`:
- `e7e146d1fdd964005a1ffbbea9eb6025a53bbad2` — align app-shell workspace-count assertions with the 40-entry navigation catalogue.
- `6ebc8734531ca04c3febadfcd44d7684fe2b657a` — make the catalogue search test reflect dependency-aware matching.

These were test expectation corrections only. The underlying workspace navigation and catalogue search behavior were not weakened or changed. The new exact-head CI run is required to establish whether further regressions remain. The development repository has a different frontend tree and should not receive these original-layout test files.


### Module catalogue CI regression — 2026-12-20

The original repository's exact-head CI run `50579972987` exposed a test-only defect in `apps/web/src/ModuleCatalogWorkspace.test.tsx`: the status matcher escaped regex metacharacters twice, so it expected literal backslashes and failed despite the UI rendering the correct filtered count. The matcher was corrected to use an explicit digit character class and literal punctuation in original commit `46b0063b8888b5b5f3dd00e4541680591acd06c0`. This is a test assertion correction, not a production UI behavior change. CI, CodeQL, dependency audit and governance for the fix commit were queued at the last verification; the fix is not considered accepted until exact-head CI completes. Development's frontend has a distinct test layout; no original test file was copied into it.


## Exact-head verification and cross-repository frontend inventory — 2026-12-20

The latest original repository `helloinnovators4/ulms` `main` head is `c4ad83987b2f2787ef096d34f7b3acc6c4cf6007`. All four workflows for that exact SHA have completed successfully:

- ULMS CI: run `50580092823` — success; both `verify` and `mongo-replica-set` jobs passed.
- CodeQL: run `50580092883` — success.
- Dependency vulnerability audit: run `50580092825` — success.
- Repository governance: run `50580092832` — success.

This closes the previously recorded original-head CI regression at the level of the current commit. It does not establish production deployment acceptance or completion of all module workflows.

The current frontend source inventory was rechecked against both recursive Git trees. Original `apps/web/src/` contains 94 tracked files and 40 navigation destinations; this development repository's `apps/web/src/` contains 254 tracked files and its `App.tsx` declares a 55-value view type. These are different inventory measures, not directly comparable module-completion counts. Both applications have an `App.tsx`, but their navigation, auth/session, API contracts and component composition differ substantially. Preserve each architecture and reconcile by stable module IDs, user journeys, API contracts and tests; do not bulk-copy frontend files.

The latest development `main` head is `0cc5245e4ad7d969a9042efb2973d73a4617af00`. Its ULMS continuous integration (run `50580131001`) and repository governance (run `50580130983`) have succeeded. CodeQL (run `50580131000`) was still in progress at the time of this update. Development exact-head acceptance therefore remains partially pending.

The shared catalogue source remains 91 modules, classified 12 In progress and 79 Planned. These are roadmap statuses; no claim is made that all 91 have complete, production-accepted workflows. The repositories have no open pull requests at this inspection. This register is an evidence snapshot, not a declaration that all 16 workstreams are complete.


## MAD endpoint evidence correction — 2026-12-20

A source-level audit corrected an outdated blocker in `docs/frontend/91-module-frontend-coverage-matrix.md`. The original API already registers `MasterAdminDashboardController` in `apps/api/src/app.module.ts`; its `GET /platform/mad/overview` route uses OIDC authentication plus `PlatformAdminAuthorizationGuard`, which requires recent MFA and an authorized platform action. `MasterAdminDashboardService` reads aggregate counts from MongoDB, checks readiness, records platform-admin audit outcomes, and fails closed if metrics or audit evidence are unavailable. Controller and service unit tests are present. The matching development implementation is also registered in `services/api/src/platform-admin/platform-admin.module.ts` and uses recent signed MFA, `audit.read`, transactionally persisted audit evidence and aggregate-only queries.

The stale claim that no MAD overview controller/route existed has been removed from the shared matrix in both repositories. This does not mean the complete MAD vision is finished: current aggregates cover platform grants, pending approvals, active tenant memberships, demo-data governance and platform-admin action outcomes. Service health/performance, infrastructure/resource utilization, operational alerts, financial aggregates, production identity-provider configuration and live authenticated end-to-end acceptance remain open. No module status was promoted.


## MAD aggregate query execution bound — 2026-12-20

The original repository's `MongoDatabaseService.getMasterAdminDashboardCounts` previously issued 13 parallel `countDocuments` operations without an execution-time bound. Each count now supplies MongoDB `maxTimeMS: 5000`, so an overloaded or pathological aggregate query fails closed rather than occupying an API request indefinitely. Its unit test now asserts all 13 operations carry the five-second bound. Original implementation commit `0229e0cef0ce8e151dfff4af02dedbfc6e3506dc`; test commit `547d68fd6cc3e74d7755d5cb70db23eca943d88f`. The development repository already applies `maxTimeMS: 5000` and bounded count limits in `MadOverviewRepository`; no redundant code change was made there. The code change is original-layout-specific, while the verified readiness correction and execution evidence are recorded in both repositories. Exact-head workflows must pass before this hardening is considered CI-verified.


## MAD aggregate resource bounds — 2026-12-20

The original repository's MAD MongoDB read model now bounds all 13 aggregate count operations with a 5-second execution timeout and an explicit count limit. Platform grants, pending approvals, demo-dataset and audit-outcome counts cap at 100,000; active tenant memberships cap at 1,000,000. The repository rejects counts at the sentinel limit rather than presenting a silently truncated number. Tests verify all 13 query options and reject over-limit results.

Original implementation commit: `2315b69265aa70a0b67ae4e0dec1a16ccbabdb7d`. Test commit: `58733ebffeb4f48b68392af1fbad37c99a72c33a`. This code change is original-repository-specific because the development backend uses a separate aggregate read-model repository with its own 5-second bounded aggregation/query contracts; no cross-architecture file copy was made. Exact-head CI, CodeQL, dependency audit and governance must be checked after the implementation/test commits. This does not expand MAD's metric scope or complete the full dashboard acceptance requirements.


## Live repository inspection — 2026-12-20

This update records a fresh GitHub default-branch inspection. Counts below are Git tree entries at the inspected heads, not estimates of completed product functionality.

| Repository | Inspected head | Tracked files | Root layout observations |
|---|---|---:|---|
| `developulms/ulms` | `e08fd1510e82a93cc1198a61b3b722ec92d74e47` | 834 | `apps/web`, `services/`, `packages/`, `infra/`, lowercase `docs/` |
| `helloinnovators4/ulms` | `c38638195ac4f1f680f3305533e780045bd6fcb5` | 480 | `apps/web`, `apps/api`, `scripts/`, both `DOCS/` and lowercase `docs/` |

The development repository has a broader frontend source/test inventory and the 91-module catalogue implementation. The original repository has distinct API implementation, migration, MongoDB and security assets that are not interchangeable with the development repository's service layout. Both contain MAC/MAD frontend assets. These are complementary inventories; neither tree is a safe wholesale replacement for the other.

### Exact-head workflow observation

- Development head `e08fd151`: ULMS continuous integration and CodeQL were in progress; repository governance completed successfully. The preceding head `5c551b4` had CI, CodeQL and governance successful.
- Original head `c386381`: ULMS CI, dependency vulnerability audit and repository governance completed successfully; CodeQL was in progress. The preceding head `58733eb` had CI, CodeQL and governance successful; dependency audit was cancelled on that earlier run.
- No open pull requests were returned for either repository during this inspection. This does not rule out closed PR history or changes pushed directly to main.

### Immediate parity work remaining

1. Continue source-level path disposition across all 834 and 480 tracked entries; the counts alone are not a full diff or equivalence claim.
2. Reconcile frontend route/view identifiers and the 91 atomic module IDs against both apps without copying either application shell wholesale.
3. Preserve original-only API, migration, MongoDB and security capabilities while mapping them to the development repository's service/package architecture.
4. Keep root manifests, Node/pnpm versions, lockfiles, scripts and CI workflows independently valid; do not copy manifests or lockfiles across incompatible workspace layouts.
5. Re-run exact-head CI/security checks after every code change and record final conclusions, not intermediate workflow states.
6. Keep live authenticated deployment acceptance separate from static inventory and CI. No production-readiness or 91-module-completion claim is made by this inspection.



## Student portal route integrity — 2026-12-20

The development repository now centralizes student portal destination resolution in `apps/web/src/student-portal-navigation.mjs`. Workspace targets are checked against the application's declared `View` union; assessment remains deliberately routed to the student Learning workspace rather than the staff Gradebook, and academic records link to the released-results section. The navigation component consumes the resolver instead of embedding route decisions inline. Regression tests cover destination uniqueness, readiness declarations, route registration and the two intentional special cases.

Development commits: resolver `caecb7f77950c443fec9e4ae2cf011a86c21be5d`; component `90e58f4f1a1cfa3288684abe58a8ccdfd6fa225e`; route-integrity tests `f7c34cc8d7d337f24e718a66837d5d1ef4f505a6`. The original repository does not currently contain the same dedicated student-portal navigation component; its student records and enrolment workspaces are separate. Do not mark this feature as cross-repository parity until an equivalent role-workspace navigation surface is implemented and tested in the original application. This is a scoped, architecture-specific increment, not a claim that student services or the complete frontend are finished.


### Student portal parity follow-up — 2026-12-20

The initial gap has now been addressed in the original application using its own `WorkspaceId` and `workspaceGroups` architecture. A dedicated `StudentPortalWorkspace` is registered in the original workspace navigation and application switch; it exposes released results and student records as partially connected, with learning, assessment, timetabling, finance, library, communications, support and notifications explicitly marked planned. Tests verify all ten destination IDs resolve to registered workspaces, the portal is wired into the shell, and only the two existing student record/result areas are represented as partially connected.

Original commits: navigation `b72bc9c2ebfae391009222da3497f71f80e400db`; workspace `7856dda3d99d350fd7860adf2393a275dba3dded`; shell wiring `4fd7bf58001a33b351a78d7ca32913d356166001`; route tests `cc5d77cda2cc97fc768115efa286d9322b2c590e`. This is a separate implementation, not a copied component. The earlier statement that the original repository lacked this dedicated surface is superseded by these commits. The development implementation's declaration-file typecheck gap was identified from CI and corrected in commit `ed931c0d04de3fe2399e6325a05717a2418d6d1a`; exact-head CI remains pending.


### Student portal regression-test corrections — 2026-12-20

CI on the student-portal resolver identified two stale source-structure assertions in `student-released-results-lifecycle.test.mjs`: they asserted inline route conditionals after navigation had been centralized. The assertions now exercise `getStudentDestinationNavigation` directly for the assessment-to-Learning route and the records-to-released-results anchor. The correction is commit `e1e8337ac77aa0ffc6f03a28975a7763cd65e851`. An earlier run for `cc89edd2` failed the test stage; the corrected head's workflow `50583090971` is running. Do not mark the new test suite as passed until that run completes.


## Exact-head parity checkpoint — 2026-12-20 04:58 UTC

This checkpoint supersedes older workflow observations above where their heads or run states differ.

| Repository | Default branch head | Recursive tree entries | Latest exact-head CI/security/governance |
|---|---|---:|---|
| `developulms/ulms` | `62b9ed0a6c61b82fbfbaf5935238255c6ce769b0` | 888 | ULMS CI, CodeQL and repository governance: success |
| `helloinnovators4/ulms` | `508385a2a6adee86a6df8859c837be91cb3c5b2e` | 506 | ULMS CI, CodeQL, dependency audit and repository governance: success |

Both heads contain the student-portal CI regression correction checkpoint and the most recent CI run for each repository completed successfully. No open pull requests were returned by repository-scoped GitHub search at this inspection. This is exact-head workflow evidence, not live deployment acceptance.

### Current parity facts

- Both repositories are writable through their separately authorized GitHub connections and both default branches are `main`.
- The recursive trees are not identical: development has 888 entries and original has 506. The difference in tree size is not a measure of delivered modules.
- The development repository has the broader React/Vite/Tailwind/PWA frontend source and workspace test inventory. The original repository retains a distinct NestJS API, MongoDB-native persistence, migration, transaction and security implementation. Preserve both; do not mirror by wholesale copy.
- The development repository contains the canonical parity register, 91-module catalogue and broad documentation hierarchy. The original repository's current `docs/` root did not contain this parity register at inspection, so this file is the original-repository mirror establishing the same checkpoint and synchronization rules.
- Recent exact-head CI is green in both repositories. No claim is made that all 16 workstreams, all 91 modules, production deployment, or live authenticated acceptance are complete.

### Next engineering sequence

1. Continue path-level comparison of both recursive trees and classify every path as identical, divergent, original-only, development-only, obsolete or unresolved.
2. Reconcile frontend capabilities by stable module IDs, user journeys, API contracts, authorization and regression tests; preserve each repository's native app shell and package toolchain.
3. Map original-only API, MongoDB, migration and security capabilities into the development service architecture only through tested contract-level ports; retain original evidence until equivalent acceptance exists.
4. Continue the 16 workstreams and 91-module catalogue with implementation, test, integration and acceptance evidence. Keep planned/partial/unverified distinct from complete.
5. Re-run exact-head CI, CodeQL, dependency/security and governance checks after each batch; keep live authenticated deployment acceptance separate.

### Verification boundary

The latest observed workflow runs completed successfully at the inspected heads. GitHub Actions green does not verify external identity-provider configuration, real tenant provisioning, payment/hosting providers, operational metrics, or production authenticated user journeys. No production-readiness claim is made.


## Post-update workflow verification — 2026-12-20

The documentation parity commits themselves have now been checked by exact-commit workflow-run lookup and job-level inspection.

### Development repository — `developulms/ulms`

- Commit: `d51159862cf9914d2a39780b67bfeee9a3bc59b5`.
- ULMS continuous integration run `50584637808`: success; workspace install, typecheck and build job succeeded.
- CodeQL run `50584637745`: success; TypeScript/JavaScript analysis job succeeded.
- Repository governance run `50584637752`: success; required governance documents job succeeded.
- No separate dependency-audit workflow was returned for this commit; do not infer one from CI.

### Original repository — `helloinnovators4/ulms`

- Commit: `7c28f9ef20fa5f9af99d3f89816a27c1d1d47875`.
- ULMS CI run `50584640859`: success; both `verify` and `mongo-replica-set` jobs succeeded.
- CodeQL run `50584640810`: success.
- Repository governance run `50584640796`: success.
- Dependency vulnerability audit run `50584640793`: success; locked-dependency audit job succeeded.

All seven returned workflow runs completed successfully, and all inspected jobs have successful conclusions with no failed steps. Repository-scoped open-PR searches returned zero open PRs for both repositories. This verifies the documentation commits and the configured checks only; it is not a full source-tree parity audit, production deployment acceptance, or completion of the 16 workstreams / 91 modules.

### Next unresolved engineering work

- Complete source-level path and API-contract parity mapping across the distinct repository architectures.
- Continue whole-project frontend implementation against the 91 stable module IDs, preserving explicit partial/planned states and role/tenant boundaries.
- Continue all 16 workstreams and record implementation/test/integration/acceptance evidence in both repositories.
- Keep development dependency-audit coverage visible as a separately tracked verification gap until an equivalent workflow or other approved audit evidence is available.
- Perform live authenticated deployment and tenant lifecycle acceptance only against explicitly configured environments; CI does not substitute for it.


## Open delivery and governance issues — 2026-12-20

The open-PR search returned zero pull requests in either repository; this must not be confused with zero outstanding work. A separate open-issue search found the following active development-repository trackers:

- [#641 — Whole-project frontend: close 91-module live authenticated lifecycle gaps](https://github.com/developulms/ulms/issues/641). This is the current cross-cutting acceptance tracker. It requires real authenticated, tenant-safe domain workflows, full role journeys, MAC/MAD, PWA/device lifecycle, E2E tests and live deployment evidence. Its baseline records 12 In progress / 79 Planned roadmap labels and all 91 live-acceptance states Not verified.
- [#517 — Operationalise the complete 91-module frontend against authenticated ecosystem services](https://github.com/developulms/ulms/issues/517). It documents the current generic domain workspace as an explicitly non-executable scope shell and sets the API/auth/tenant/domain lifecycle and acceptance requirements. Do not treat route presence or placeholder copy as implementation.
- [#29 — Repository administration: enable Dependency Graph and protect main](https://github.com/developulms/ulms/issues/29). This includes owner-side branch-protection/ruleset and Dependency Graph verification actions. These settings are not verified by a passing CI run and must not be claimed as configured.

The original repository's open-issue search returned no open issues at this inspection; cross-repository delivery blockers remain tracked in the development repository and mirrored here for visibility. No issue was closed or module status promoted by this documentation update.

### Work performed in this execution

- Updated the parity register in both repositories with exact workflow job-level evidence for the preceding documentation commits.
- Verified both repositories' new parity-register commits exist on `main`; no workflow runs were returned for those newest commits at the time checked, so do not mark those newest commits CI-verified yet.
- Reconfirmed the next substantive priority is implementation against #641/#517, not adding further placeholder navigation or documentation-only phase claims.


## MAD aggregate query parity correction — 2026-12-20

### Development repository implementation

- Hardened `services/api/src/platform-admin/mad-overview.repository.ts` so MAD dashboard aggregate reads no longer use unbounded MongoDB aggregation pipelines for demo-dataset and platform-admin action counts.
- Replaced those two aggregation pipelines with 10 bounded `countDocuments` queries: seven dataset totals/subtotals and three action outcomes. Every query is capped at 100,001 documents, uses a 5-second server execution limit, and carries the active transaction session.
- Existing scalar limits remain: platform grants and pending approvals cap at 100,001; tenant memberships cap at 1,000,001. The service fails closed when any result exceeds its accepted ceiling or subtotal integrity checks fail.
- Added `services/api/test/mad-overview.repository.test.cjs` to assert all 13 query calls are bounded, transaction-bound, correctly filtered, and avoid aggregation.
- Source commit: `c60a20cb49682080a291f0ca37a8dd4bc5d9b391`; regression-test commit: `b08520a1d9fd08460023f9ef883c1b9383a29766`.

### Original repository parity

- The original repository already implements the equivalent bounded approach in `apps/api/src/database/mongo-database.service.ts#getMasterAdminDashboardCounts`: 13 individual `countDocuments` calls, each with a 5-second limit and result ceilings, followed by integrity validation.
- No redundant original-repository code change was made; its implementation is the reference behavior now matched by the development service. This preserves the distinct repository architecture rather than copying files across incompatible paths.

### Verification boundary

- The regression test is committed and configured under the API package's `node --test test/*.test.cjs` script.
- Exact-head GitHub Actions runs were not returned for the test commit at the time of this record. Do not mark the new implementation CI-verified until the workflow is observed and passes.
- This is a bounded-query hardening increment for MAD, not completion of all MAD metrics, all modules, all workstreams, or live deployment acceptance.


## Academic calendar policy response-contract hardening — 2026-12-20

### Development frontend implementation

- Strengthened `apps/web/src/calendar-policy-contract.mjs` so tenant policy list responses are rejected unless effective dates and timestamps are canonical ISO values, academic-year boundaries are real calendar dates, term-count/duration/gap ranges are internally consistent, registration/examination windows are bounded integers, and every holiday record has a valid code, name and ordered date range.
- Strengthened audit-page validation for non-empty actor/policy identifiers, valid policy codes and versions, canonical occurrence timestamps, supported action names and optional string reasons.
- Added regression coverage for malformed holiday records, impossible dates, invalid term/window ranges, malformed timestamps and audit actor/timestamp failures.
- Implementation commit: `74eb170a0385b0eb077967dbd5acaf5c626dbe4b`; regression-test commit: `2343927c1bc97947c9889efeb2a1f3784fe636d4`.

### Original repository parity and verification boundary

- This is a development React frontend response-boundary correction. The original repository has a different frontend/API layout; no equivalent original frontend file was established in this change, so no cross-architecture source copy was made.
- Both repository parity registers are updated to preserve the same cross-repository delivery record.
- GitHub Actions for the latest frontend code/test commits must complete successfully before this increment is marked CI-verified. This change does not claim full academic calendar acceptance or completion of all 91 modules / 16 workstreams.


### Academic calendar policy contract follow-up — 2026-12-20

- Extended the frontend response validator to verify timezone identifiers using the runtime IANA timezone database and reject duplicate holiday codes in server-returned policy documents.
- Added regression cases for unsupported timezone identifiers, valid IANA zones, duplicate holiday codes and invalid holiday codes.
- Development commits: `7806aac77b640ca1fb583397664ed0262faac22f` (implementation) and `b96f40acc19c8733925d7570e53befe7ce94af69` (tests).
- This is a continuation of the academic-calendar response-boundary work above; the original repository remains architecture-distinct and receives this parity record only. Exact-head CI and CodeQL must complete before verification is claimed.


### Original repository implementation parity correction — 2026-12-20

- Further tree inspection confirmed the original repository also contains `apps/web/src/calendar-policy-contract.mjs`; the same strict response-boundary rules were therefore implemented there rather than leaving this increment documentation-only on the original side.
- Original implementation commit: `2e3609f06de91e4ac39895c21a2e00e210375396`; new original-repository regression tests: `e12a63946771cdeee2548ce6eba31f3d8233d668`.
- Both codebases now reject unsupported IANA timezone identifiers, duplicate/invalid holiday codes and malformed holiday date ranges, invalid academic boundary dates, inconsistent term ranges, and non-canonical audit timestamps/actors. The development side additionally includes focused tests for the full policy contract.
- Exact-head CI/CodeQL remains pending; this parity increment is not marked verified until checks finish in both repositories.


## Term dependency contract regression fix — 2026-12-20

- Fixed the Vitest/jsdom regression in `apps/web/src/term-dependency-contract.test.mjs`: the workspace source assertion now resolves the TSX file from the web workspace working directory rather than relying on a transformed `import.meta.url` value that is not a filesystem URL in the test environment.
- Preserved the API/UI 128-character dependency-identifier boundary assertion and added the corresponding workspace-source assertion to the development repository's test, aligning regression coverage without copying incompatible application code.
- Original PR [#286](https://github.com/helloinnovators4/ulms/pull/286) merged as `962c060a962911beac99665999881a2bd485f33f`; development PR [#683](https://github.com/developulms/ulms/pull/683) merged as `e3f7b16378a46775418976de5f584ec1b9e46b92`.
- Exact PR-head checks passed before merge: original CodeQL, canonical-register verification, dependency audit, TypeScript/JavaScript analysis, application verification and MongoDB replica-set jobs; development CodeQL, dependency review, governance, TypeScript/JavaScript analysis and workspace install/typecheck/build.
- Post-merge `main` workflows have been triggered on both merge commits and were still queued/in progress at the last inspection. Do not treat the post-merge heads as fully verified until those workflows finish successfully.
- This closes one test-environment regression and aligns one contract test. It does not close the whole-project frontend issue, establish repository parity, or promote any catalogue module to live-accepted.


## Authenticated notification workspace unmount safety — 2026-12-20

- Both frontend implementations now increment the request-generation epoch during effect cleanup. Any pending inbox load, cursor-page request, mark-read mutation or notification-send response is therefore stale after the workspace unmounts and cannot update the departed workspace state.
- Added regression coverage: original React/Vitest source-contract test and development Node test-harness source-contract test.
- Implementation and tests are proposed in original PR [#287](https://github.com/helloinnovators4/ulms/pull/287) and development PR [#684](https://github.com/developulms/ulms/pull/684). Exact-head CI is pending; do not mark this increment verified or merge until all required checks pass.
- This closes a component lifecycle race only. It does not complete external notification delivery, preferences, notification orchestration, the whole communications workstream or the 91-module frontend.

## Lifecycle and academic-term dependency status correction — 2026-12-20

- Superseding the earlier pending-status note above: original PR [#287](https://github.com/helloinnovators4/ulms/pull/287) merged as `365133348c99d76b49ef8dd6d6496d0652bb82a8`; development PR [#684](https://github.com/developulms/ulms/pull/684) merged as `334d647ebcd765da04cd8f40150263685d52206e`. Both added request-generation invalidation during authenticated Notifications workspace unmount cleanup. These are merged component lifecycle fixes, not completion of notification delivery or the communications workstream.
- Original PR [#288](https://github.com/helloinnovators4/ulms/pull/288) merged as `2d1915ae1ec1f89b497090d8e140f70863ddb32b`; it limits the original frontend manual dependency choices to the currently integrated gradebook-assessment link and documents automatic course-offering/enrolment registration.
- Development PR [#685](https://github.com/developulms/ulms/pull/685) is the paired backend/frontend/test increment. Its backend now permits manual registration only for an existing tenant-scoped gradebook assessment whose course offering belongs to the selected calendar term; course offerings and enrolments must use their own transactional adapters, and unsupported domains fail closed. Regression tests cover valid assessment linkage, cross-term rejection, unsupported domains and prevention of duplicate adapter registrations.
- The development PR was updated after its initial CI run to narrow manual registration to gradebook assessments only. Its latest exact-head checks must be re-run and all required jobs must pass before merge; no successful CI claim is made here.
- The original repository has no matching academic-calendar API service implementation in its current architecture, so the backend guard is development-repository-specific while the UI and parity record are aligned across both repositories. This is an explicit architecture difference, not a claim that the backend implementation is mirrored.
- These increments do not complete the academic workstream, establish repository-wide parity, or mark any of the 91 modules / 16 workstreams as live-accepted. Placeholder routes and green CI remain insufficient for module acceptance.


## Academic-term dependency validation — merged parity checkpoint (2026-12-20)

- Development PR [#685](https://github.com/developulms/ulms/pull/685) merged successfully as `6fc74bd9e09254cce845b219125900ec4f4d7bc9`. Its exact PR-head commit `5bf4129c2f56921f8428b63f8d86a1ae33df3534` completed all five returned checks successfully: ULMS continuous integration, API container image, dependency review, CodeQL and repository governance.
- The paired original-repository fix was already merged in PR [#290](https://github.com/helloinnovators4/ulms/pull/290) as `6eb0142570ac13b03c77cc9e8b766efd58b58f29`; all four required PR-head checks had passed before merge.
- The regression tests now exercise a real tenant-scoped assessment linked to a course offering in the selected term, and assert that unsupported manual dependency types are rejected using the service's actual contract wording.
- The original repository has no equivalent academic-calendar API service, so the backend enforcement is development-specific; the original's paired frontend/domain restriction remains in its own architecture. This is intentional contract-level parity, not wholesale source mirroring.
- Development post-merge workflows were observed queued immediately after merge: ULMS CI run `50589208766`, API container image `50589208767`, CodeQL `50589208775`, and repository governance `50589208779`. Their final conclusions were not yet available at this checkpoint.
- No catalogue module or workstream is promoted to live-accepted by this fix. The programme baseline remains 91 atomic modules across 16 workstreams, with 12 In progress / 79 Planned roadmap labels and all live-acceptance states unverified. Full authenticated domain lifecycle and production acceptance remain open under [issue #641](https://github.com/developulms/ulms/issues/641).


## Post-merge workflow verification — 2026-12-20

- Development academic-term dependency fix PR #685 is merged. Its post-merge ULMS CI run 50589208766, production API image run 50589208767 and CodeQL run 50589208775 completed successfully. The CI job completed workspace install, typecheck and build; the API image job completed the production image build; CodeQL analysis completed successfully.
- Development parity-register documentation commit checks also completed successfully: workspace install/typecheck/build run 50589243615 and CodeQL run 50589243604.
- Original parity-register documentation commit checks completed successfully: verify and three-member MongoDB replica-set jobs in run 50589247165; dependency audit run 50589247116; repository governance run 50589247167; and CodeQL run 50589247241.
- These workflow results verify the named commits and checks only. They do not establish live deployment acceptance or complete any catalogue module by themselves. The programme target remains all 91 atomic modules across 16 workstreams; current roadmap labels (12 In progress / 79 Planned) are backlog classifications, not the desired final state. A module remains incomplete until its module-specific implementation, authenticated lifecycle, tenant/security controls, persistence, audit, failure handling, tests and live acceptance evidence pass.
- Both repositories must continue to be updated and reconciled without erasing architecture-specific contracts or claiming byte-identical implementations where their service layers differ.


## Verified tree comparison — 2026-12-21 (refreshed after PR #819)

Recursive path comparison at development main `39bb048d37a7229e56fa5fb963a3ab57c36b00a6` and recovered main `1f8aa14d93cb2479e5b7c7d2cade7a4aca2ba17e`:

| Measure | developulms/ulms | helloinnovators4/ulms |
|---|---:|---:|
| Files | 902 | 488 |

- Identical paths: **91**
- Development-only paths: **811**
- Recovered-only paths: **397**
- Distinct paths: **1299**

The full manifest is in [the tree path inventory](engineering/repository-tree-path-inventory-2026-12-21.md). This is a path-only comparison. Matching paths do not prove content parity; different paths do not prove missing functionality. Uppercase `DOCS/` and lowercase `docs/` require semantic mapping. No unique path should be deleted or ignored without file-level review.

**Parity remains incomplete:** shared-path content hashes, renamed-document mapping, code/API equivalence, workflow/toolchain compatibility, and cross-repository test/acceptance parity still require review.


### Follow-up observation — 2026-12-21 after PR #818

- Development main: `25100a371e7f2694b07cb28d72409c47234810b1`; recovered main: `6f76a2c41564bff5e755f0b0fb1cdced1a372f9b`.
- Recomputed recursive tree counts: 899 development files, 488 recovered files, 91 shared paths, 808 development-only paths, 397 recovered-only paths and 1,296 distinct paths.
- The IAM-005 implementation added three development-only paths: `docs/modules/IAM-005-privileged-access-management.md`, `services/api/src/platform-admin/privileged-access-policy.ts`, and `services/api/test/privileged-access-policy.test.cjs`.
- This is path-level comparison only. Semantic equivalence, source parity, runtime behavior and production acceptance still require separate review.


### Follow-up observation — 2026-12-21 after PR #819

- Development main: `d2a28f2377034f59d1ec2e4e17b34b5b05d5deb3`; recovered main: `6f76a2c41564bff5e755f0b0fb1cdced1a372f9b`.
- Recomputed recursive tree counts: 902 development files, 488 recovered files, 91 shared paths, 811 development-only paths, 397 recovered-only paths and 1,299 distinct paths.
- IAM-008 added three development-only paths: `docs/modules/IAM-008-secret-and-credential-management.md`, `services/api/src/platform-admin/secret-reference-policy.ts`, and `services/api/test/secret-reference-policy.test.cjs`.
- This remains path-level evidence only. Semantic equivalence, source parity, runtime behavior and production acceptance require separate review.


## Current cross-repository checkpoint — 2026-12-21 (post-PR #825)

- Development main: `598d1c4d089117738a3ec466473f852ba545d093`; recovered main: `6f76a2c41564bff5e755f0b0fb1cdced1a372f9b`.
- Recursive tracked-file counts: 919 development, 488 recovered; 91 identical paths, 828 development-only paths, 397 recovered-only paths and 1,316 distinct paths.
- Canonical programme: 91 modules, 39 In progress, 52 Planned, 0 accepted and 0 verified.
- PRs #821–#825 added IAM-001 session lifecycle, INT-002 webhook verification, IAM-006 lifecycle policy, IAM-002 step-up acceptance documentation and European interoperability research. These new paths are listed in the path-level manifest.
- The comparison is path-only. It does not prove semantic, behavioral or security parity; old-only material must be dispositioned through the reconciliation register before any deletion or replacement.


## Current cross-repository checkpoint — 2026-12-21 (post-OPS-004)

- Development main: `598d1c4d089117738a3ec466473f852ba545d093`; recovered main: `6f76a2c41564bff5e755f0b0fb1cdced1a372f9b`.
- Recursive tracked-file counts: 915 development, 488 recovered; 91 shared paths, 824 development-only paths, 397 recovered-only paths and 1,312 distinct paths.
- Canonical programme: 91 modules, 37 In progress, 54 Planned, 0 accepted and 0 verified.
- PR #828 adds the OPS-004 backup/restore policy foundation; its storage, KMS, scheduler, restore execution and drill requirements remain open.
- This comparison remains path-level evidence, not semantic or runtime parity.


## Current cross-repository checkpoint — 2026-12-21 (post-IAM-007 audit record)

- Development main: `598d1c4d089117738a3ec466473f852ba545d093`; recovered main: `6f76a2c41564bff5e755f0b0fb1cdced1a372f9b`.
- Recursive tracked-file counts: 916 development, 488 recovered; 91 shared paths, 825 development-only paths, 397 recovered-only paths and 1,313 distinct paths.
- Canonical programme remains 91 modules, 37 In progress, 54 Planned, 0 accepted and 0 verified. IAM-007 has a new acceptance record but remains Planned until implementation evidence exists.
- The current open queue at this observation is 65 PRs (62 drafts, 3 ready); ready PRs include the current audit refresh and OFF-002 cache hardening.


## Current cross-repository checkpoint — 2026-12-21 (post-OFF-002)

- Development main: `598d1c4d089117738a3ec466473f852ba545d093`; recovered main: `6f76a2c41564bff5e755f0b0fb1cdced1a372f9b`.
- Recursive tracked-file counts: 917 development, 488 recovered; 91 shared paths, 826 development-only paths, 397 recovered-only paths and 1,314 distinct paths.
- Canonical programme: 91 modules, 38 In progress, 53 Planned, 0 accepted and 0 verified.
- PR #833 adds OFF-002 IndexedDB cache hardening; the cache remains read-only and browser E2E, quota/migration, cross-tab and durable sync/conflict work remain open.


## Current cross-repository checkpoint — 2026-12-21 (post-IAM-007)

- Development main: `598d1c4d089117738a3ec466473f852ba545d093`; recovered main snapshot: `6f76a2c41564bff5e755f0b0fb1cdced1a372f9b`.
- Recursive tracked-file counts: 919 development, 488 recovered; 91 shared paths, 828 development-only paths, 397 recovered-only paths and 1,316 distinct paths.
- Canonical programme: 91 modules, 39 In progress, 52 Planned, 0 accepted and 0 verified.
- PR #839 adds IAM-007 metadata-only audit envelope policy; shared transactional writer, complete producer coverage and keyed/external tamper evidence remain open.


## Primary/companion checkpoint — post-PR #989 (22 December 2026)

- Primary `developulms/ulms`: `0a9b7c33962aa29c273af46eed070fa94a8db0db`; 91-module catalogue **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete**.
- Companion `helloinnovators4/ulms`: local catalogue remains **75 In progress / 16 Planned**. PR #337 merged the documentation-only parity update after primary PR #982; no primary-only source code is claimed present in the companion.
- Primary-only partial increments since the companion snapshot include PR #976 and PR #989 for MAD-001 and PR #982 for DEV-002. Companion implementation requires stable-ID crosswalk, architecture mapping, tenant-isolation/security tests and local acceptance.
- The two remaining primary Planned modules are ANA-003 and ANA-004. Their design specifications are present in primary `docs/modules/`; this does not change companion status.


## Primary/companion checkpoint — post-PR #986 (22 December 2026)

- Primary developulms/ulms mainline: `2095b8f5be329a43eb0cd05a9611fbf85dd32e9b`; 91-module catalogue **89 In progress / 2 Planned / 0 fully accepted / 0 verified complete**.
- Companion helloinnovators4/ulms local catalogue remains **75 In progress / 16 Planned**.
- PR #986 merged DEV-002 registered-scope and strict-input hardening. It remains a partial policy increment; durable registry, secret lifecycle, IAM-005 approval, atomic quotas and gateway enforcement remain open.
- PR #976 and PR #989 remain partial MAD-001 increments; fleet-wide telemetry, worker/provider health, historical SLOs and alert lifecycle remain open.
- PR #988's ANA-003/ANA-004 specifications do not change either repository's implementation status.
- The whole-ecosystem standards crosswalk is present in primary `docs/research/`; it is not yet a companion source-code or standards-adapter implementation.


## Companion documentation merge confirmation — PR #338 (22 December 2026)

Companion PR #338 merged at `f8e3e356d23d7c2e1b428e4aeaa3ee34973547f7` after exact-head ULMS CI, CodeQL, dependency audit and repository governance all passed. It mirrors the whole-ecosystem standards crosswalk and updates the companion README, global research audit and parity register to the post-PR #986/#988/#989 primary checkpoint. The companion's local catalogue remains **75 In Progress / 16 Planned**; this is documentation parity only, not a source-code port or runtime parity claim.


## Primary mainline checkpoint — after PR #997 (22 December 2026)

| Repository | Mainline head | Catalogue status | Evidence |
|---|---|---:|---|
| `developulms/ulms` | `3c0d3e202bc1119cc73ded118ba6941b08d1d758` | 91 In progress / 0 Planned / 0 fully accepted / 0 verified | PR #993 ANA-004 and PR #997 ANA-003 merged after all five exact-head workflows passed; both are partial policy foundations only. |
| `helloinnovators4/ulms` | independent mainline | 75 In progress / 16 Planned / 0 fully accepted / 0 verified | PR #338/#339 documentation parity only; no primary source-code port or catalogue status copy. |

No whole module is accepted or verified complete. ANA-003 still needs durable jobs, outbox, worker, encrypted artifact storage, COM-003 delivery, API/UI and operational acceptance. ANA-004 still needs a search backend, durable indexing, IAM-004 adapter, source hydration, API/UI and operational acceptance. Preserve the companion's independent catalogue and architecture-specific evidence.


## Primary/companion checkpoint — post-PR #1001 (22 December 2026)

- Primary `developulms/ulms`: PR #1001 merged at `e401e9be8f2ea9641183f4c30b5a881cc3d44246` after exact-head CI, CodeQL, dependency review, API container build and repository governance all passed. It hardens the OPS-003 health-alert rule/sample parser to reject symbol, non-enumerable and accessor-backed fields without invoking getters. OPS-003/MAD-001 remain partial; no telemetry collection, durable alert-state store, notification delivery or incident lifecycle is added.
- Primary catalogue remains **91 In progress / 0 Planned / 0 fully accepted / 0 verified complete**.
- Companion catalogue remains **75 In progress / 16 Planned**; no OPS-003 source-code port is claimed.


## Live repository and execution checkpoint — 2026-12-23 07:04 +03:00

### Corrected access and repository measurements

The connected GitHub account for each owner was queried directly on 2026-12-23. Both `developulms/ulms` and `helloinnovators4/ulms` report admin, maintain, pull and push permissions; both default branches are `main`. The prior statement that the original repository was pull-only is stale and is superseded. Repository API sizes at this observation were 15,503 KB for development and 9,447 KB for original; sizes are not measures of implementation completeness.

### Latest observed mainline commits

- Development `developulms/ulms`: latest observed commit `d4f7f96da603e183143cf8480f6594070039b4fe` — payment-provider event lifetime validation. Recent merged increments include PR #1027 (COM-001 scheduled publication guard) and PR #1028 (payment-intent validity-window guard). PR #1029 (refund lifecycle timestamp ordering) is an open draft and must not be represented as merged.
- Original `helloinnovators4/ulms`: latest observed commit `894aa9597dd3892a3b147f1853ff1ef2e700c248` — mirrored whole-ecosystem research audit. Its exact-head push workflows observed at this checkpoint: ULMS CI, CodeQL, dependency vulnerability audit and repository governance all completed successfully.
- Development exact-head push workflows for `d4f7f96da603e183143cf8480f6594070039b4fe`: repository governance and API container image completed successfully; ULMS continuous integration and CodeQL were still in progress. Recheck before declaring the head fully green.

### Canonical programme and acceptance status

- Development canonical catalogue: 91 atomic modules, 91 In progress, 0 Planned, 0 fully accepted and 0 verified complete.
- Original companion catalogue: 91 atomic modules, 75 In progress, 16 Planned, 0 fully accepted and 0 verified complete.
- These are separate dated roadmap classifications, not completion percentages. All 91 live-acceptance states remain unverified; no module is promoted to complete by this checkpoint.
- Cross-cutting frontend acceptance remains open under development issue #641. Its required gates include real authenticated tenant-safe domain workflows, role journeys, MAC/MAD, PWA/device lifecycle, E2E tests and live deployment evidence.
- The development refund hardening draft PR #1029 remains open; its own scope states that persistence, adapter verification, idempotent webhook ingestion, ledger reversal/posting, reconciliation and replica-set HTTP/browser acceptance remain outstanding.

### Reconciliation and safety rules

Keep the two repositories independently governed. Preserve the original MongoDB-native API/security/Gradebook/migration/replica-set evidence and the development repository's broader 91-module frontend/domain work. Reconcile by stable module ID, domain contract and test evidence; do not wholesale-copy files, manifests or toolchains. A green workflow is commit-scoped and does not establish live acceptance or production readiness.


## Correction and execution update — 2026-12-23

### Repository access correction

The earlier 2026-12-19 note describing the original repository as pull-only is superseded. Repository API permission objects were rechecked on 2026-12-23 for the connected GitHub accounts:

- `developulms/ulms`: admin, maintain, push, triage and pull.
- `helloinnovators4/ulms`: admin, maintain, push, triage and pull.

Both default branches are `main`. This confirms write access; it does not imply that the repositories are byte-identical or that every code change has been mirrored.

### Verified synchronization batch

- The global ecosystem standards crosswalk and 22 December research/implementation audit were synchronized into the corresponding existing research paths in both repositories and fetched again; both document pairs were byte-for-byte identical at verification.
- A 23 December audit checkpoint was appended to the existing audit document in both repositories, recording the merged research PR #1031, merged PPL-001 security PR #1030, exact-head CI evidence and remaining acceptance boundaries.
- PPL-001 source-code hardening was merged only to `developulms/ulms`. A matching student-profile source path was not found in the original repository tree, so this slice is explicitly not marked source-code synchronized.

### Current parity rule

Maintain one ULMS product scope but separate repository-specific implementation histories. Reconcile file-by-file and subsystem-by-subsystem, preserve unique original security/API/test evidence, and verify each mirror by fetching both paths. Do not infer parity from matching research documents, branch names, repository permissions or module counts.


## Execution checkpoint — 2026-12-23 (latest verified increments)

- Primary `developulms/ulms`: PR #1029 merged at `e517dc82751bf962efc87667e3e4cc912fa71166` after exact-head CodeQL, API image, governance, dependency review, workspace install/typecheck/build and TypeScript/JavaScript analysis all passed. It adds strict chronology checks to the refund policy and regression tests. It is a policy-hardening slice only; refund persistence/reservation, provider adapter and webhook verification, ledger posting/reversal, reconciliation and replica-set HTTP/browser acceptance remain open.
- Primary PPL-001 backend email validation PR #1030 merged at `ef9b3cff4e31828ef7237b9249c47e904099805f`; all five exact-head checks passed. This closes the identified backend regex weakness, not the PPL-001 module.
- Primary research refresh PR #1031 merged at `8dccd9a7da28c8e72993420e84d3a050658276a2`. The global standards crosswalk and implementation audit were copied into corresponding companion paths and verified byte-for-byte identical.
- Primary frontend student-profile contract follow-up PR #1032 is open draft at head `b1a3aa698c3381daeed41dc6bafce412569f0fd2`; its four current checks are still running. It replaces the same unbounded email pattern in frontend command/response validation with a bounded deterministic parser. It is primary-only because no matching frontend contract/workspace exists in the companion tree.
- Canonical primary catalogue remains 91 In progress / 0 Planned / 0 fully accepted / 0 verified complete. These labels represent partial/active work, not complete modules. The companion retains its independently governed 75 In progress / 16 Planned catalogue; do not copy primary roadmap labels into it without a stable-ID reconciliation.
- No production deployment, full live authenticated acceptance or whole-module completion is claimed.


### PR #1032 frontend contract validation update — 2026-12-23

- The PPL-001 frontend contract branch advanced to exact head `344968ba63d4df0f2a23b26b252b971841f57df9`. In addition to bounded deterministic email validation, response validation now rejects unsupported phone values; command and response contracts are aligned with the API's phone rules.
- The updated exact-head CI checks had not yet appeared at the latest verification. PR #1032 remains draft and unmerged. The original repository still has no equivalent frontend contract/workspace path, so no source mirror is applicable.


## Superseding verification checkpoint — 2026-12-23 08:10 +03:00

- PPL-001 frontend contract PR #1032 merged to `developulms/ulms` main at `d6df51dd67db22081121cf970ae317c0daa85e14`. Its exact-head CodeQL, ULMS CI, dependency review and repository governance checks passed. It aligns command/response email validation with the bounded API parser, adds response-side phone validation and regression coverage.
- PPL-001 API local-part parity PR #1033 merged at `d86ef95435d7377e86c496e0695a271121db8fcc`. Exact-head CodeQL, API image, ULMS CI, dependency review and repository governance checks passed. Frontend and API now reject malformed dot-atom local parts consistently. Quoted local parts and internationalized domains remain unsupported by explicit validator scope.
- The #1032 and #1033 changes are PPL-001 security/contract increments only. They do not complete identity provisioning, permissions/grants, privacy/consent, student lifecycle, full browser acceptance or production operations.
- The new regional privacy/records/AI governance crosswalk at `docs/research/ULMS-regional-privacy-records-and-AI-governance-crosswalk-2026-12-23.md` is present in both repositories and has matching content. It covers Quebec Law 25, applicable Canadian PIPEDA obligations, U.S. FERPA, EU GDPR/AI Act and WCAG 2.2. This is engineering research, not a legal applicability decision or compliance certification.
- Current primary catalogue remains 91 In progress / 0 Planned / 0 fully verified / 0 production-accepted. The original repository's catalogue remains independently governed; do not infer source or roadmap parity from the matching research document.
- Current open PR inventory observed after these merges: 51 open, all 51 drafts, 0 ready-for-review. This is a timestamped snapshot; each draft still requires independent diff, dependency, exact-head CI and acceptance review.
- No whole module, whole frontend, production deployment or ecosystem-wide authenticated acceptance is claimed by these merges.


## Repository permission and roadmap correction — 2026-12-23

This dated correction supersedes the contradictory historical access statements in earlier sections; those statements are retained as history only.

- The connected GitHub integration can read and write both `developulms/ulms` and `helloinnovators4/ulms`. The earlier note stating that the original repository is pull-only is stale and must not be used for current planning.
- The primary `developulms/ulms` catalogue is independently governed at 91 modules / 16 workstreams. The companion `helloinnovators4/ulms` catalogue remains independently governed at 75 In progress / 16 Planned in the last recorded snapshot. A matching document does not imply matching source, tests, workflows or module status.
- Global research documents and the regional privacy/records/AI crosswalk have been mirrored and fetched from both repositories for content comparison. This is documentation parity only.
- Primary PPL-001 increments #1030, #1032 and #1033 are merged. PR #1035 addresses a further frontend response-phone validation defect; it is open draft pending exact-head checks. No source-code mirror is applicable unless the companion repository gains the matching student-profile frontend contract.
- Preserve historical repository observations, but use this correction and fresh GitHub permission/API evidence for current access and status decisions.


## Acceptance checkpoint — 2026-12-23 08:20 +03:00

- PPL-001 response-phone validation PR #1035 merged at `3ccc1ab121a6763f905843322e259d069f41c5d5`. Exact-head ULMS CI, CodeQL, dependency review and repository governance checks passed. The frontend response validator now correctly accepts supported whitespace in international phone formats and rejects unsupported characters.
- Regional privacy and repository-parity documentation PR #1036 merged at `e890307e79524b75550c007cc9b3c76a6bb091e6`. Exact-head ULMS CI, CodeQL, dependency review and repository governance checks passed.
- PR #1037 adds the Staff & Faculty Profiles destination to the faculty workspace, with capability status explicitly marked as API-pending. It is an interface discovery improvement only, not implementation of PPL-002–PPL-005. Exact-head checks are still running.
- Current open PR inventory: 53 open, 53 drafts, 0 ready-for-review at this checkpoint. This count is time-bound and must be refreshed before any later decision.
- Mainline primary catalogue remains 91 In progress / 0 Planned / 0 verified-complete / 0 production-accepted. Frontend matrix remains 91 route mappings / 0 verified acceptance / 91 not verified.
- Do not retain the older statement that PR #1035 is open, nor the older 51-PR inventory, as current status. Those entries are superseded by this checkpoint.
- No whole module, whole frontend, production deployment or ecosystem-wide authenticated acceptance is claimed.

## Execution update — 2026-12-24 (current)

### Current repository and programme baseline

- Both repositories are reachable and have admin/maintain/push access through their respective connected GitHub accounts.
- Repository API sizes observed 2026-12-24: `helloinnovators4/ulms` 5,864 KB; `developulms/ulms` 15,496 KB. Size is not a parity measure.
- Both canonical catalogue mirrors and both frontend module-catalogue datasets contain the same 91 unique module IDs, all labelled In progress; 0 Planned and 0 whole modules verified. The companion 91-module live-acceptance register records 0 verified. These labels track the programme; source-code implementation and acceptance remain repository-specific.
- Both repositories now contain whole-ecosystem global research and implementation audit documentation, including the 16 workstreams and ULMS-owned technology decision.

### COM-005 recipient preference capability now merged in both repositories

- Primary `developulms/ulms`: PR #1088 merged as `93ffe39f19ace03fb1ed9950222e28122d544a5a` after exact-head CI, CodeQL, dependency review, API-container and repository-governance checks passed.
- Companion `helloinnovators4/ulms`: PR #362 merged as `a0675e80893942a0b86c1666d8afad03b0b8c5e1` after exact-head ULMS CI (including browser/unit tests and three-member MongoDB replica-set transactional rollback), CodeQL, dependency audit and governance passed.
- Both implementations provide tenant-scoped recipient preferences, mandatory system notices, optimistic concurrency, audit/outbox and suppression of opted-out optional in-app notifications. They are separate code implementations in separate application architectures; this is capability parity for the current slice, not identical code.
- Still outstanding in both: consent/version history, email/push/SMS delivery adapters, provider privacy controls, delivery receipts/retries/dead-letter handling, full browser/replica-set acceptance and production acceptance.

### Additional primary-only partial increments

- Primary PR #1085 merged as `aabf1aae2b999483930ac8c66e2696a65b65a719`: HTTP tenant-membership claim hardening for PLT-001. It is not complete tenant lifecycle or full cross-layer isolation.
- Primary PR #1090 merged as `45913fa5b4bcaa2fec864e68610b744702d2fbc0`: ANA-002 metric input and sensitive-field hardening. It is not complete analytics execution or reporting.

### Remaining reconciliation backlog

The primary repository still has 64 open draft PRs and the companion repository 7 open draft PRs at this checkpoint. The latest primary sequence includes the MAC privileged queue/lease, credential-broker, worker-identity/audit and recovery-policy chain (#1075–#1084). The companion still has separate regional-settings, catalogue/reconciliation and broader workstream branches. Each branch must be reviewed for base drift, dependencies, exact-head CI and acceptance before merge. Do not bulk-merge drafts or treat the open count as completed work.


## Execution checkpoint — 2026-12-24 (FIN-006 parallel hardening)

- Primary `developulms/ulms`: draft PR #1091 adds strict FIN-006 refund input snapshot validation and regression tests for non-enumerable fields and hostile proxy reflection traps. It is primary-only pending architecture mapping; the companion repository's corresponding `services/api/src/finance/refund-policy.ts` path was not found. Do not claim code parity or copy into an unverified path. Exact-head CI had not yet reported a run/status at the initial checkpoint; no green result is claimed.
- Both repositories' FIN-006 module-catalogue data now disclose the primary-only PR and the missing companion code mapping. The canonical 91-module catalogue was synchronized from primary to companion and fetched back with identical blob SHA `ca05b222712d031bc5bb7a125b5efb5185316c4f`.
- Both 2026-12-24 global ecosystem research audits now include an expanded research crosswalk covering whole-university capability modelling, 1EdTech standards as optional compatibility references, W3C verifiable credentials, NIST zero trust, OWASP tenant isolation, WCAG 2.2, OpenTelemetry and MongoDB transaction/change-stream semantics.
- The 91-module programme remains 91 In progress / 0 Planned / 0 verified complete / 0 production accepted. PR #1091 is a partial policy increment only. Durable refund reservations, transactional ledger/audit/outbox, provider refund adapters, APIs, workspaces, replica-set and browser acceptance remain outstanding.


## Repository parity checkpoint — 24 December 2026 (parallel FIN/LIB work)

- Primary PR #1091 (FIN-006) all five exact-head workflows passed; remains draft/unmerged. It hardens the refund policy's strict input snapshots and rejects non-enumerable fields and hostile proxy reflection.
- Primary PR #1092 (LIB-003) is a separate draft branch for the same strict input snapshot protection in circulation policy. At last check, governance and dependency review passed; ULMS CI, CodeQL and API container remained in progress.
- Companion code search did not find the matching primary paths `services/api/src/finance/refund-policy.ts` or `services/api/src/library/circulation-policy.ts`. Do not claim code parity or create guessed file paths. The current capability descriptions in both catalogue datasets explicitly identify these primary-only slices.
- Primary and companion canonical module catalogue files were synchronized and fetched back with identical content SHA after the FIN-006/LIB-003 acceptance notes were updated. This verifies catalogue parity, not implementation/source-tree parity.
- Both 2026-12-24 research audits include the same global research crosswalk and the exact-head validation checkpoint. Keep the 91 modules In progress; neither PR completes a module.


### Exact-head workflow update — 24 December 2026

- FIN-006 PR #1091: all five exact-head workflows passed; remains draft and unmerged.
- LIB-003 PR #1092: API container, dependency review and governance passed; ULMS CI and CodeQL remain in progress. Remains draft.
- Both module catalogue mirrors and both frontend module data registers now carry the current PR/check status. Catalogue file parity must be rechecked after the latest synchronization; do not infer source-code parity from documentation parity.


### Final observed validation — 24 December 2026

- FIN-006 PR #1091: all five exact-head workflows passed; remains draft and unmerged.
- LIB-003 PR #1092: all five exact-head workflows passed; remains draft and unmerged.
- MAC PR #1084: all five exact-head workflows passed; remains draft and unmerged in its dependency stack.
- These are partial code/test increments, not whole-module completion or production acceptance. The primary repository has 66 open PRs, all drafts; the companion has 7 open PRs, all drafts, at the latest search checkpoint. Do not bulk-merge or promote draft stacks without dependency and acceptance review.


### Superseding workflow result — 24 December 2026

The earlier note that LIB-003 PR #1092 still had CI/CodeQL running is superseded. All five exact-head workflows have now passed for `713821b6e5454682095369e03496cb587f0b1efb`. PR #1092 remains draft and unmerged; LIB-003 remains In progress.


### COM-001 primary-only implementation note — 24 December 2026

Primary PR #1093 adds strict announcement lifecycle record snapshots and adversarial tests for hidden/accessor/inherited/proxy-backed inputs. It is draft/unmerged; dependency review and governance passed, while ULMS CI, CodeQL and API container workflows were in progress at the last exact-head check. The companion API source directory currently contains no mapped communications policy implementation; do not fabricate one. The primary canonical catalogue was mirrored to the companion catalogue, restoring catalogue-file parity only. Module COM-001 remains In progress.


### COM-001 latest workflow observation and queue snapshot — 24 December 2026

- Primary PR #1093 remains draft/unmerged. At the latest exact-head observation, API container, dependency review and repository governance completed successfully; ULMS CI and CodeQL were still in progress. Do not describe the PR as fully green until those exact-head checks complete.
- The current open PR queue is 67/67 drafts in `developulms/ulms` and 7/7 drafts in `helloinnovators4/ulms`. No open PR is currently non-draft, so there is no eligible ready-for-review merge queue. Do not bulk-merge draft stacks.
- Primary and companion canonical module catalogue files were synchronized again after the COM-001 status update. The latest mirror operation completed; verify the blob SHA before asserting parity in a later checkpoint. The companion API source directory has no mapped communications policy path, and the companion module-data file does not currently contain a COM-001 entry; these are documented mapping gaps, not proof of implementation parity.


### COM-001 final exact-head workflow result — 24 December 2026

The prior note that ULMS CI and CodeQL were still running is superseded. The latest exact-head run for primary PR #1093 completed all five workflows successfully: ULMS CI, CodeQL, API container, dependency review and repository governance. PR #1093 remains draft and unmerged. COM-001 remains In progress; passing PR workflows do not establish module completion or production acceptance.


### 91-module frontend data parity reconciliation — 24 December 2026

A row-by-row comparison found eight stale/different module entries between the two `apps/web/src/module-catalog-data.ts` files: PPL-001 through PPL-005, FIN-003, COM-001 and COM-005. The primary dataset was used as the canonical module-status source; COM-005 was corrected to record both merged increments (primary PR #1088 and companion PR #362), and stale PPL-005 wording about pending checks was removed. The complete canonical 91-row frontend module dataset was then mirrored to the companion repository and fetched back. Both files now have identical blob SHA `c76fd07c42d5d187fb8ec2b669820035dad68980`. This verifies 91-module frontend catalogue-data parity only; it does not prove source-code, API, runtime, configuration or deployment parity.


### PPL-002 source mapping — 24 December 2026

Primary PR #1094 hardens `services/api/src/people/staff-profile-record-policy.ts` with descriptor-based immutable snapshots and hostile-proxy regression tests. API container, dependency review and repository governance passed; CodeQL and ULMS CI were in progress at last exact-head check. PR remains draft/unmerged. PR #1050 and PR #1061 are merged; PR #1055 was superseded/closed. The companion API source directory currently contains only `analytics`, with no verified `people` implementation path. Catalogue and frontend module-data records are mirrored, but source/runtime parity is not established. PPL-002 remains In Progress.


### PPL-001 / PPL-002 source mapping — 24 December 2026

Primary PR #1095 modifies `services/api/src/people/student-profile.service.ts`, `student-profile.controller.ts` and the service test, with strict descriptor snapshots and trusted student-ID binding. Its API-container, dependency-review and governance checks passed; CodeQL and ULMS CI were still running at last check. PR #1094 for PPL-002 has all five exact-head workflows passed but remains draft. PR #1091 FIN-006, #1092 LIB-003 and #1093 COM-001 also have all five workflows passed and remain drafts. Companion `services/api/src` currently lists only `analytics`; no equivalent people/finance/library/communications source mapping was verified. The module catalog and frontend module-data mirrors are synchronized, but no claim of complete source/runtime parity is made.


### PPL-001 PR #1095 validation update — 24 December 2026

All five exact-head workflows for PR #1095 passed (ULMS CI, CodeQL, API container, dependency review, repository governance). The PR remains draft/unmerged; PPL-001 remains In progress. No full module or production acceptance is inferred.


### Corrected full-tree inventory — 24 December 2026

Recursive `main` tree audit: primary has 1,196 tracked files (759 TS/JS source/config code files by extension), including 533 under `services/api`; companion has 517 tracked files (259 TS/JS source/config code files), including 176 under `apps/api` (172 in `apps/api/src`) and only 2 under `services/api`. The companion backend is principally `apps/api/src`; its domains include academic, admissions, communications, database, security and testing. It includes notification/preferences services, but no announcement-publication policy equivalent was found. No `people`, `finance` or `library` source directories were found in that backend tree. Therefore earlier wording that inspected only `services/api/src` was incomplete; the current full-tree inventory is authoritative. The two module catalogues and frontend module-data files have matching blob SHAs, but source/runtime parity is not established.


### Companion COM-003 notification source mapping — 24 December 2026

Companion PR #363 changes `apps/api/src/communications/notifications.service.ts` and its Jest spec to validate create commands as strict descriptor snapshots and reject hostile object shapes. This is the mapped companion notification/in-app inbox path (COM-003), not an announcement publishing equivalent (COM-001). Exact-head workflows were not yet reported at first check; PR is draft/unmerged. The companion backend remains under `apps/api/src`, while primary is under `services/api/src`; keep the mapping explicit.


### FIN-002 source mapping — 24 December 2026

Primary PR #1096 hardens `services/api/src/finance/student-account-ledger-policy.ts` with descriptor-based immutable snapshots and hostile-object regression tests. All five exact-head workflows (ULMS CI, CodeQL, API container, dependency review and governance) were queued at the latest observation; no pass is claimed yet. PR remains draft/unmerged. Existing append-only ledger and balanced journal policies are foundations, not a production ledger service. Companion API source currently exposes only the `analytics` directory at its root, with no mapped finance implementation path. The companion module catalogue and frontend module-data record are mirrored, but source/runtime parity is not established. FIN-002 remains In Progress.


### FIN-002 ledger boundary hardening — 24 December 2026

Primary PR #1096: https://github.com/developulms/ulms/pull/1096. It changes `services/api/src/finance/student-account-ledger-policy.ts` to validate own enumerable data descriptors and copy them into a null-prototype snapshot. It rejects inherited, symbol, accessor-backed and non-enumerable fields, never invokes getters, and converts hostile proxy reflection errors to a fail-closed validation error. Regression tests were added. Exact PR head `3a2f299aecc8fbd49f98a7e1197ab16c50eaa28a`: API container, dependency review and repository governance passed; CodeQL and ULMS CI were still in progress at last check. PR remains draft/unmerged. The first branch iteration accidentally put tests in production source; this was corrected before the current head. FIN-002 remains In Progress. Companion finance source parity has not been established; only the module catalogue/frontend status records are mirrored.


### FIN-002 exact-head check completion — 24 December 2026

PR #1096 head `3a2f299aecc8fbd49f98a7e1197ab16c50eaa28a` now has all five required workflows completed successfully (ULMS CI, CodeQL, API container, dependency review and repository governance). The PR remains draft/unmerged. The companion module catalogue and frontend module-data row record the same result; the companion finance API implementation is not present at the mapped source path, so source parity remains unverified.


## Execution update — 2026-12-25 (live access and offline conflict parity)

- Live connected GitHub repository permission checks confirm admin/maintain/push access to both `developulms/ulms` and `helloinnovators4/ulms`. Earlier pull-only statements for the companion repository are superseded. Write access does not imply source-tree parity.
- The primary repository has a new OFF-004 stacked implementation PR: [#1143](https://github.com/developulms/ulms/pull/1143). It validates server conflict snapshots, connects course-progress conflict decisions to the OFF-003 durable queue, persists tenant-and-subject-scoped manual-review items, requires explicit resolution and uses a fresh idempotency key for monotonic retries. It remains a draft and exact-head CI is pending; it is not merged or accepted.
- The companion repository currently contains offline/device security contracts and a DeviceWorkspace shell, but its mainline tree does not contain the primary repository's `offline-sync.mjs`, `offline-conflict-resolution.mjs` or their queue integration. This is a known parity gap, not an equivalent implementation. Do not copy the primary branch blindly; port only after adapting to the companion's architecture and tests.
- Research audit PRs: primary [#1142](https://github.com/developulms/ulms/pull/1142), companion [#381](https://github.com/helloinnovators4/ulms/pull/381). Their exact-head CI, CodeQL, dependency review/audit and governance checks were observed successful on the commits inspected on 2026-12-25. They remain open pending merge policy.
## Execution correction — 2026-12-25 (post-merge)

- Research audit PR #1142 is merged into primary main at `45c0e6dc028c972970a7047692bc11821cb4383`; companion PR #381 is merged at `39bdcf6794310222c044be5523da5dad14aac40b`. Earlier text stating that these PRs remain open is superseded.
- Primary PPL-005: draft PR #1147 adds descriptor-based null-prototype snapshots to the person-document metadata policy, including create/release/revoke/persisted-record boundaries and hostile Proxy regression tests. Latest documented head after the module-doc update: `9d50f29825d948ab1b57e988d300f2e939a4c479`; CI, dependency review, CodeQL/governance checks were queued at the last observation. Do not claim passing checks or merge.
- Companion PPL-005 parity: a recursive main-branch tree search found no matching person-document policy path. This is a confirmed mapping gap, not evidence that the whole PPL-005 capability is absent; the companion may have distinct documents or credential workflows elsewhere. A targeted architecture review is required before porting.
- Primary ANA-003 PR #1146 head `83261b42121f780e123fb2466d3ab7f09373a3e0`: all inspected exact-head checks (CI/typecheck/build, CodeQL, dependency review, API container and governance) passed. It remains draft/unmerged.
- Primary ACA-006 PR #1145 and LIB-004 PR #1144: all inspected exact-head checks passed; both remain draft/unmerged.
- OFF-004 PR #1143: checks on the recorded head passed, but it remains a stacked draft dependent on the offline chain; server contract, audit and user-facing review acceptance remain open.
- No blanket repository synchronization is claimed. Preserve distinct source trees, toolchains and case-sensitive documentation paths; reconcile by subsystem and verified architecture mapping.
## Latest continuation — PPL-005 test correction and standards refresh — 2026-12-25

- PPL-005 PR #1147 initially exposed one failing regression assertion. The failing assertion expected a proxy whose getter reported a false tenant/state to be rejected; the implementation intentionally snapshots own property descriptors and ignores that getter. The test was corrected to assert that release uses the captured original tenant and quarantined state, rather than expecting rejection. This corrects the test expectation; the new exact-head CI must still pass before merge.
- Latest PPL-005 PR head: `30693564e12500f28b5b926f0162d9a38ced3c28`. On the latest poll, governance, CI, API image and code analysis were in progress; dependency review was queued. No passing CI claim or merge is made.
- Global research audit on both repositories has been refreshed with the official Edu-API v1.0 asynchronous-binding limitation, ASVS 5.0.0 stable-vs-bleeding-edge distinction, EN 301 549 v4.1.1 legal-reference caveat, current AI Act transition milestones, and MongoDB retryable-write/transaction semantics.
- PPL-005 remains a primary-only implementation increment. The companion mainline did not expose a matching person-document policy path in the tree search; no blind code copy or parity claim is made.


## Execution update — 2026-12-25 (post-merge exact-head checkpoint)

The primary development repository merged five independent policy-hardening increments after every required exact-head PR check completed successfully and each PR was made ready for review:

| PR | Domain | Merge commit | Scope |
|---|---|---|---|
| #1162 | COM-004 communication template rendering | dc2b4e15f5ce443ee490a6dbd28e400870226eb3 | Rejects hostile/proxy/accessor/symbol/hidden template inputs and renders from immutable snapshots. |
| #1145 | ACA-006 admissions validation | 37f2b00816725fd6d8e18a22dade347a53e0b7b5 | Strict admissions request snapshots and dense bounded qualification-code arrays. |
| #1144 | LIB-004 library reservation holds | d80d2264cfaf45c63b2a4ffc52be87c1cc176136 | Strict tenant-scoped queue-entry snapshots and fail-closed reflection handling. |
| #1146 | ANA-003 secure analytics export | eb56966fc4b4e900f71e5d3bf72cf79ad5e855f8 | Immutable report/export policy snapshots and proxy/reflection rejection. |
| #1147 | PPL-005 people documents | eceea522167a251cb5b26c2267881a32a6b75eec | Immutable metadata snapshots for document lifecycle policy. |

All five increments remain **partial module work**, not module completion. The primary canonical catalogue still records 91 unique modules, all In Progress, none fully verified. Post-merge mainline workflows were still queued/in progress or had been cancelled by superseding runs at the time of this checkpoint; re-poll the latest mainline head before claiming post-merge CI acceptance.

**Cross-repository parity:** these five policy hardening increments are confirmed on developulms/ulms only at this checkpoint. Their equivalent source/test changes have not been verified in helloinnovators4/ulms; do not claim source-code parity from mirrored documentation. Port each increment only after mapping the companion repository's corresponding module contracts, file layout, tests and toolchain.

The 25 December global research checkpoint is merged in both repositories (primary PR #1160; companion PR #391). Research/documentation parity is not runtime or source parity.


## Parallel implementation parity checkpoint — 2026-12-27

The development repository has merged twelve additional bounded implementation increments on its mainline: #1166 (University Gateway OIDC/self-service foundation), #1175 (ANA-004 search input security), #1176 (MAD-001 health snapshot security), #1177 (DEV-002 credential input security), #1178 (LIB-005 charge evidence validation), #1179 (ANA-003 export metadata policy), #1180 (OFF-003/OFF-004 sync/conflict input security), #1182 (MAC deployment operation lifecycle foundation), #1183 (LRN attendance input security), #1184 (PPL-004 staff assignment input security), #1185 (PPL-003 responsibility assignment input security), and #1186 (LRN-001 content policy input security).

These changes are recorded in the synchronized 91-module catalogue, but they are **not source-code parity**. The companion repository has a distinct NestJS application layout under `apps/api`; the development repository's corresponding API paths are under `services/api`. Do not copy source files across repositories without adapting module wiring, persistence contracts, migrations, tests and the CI toolchain.

### Companion architecture-aware port opened

- Companion PR #398 — [LRN-001 learning activity proxy-input hardening](https://github.com/helloinnovators4/ulms/pull/398).
- Ported the same trust-boundary security concern into the companion's `apps/api/src/learning/learning-activity-policy.ts`, using its own `node:util`/TypeScript/Jest conventions.
- Added tests asserting Proxy reflection traps are rejected before execution for both create and completion commands.
- Exact-head checks were queued at opening; do not merge or claim acceptance until the companion's `verify` and `mongo-replica-set` workflows pass.
- This is a narrow LRN-001 policy increment. It does not complete persistence, authenticated API, tenant isolation, UI or live module acceptance.

### Catalogue synchronization verification

The canonical catalogue source `developulms/ulms/docs/modules/catalog.md` and mirror `helloinnovators4/ulms/DOCS/ULMS-91-Module-Catalog.md` were fetched after the checkpoint update and returned identical blob SHA `d5849a7029b739ee1267eed01ab897ed765a51be`. This verifies catalogue byte parity only; implementation, CI and live-acceptance evidence remain repository-specific.


## ACA-007 progression-policy parity status — 2026-12-27

Development repository PR #1189 merged as `770fb7be0dc6d87e7bc2f45efa0a8103c3b4e99c`, hardening its existing academic progression evaluator against Proxy-backed, accessor, hidden, symbol-bearing and unsupported-prototype inputs. It preserves the canonical policy semantics that pending grades, active appeals and unresolved transfer credits require human review.

This ACA-007 runtime hardening is **development-repository-only** at this checkpoint. The original repository has not yet received an architecture-aware port of the corresponding evaluator. Do not infer source parity from the synchronized catalogue or documentation. Map the original academic-record and progression-policy structures before porting; preserve the review blockers and advisory-only/no-automatic-sanctions rule.


## Parallel module security and MAC infrastructure checkpoint — 2026-12-27

### Development-repository merges
- **FIN-006:** development PR #1191 merged as `dac3f9fb3c2bd46f6ea1f8b8ca50260cc466c1ba`. Refund policy now rejects Proxy-backed records before reflection and snapshots payment-event/prior-refund arrays as dense own-data arrays. The original repository has no mapped finance refund-policy source path; this increment is not ported.
- **MAC-004:** development PR #1190 merged as `6ee8182daf4235f4c38308923ec30cab5f4780d8`. Adds a privileged provider registry API, MongoDB Native migration 0062, strict provider manifests, secret-reference-only metadata, platform grant/recent-MFA authorization, bounded inventory and integrity-hashed audit. The original repository does not yet have an equivalent source path; this increment is not ported. It does not connect providers or execute deployments.
- **ACA-007:** development PR #1189 merged as `770fb7be0dc6d87e7bc2f45efa0a8103c3b4e99c`; its hardened evaluator is not yet ported to the original repository.
- **LRN-001:** original PR #398 merged as `02915209268734b0733717839d13e7266255abd8`; both repository catalogues now record the companion-side policy hardening, while its broader learning-workspace acceptance remains open.

### PLT-006 localization
The original repository tree already contains browser regional-formatting helpers under `apps/web/src/regional-settings.mjs`, but no matching server-side `apps/api` localization policy path was found in the inspected tree. Development PR #1192 adds the current-main server policy plus browser helper/tests; its CI is pending at this checkpoint. This is not yet a source-parity claim.

The canonical 91-module catalogue has been synchronized from development to original repository with matching blob SHA `dac65b9f013bb845a39fdb02d8216347c69ae265`. This is documentation parity only; the per-repository runtime gaps above remain explicit.


### Original PLT-006 browser helper hardening — 2026-12-27

The original repository's existing `apps/web/src/regional-settings.mjs` already snapshots plain own data properties, rejects accessors/hidden/symbol/inherited fields and catches hostile Proxy reflection failures. Its currency formatter was further hardened so caller formatting options cannot override the tenant-configured currency. Regression coverage was added in `apps/web/src/regional-settings.test.mjs`. The original repository's CI workflows for the latest commit are queued; this is browser-helper parity only, not the missing server-side localization policy, tenant persistence or full PLT-006 acceptance.


## ACA-007 original-repository port opened — 2026-12-27

Original PR #399 — [guarded academic progression policy port](https://github.com/helloinnovators4/ulms/pull/399) — adds the current canonical progression evaluator under the original repository's `apps/api/src/academic` structure with Jest coverage. It preserves the pending-grade, active-appeal and unresolved-transfer-credit human-review blockers, and rejects Proxy/accessor/hidden/symbol-backed inputs before reflection. The PR is open and its original-repository verify, MongoDB replica-set, CodeQL/dependency and register checks are pending. It is not merged or accepted yet.

Development PR #1192 has merged as `32f9168f959f936d08e2e81932e4262d15640eeb`, adding the server-side PLT-006 localization policy and browser regional-formatting foundation. The original repository has its own hardened browser regional helper and the tenant-currency override fix; its server-side localization policy/persistence/API remain outstanding.

The canonical catalogue mirror was refreshed after these changes and currently has matching source/mirror blob SHA `99429a4c0a5c46ff8c7ca9348ad65ff629ca6757`. Documentation parity remains distinct from runtime source parity.


## Original PLT-006 server-policy port opened — 2026-12-27

Original PR #400 — [tenant localization policy port](https://github.com/helloinnovators4/ulms/pull/400) — adds a server-side policy under `apps/api/src/platform`, using the original repository's TypeScript/Jest conventions. It validates BCP 47 locale, IANA time zone, ISO 4217 currency and academic-calendar boundaries, rejects Proxy/accessor/hidden/symbol-backed records before reading untrusted settings, and returns immutable settings. Its CI and MongoDB workflows are pending; it is not merged or accepted yet.

Original PR #399 remains open for the ACA-007 progression policy port. Both ports are separate from complete tenant-scoped persistence, authenticated administration APIs, audit/outbox and live acceptance.


### ACA-007 port lint correction — 2026-12-27

Original PR #399's first exact-head CI run exposed one ESLint `no-control-regex` failure in the policy-version control-character check. The implementation was corrected to use an explicit character-code scan (commit `214d2927dfe6a6737b23b4d3cdb0eabb0867c0bf`); fresh exact-head checks have been queued. The earlier failed run is not treated as passing evidence, and the PR remains unmerged pending the new verify and MongoDB workflows.


### PLT-006 original server policy merge — 2026-12-27

Original PR #400 merged as `61e2fe9139ade43ea3b817e3ccf1398075288640` after exact-head checks passed: CodeQL, canonical-register verification, dependency audit, both verify workflows, and both MongoDB replica-set workflows. The original repository now has the server-side tenant localization policy under `apps/api/src/platform`, in addition to its hardened browser regional helper. Tenant-scoped persistence, versioned administration, audit/outbox, MAC configuration management and cross-domain adoption remain outstanding.

This supersedes the earlier entry that described PR #400 as open/pending.


### ACA-007 original port merged — 2026-12-27

Original PR #399 merged as `b541260dc1d5dc4ac65b552edfd5cf137aaf42fb` after exact-head CodeQL, canonical-register, dependency, both verify and both MongoDB replica-set workflows passed. The original `apps/api/src/academic/academic-progression-policy.ts` now mirrors the canonical progression decision semantics with Proxy/accessor/hidden/symbol input rejection and Jest regression coverage. Tenant-scoped policy persistence/versioning, authenticated integration, registrar review/appeals, audit/outbox, frontend and live acceptance remain outstanding.

This supersedes the earlier entry that described PR #399 as open/pending.


## MAC-004 provider activation safety correction — 2026-12-27

Development PR #1193 is open to close a lifecycle gap in the merged provider registry: MAC-004's policy contract requires independent approval before activation, while the initial registry API accepted active/suspended registration with only one platform grant and MFA. The correction restricts new registrations to draft, expands the strict registry status validator in migration 0063, and keeps the provisioning evaluator closed to non-active providers. Activation/suspension/retirement approval is still not implemented; no provider should be treated as active through this registry until the governed lifecycle workflow exists. PR #1193 CI is pending; no merge/acceptance claim is made.


### MAC-004 draft-only provider registration correction merged — 2026-12-27

Development PR #1193 merged as `cbbab8c8dde1c62a6a8512e70f12784c9eb0faae` after exact-head CodeQL, governance, dependency review, API image, typecheck/build and test workflows passed. Migration 0063 expands the strict registry status validator; the API now permits new registrations only in draft, and the provisioning evaluator rejects every non-active provider. Independent approval and lifecycle activation/suspension/retirement remain unimplemented, so no provider can be activated through the registry. This development-repository runtime increment has not yet been ported to the original repository.


## Mainline CI and parity checkpoint — 2026-12-27

The latest observed push workflows completed successfully on both repositories' recorded mainline commits. Development `main` `a73f74ac1f9baa05349187edaf9f21db905ffc4a` passed repository governance, ULMS continuous integration and CodeQL. Original `main` `f5c43907e2941982ae529a580447d5f98720d8cb` passed repository governance, ULMS CI, dependency vulnerability audit and CodeQL. These results validate those commits' configured workflows only; they do not prove whole-module completion, cross-repository runtime parity, live authenticated acceptance or production readiness.

Recent original-repository ports now merged: PR #399 (ACA-007 progression policy) at `b541260dc1d5dc4ac65b552edfd5cf137aaf42fb`, and PR #400 (PLT-006 tenant localization policy) at `61e2fe9139ade43ea3b817e3ccf1398075288640`. Development PR #1193 (MAC-004 draft-only provider registration safety correction) merged at `cbbab8c8dde1c62a6a8512e70f12784c9eb0faae`; this runtime correction remains development-only and is not source parity. The original repository still lacks mapped FIN-006 refund-policy and MAC-004 provider-registry runtime ports. Both repositories continue to require architecture-aware subsystem reconciliation.


## COM-002 role-based audience foundation — 2026-12-27

Development repository PR #1196 merged at `31c628287f4a0f4f1c3e153f6e44303b02ba20fb`. It recovers the unique COM-002 role-based audience-segment slice from stale development PR #688 and rebuilds it on current main. The development implementation adds tenant-owned named segments, permission-guarded create/list/count-preview APIs, MongoDB Native strict collection migration 0064, tenant-bound active-membership counting, transactional outbox creation and hostile-object input snapshots. Role selection is capped at seven of eight supported roles so the initial slice cannot express the tenant-wide all-role audience; preview returns a count only and does not deliver messages. Exact-head ULMS CI (including three-member replica-set setup), CodeQL, API container, dependency review and governance all passed before merge.

This is **development-repository runtime only**. The original repository has a distinct `apps/api/src/communications` architecture using `MongoDatabaseService`, `TenantScopedCollection`, `TenantRequestContext`, `AuthorizationService`, `AuditEventService` and `NotificationsOutboxWriter`; no equivalent COM-002 runtime port is claimed. Port only after adapting those contracts and adding original-native migration replay, tenant-negative and replica-set HTTP acceptance. COM-002 remains In Progress in both catalogues; user/cohort/programme/section/department/campus/attribute selectors, explicit exclusions, independent tenant-wide approval, COM-001/COM-003 delivery integration, frontend builder and live browser acceptance remain outstanding. Stale development PR #688 was closed as superseded by #1196; no unique implementation scope was discarded.

The original catalogue mirror is synchronized from the canonical development catalogue in this change. This is documentation parity only, not source/runtime parity.


## Parallel delivery checkpoint — 27 December 2026

The current development-repository delivery programme has three concurrent backend/security tracks in addition to the previously recorded WordPress gateway work:

| Track | Development repository evidence | Latest exact-head status at checkpoint | Acceptance boundary |
|---|---|---|---|
| LIB-002 digital library | [PR #1249](https://github.com/developulms/ulms/pull/1249), head `145fd29080b4d48398e57481f7d55844b8f80528` | Governance and dependency review passed; API image, CodeQL and full CI running. An earlier full API run exposed three lifecycle-test failures from a malformed timestamp regex; fixed in `0b218c42`, with documentation follow-up at the recorded PR head. | Partial lifecycle implementation only; provider adapters, frontend lifecycle controls, real entitlements, replica-set cross-tenant/concurrency tests and browser acceptance remain open. |
| COM-002 audience targeting | [PR #1169](https://github.com/developulms/ulms/pull/1169), head `991b318814ecc88c751f7d4df3b7c56418dbf8c8` | Governance passed; API image, CodeQL and full CI running; dependency review pending. | Persisted selectors are now strictly validated before membership queries. Cohort resolution remains fail-closed pending authoritative tenant-scoped enrolment integration. |
| MAC-002 platform configuration | [PR #743](https://github.com/developulms/ulms/pull/743), head `cc40e8a677723f86dcfc7387b6eb924817068543` | Workspace test/build running; governance and TypeScript/JavaScript analysis queued at checkpoint. | Policy-contract hardening only. PR is stacked on the older execution branch and GitHub reports dirty/non-mergeable ancestry; no merge until safely reconciled and exact-head CI passes. |
| WordPress gateway | [PR #1167](https://github.com/developulms/ulms/pull/1167), head `95888dc1f3ae0df191b5a052f84179b4deb1efeb` | Exact-head PHP 8.0/8.2/8.4 smoke, WordPress runtime, Plugin Check, API validation and packaging passed. | Draft remains open; external IdP, WordPress.org/release, production and wider integration acceptance remain outstanding. |

**Repository parity boundary:** the original repository's current tree uses the legacy `DOCS/` layout and does not contain the corresponding development-repository paths `services/api/src/library/library-digital.service.ts`, `services/api/src/notifications/notice-audience-recipient-resolver.ts` or `services/api/src/platform/platform-config-policy.ts`. Therefore the source-code increments above are currently committed only to `developulms/ulms`; this checkpoint mirrors their evidence and acceptance status, not executable source parity. Do not copy these files into the original repository without reconciling its distinct package layout, API architecture, toolchain, tests and tenant foundation.

The 91-module catalogue remains 91 In Progress / 0 Planned / 0 fully verified at the current recorded checkpoint. In Progress includes partial foundations. No module completion, production deployment, or live replica-set/provider acceptance is inferred from these PRs. No draft PR was merged in this checkpoint.


### Exact-head verification follow-up — 27 December 2026

- **COM-002 / PR #1169:** exact-head workflows passed on `991b318814ecc88c751f7d4df3b7c56418dbf8c8`: CodeQL, production API container, repository governance, TypeScript/JavaScript analysis, and workspace install/typecheck/build. The draft remains on its prerequisite branch; no merge or cohort-enrolment acceptance is claimed.
- **MAC-002 / PR #743:** exact-head CodeQL, governance, TypeScript/JavaScript analysis, and workspace install/test/typecheck/build passed on `cc40e8a677723f86dcfc7387b6eb924817068543`. PR remains dirty/non-mergeable because it targets the older execution branch. This is a branch ancestry blocker; no merge or live MAC control-plane acceptance is claimed.
- **LIB-002 / PR #1249:** exact-head `d402852fb571a792e7cf1720ad64235714f69383` has API image, dependency review and governance passed; TypeScript/JavaScript analysis and workspace install/typecheck/build are still running. PR is mergeable but remains draft; no module acceptance is claimed.
- **WordPress / PR #1167:** exact-head checks remain green as previously recorded; PR remains draft.

These verification results update the earlier same-day checkpoint; historical snapshots above remain unchanged. The source-code parity boundary between the repositories is unchanged: implementation changes above are in the development repository, while this companion register records their evidence and outstanding acceptance scope.


## Follow-up verification and branch isolation — 27 December 2026

- **COM-002:** exact-head checks all passed on draft PR #1169, head `991b318814ecc88c751f7d4df3b7c56418dbf8c8` (CodeQL, API image, governance, TypeScript/JavaScript analysis, workspace install/typecheck/build). This verifies only the bounded audience-selector validation increment; cohort membership resolution and live acceptance remain open.
- **LIB-002:** the subsequent exact-head run caught one test-double defect, not a production service defect. The mock had mutated the same object returned by `findOne`, unlike MongoDB's detached read snapshot. The test mock now replaces the stored document. Latest PR #1249 head `7162d63586cce76587c88ace26749a0a008e4331`; governance and dependency checks passed, API image/type analysis/workspace test checks were still running at this checkpoint.
- **MAC-002:** old PR #743 compares as 302 commits ahead and 591 behind current main and contains extensive unrelated historical changes. It was not force-rebased. A clean branch was created from current main and only the MAC-002 policy implementation, focused tests and module documentation were carried forward into draft PR #1251: https://github.com/developulms/ulms/pull/1251, head `35f01a5ff3226e9eb3bdf260cd82fd8a6bfd09b6`. Exact-head CI is running. PR #743 remains open pending replacement verification.
- **WordPress event validation:** PR #1172's historical pull-request run has a source/log discrepancy. Its branch source at head `eaacfc0cf0bd3d15483c15e0f246decccc088ecc` does not contain the invalid notification-preferences regex reported by the PR merge-run log; the current #1167 source has since replaced the regex assertion with a string-inclusion assertion and its own exact-head CI is green. The PR merge-run log also reports the older unsanitized preferences warning. Do not mark #1172 fixed or green until its merge ref is refreshed and exact-head pull-request CI passes.

All of these remain partial increments; the 91-module register is not a live acceptance certificate. No draft PR was merged and no deployment/live provider acceptance is claimed. Source-code parity with the legacy `helloinnovators4/ulms` repository remains separate; this entry records evidence and known layout divergence, not blind source copying.


## Additional parallel module increments — 27 December 2026

Four isolated current-main work branches now run independently of the older execution branch:

| Module | Draft PR | Scope | Verification at this checkpoint |
|---|---|---|---|
| LIB-002 | [#1249](https://github.com/developulms/ulms/pull/1249) | Digital resource lifecycle, transactional outbox, licence/parent reactivation gates, status-filtered management reads and permission separation | All six exact-head checks passed; GitHub reports mergeable/clean. Partial module only. |
| MAC-002 | [#1251](https://github.com/developulms/ulms/pull/1251) | Isolated platform configuration policy hardening on current main | All six exact-head checks passed; GitHub reports mergeable/clean. Policy foundation only. |
| FIN-003 | [#1252](https://github.com/developulms/ulms/pull/1252) | Provider-neutral payment intent validation and normalized outcome transition policy | Governance/dependency checks passed; API image, code analysis and workspace CI still running at checkpoint. |
| LIB-005 | [#1253](https://github.com/developulms/ulms/pull/1253) | Deterministic library fine assessment policy with UTC, grace-period, minor-unit and cap validation | Governance/dependency checks passed; API image, code analysis and workspace CI still running at checkpoint. |

These are policy/lifecycle increments, not full module deliveries. FIN-003 still needs durable idempotency, provider authentication/adapters, callbacks, atomic FIN-002 ledger posting and replica-set acceptance. LIB-005 still needs authoritative loan/policy integration, waiver/dispute workflow, FIN-002 ledger posting, persistence and replica-set acceptance. MAC-002 still needs privileged operator authentication/MFA/dual approval, secret resolution, persisted config and Vercel synchronization. LIB-002 still needs provider adapters/allowlists, frontend controls, entitlement integration, real provider tests and replica-set cross-tenant acceptance.

The original stacked MAC PR #743 was not force-rebased; it contains substantial unrelated history and remains open while isolated replacement #1251 is verified. Source code is not blindly copied into the legacy repository; both repositories receive this parity evidence, while their distinct source layouts remain separately reconciled. All four PRs are drafts; none were merged. The 91-module register remains In Progress and live acceptance remains unverified for these increments.


## FIN-006 isolated current-main increment — 27 December 2026

- Draft PR [#1254](https://github.com/developulms/ulms/pull/1254) isolates the refund-request policy, focused tests and module acceptance notes onto current `main` (branch `feature/fin-006-refund-policy-mainline-20261227`, head `188a182ca53bbe5fb11d6e1afbf3ac4475347282`).
- Implemented immutable draft refund request validation against trusted settled-payment context; positive safe-integer minor-unit amount, currency and remaining-balance checks; controlled reason codes; bounded rationale; UTC instant validation; caller-supplied tenant/payout-field rejection; hostile object rejection; and separate requester/approver evidence.
- Acceptance remains outstanding for tenant-scoped persistence, idempotency reservation, atomic partial-refund concurrency, IAM-004 approval/MFA/SoD, audit/outbox, FIN-002 balanced ledger reversal, FIN-003 provider disbursement/reconciliation, chargebacks/retries, finance/student UI, and cross-tenant/replica-set/HTTP/browser tests.
- PR is draft and unmerged. At this checkpoint no exact-head workflow runs/check results have been confirmed. No refund authorization, fund reservation, ledger reversal, payout, or live acceptance is claimed. FIN-006 remains In Progress.
- As with other work, this is parity evidence, not blind copying of source into the legacy repository; the two code layouts remain separately reconciled.


## Follow-up exact-head verification — 27 December 2026

- **FIN-006 PR #1254** at `188a182ca53bbe5fb11d6e1afbf3ac4475347282`: all six required workflows passed (CodeQL, dependency review, TypeScript/JavaScript analysis, workspace install/typecheck/build, governance and production API image). The PR remains draft and the policy-only scope/acceptance gaps recorded above remain unchanged.
- **OPS-001 PR #1256** at `a26ec1fb3845f4b8b6bfdc65d03849b3b9ed63b3`: current-mainline hardening adds a 100-item per-array limit and 500-node aggregate traversal budget, with regression tests and docs. All five required workflow checks were queued at the last observation; no pass/fail conclusion is claimed yet. The superseded stale-base draft #1255 was closed with its changes preserved on #1256.


## OPS-001 payload-boundary hardening follow-up — 27 December 2026

- Draft PR [#1256](https://github.com/developulms/ulms/pull/1256) was extended on current-mainline branch `feature/ops-001-job-policy-mainline-20261227b` to reject Proxy-backed objects and arrays before reflection, with regression tests asserting no proxy getter/trap invocation. It also caps arrays at 100 items and aggregate payload traversal at 500 nodes, in addition to existing depth/property/serialized-byte bounds.
- Latest head at this parity update: `c5848af91350c99e5fd5ce9d27402fcaaf81ef41`. Five workflows had been queued/pending; exact-head results were not yet available. No pass/fail claim is made.
- OPS-001 remains In Progress. Durable jobs, idempotency, claims/leases/heartbeats, retries/dead-letter lifecycle, authorization, outbox integration and replica-set acceptance remain outstanding.


## LIB-001 catalog input-boundary hardening — 27 December 2026

- Draft PR [#1257](https://github.com/developulms/ulms/pull/1257) isolates a current-mainline improvement to tenant library catalog creation: plain own-data-property snapshots; unknown-field rejection including caller-supplied tenant identity; rejection of accessor- and Proxy-backed records/arrays; dense bounded creator/subject arrays; persistence and transactional outbox use only the validated detached snapshot.
- Exact head: `b73975803d8d7627d3a55489397e0ceb96219f9a`. All five workflows were queued at the last observation; no pass/fail claim yet.
- LIB-001 remains In Progress. Holdings, circulation persistence, catalogue lifecycle management, cross-tenant replica-set acceptance and browser E2E remain open.

## OPS-001 payload hardening — verification update

- Draft PR [#1256](https://github.com/developulms/ulms/pull/1256) exact head `c5848af91350c99e5fd5ce9d27402fcaaf81ef41` now has all five observed workflows completed successfully: CI, CodeQL, API container build, dependency review and repository governance. It remains draft/unmerged; durable worker lifecycle and replica-set acceptance remain outstanding.


### LIB-001 PR head/check refresh

- PR #1257 received a test-only correction to assert the actual safe rejection message for accessor-backed arrays. Current head: `25b3a37b85434cd86fbf430d55450579ef497b59`.
- Four checks were queued at the latest observation; no exact-head pass/fail claim. API image workflow had not yet appeared in the check-run list.



## Verified parallel engineering merge update — 27 December 2026

This entry supersedes the earlier same-day draft/pending statements for the exact pull requests listed below. Merge status and CI status are distinct: all PR-head checks listed here passed before merge, while the latest post-merge mainline workflows are still running where noted.

### Development repository merges

- **CI reliability — PR #1271:** merged to `developulms/ulms` as `03cabb451f3d6c846df23f4ffa33fa2c3c7157cd`. Exact PR-head checks passed: ULMS continuous integration, CodeQL, dependency review, repository governance and API container image. Root recursive workspace tests now run with workspace concurrency 1; individual package test commands and coverage are retained.
- **MAC-002 approval-to-sync binding — PR #1269:** merged as `858de5a62f718f43e40f7687c5355376a3a89536`. Exact PR-head checks passed: CI, CodeQL, dependency review, repository governance and API image. Sync intent is bound to the exact pending change ID/revision/environment and requires distinct requester/approver identities plus ordered authorization/audit evidence. This is a policy boundary, not persisted MAC configuration, secret resolution, privileged MFA/authorization or live Vercel sync acceptance.
- **FIN-003 / LIB-005 currency validation — PR #1270:** merged as `bcc041028cbb2b7fc21efe42c07a865b504b0f33`. Exact PR-head checks passed: CI, CodeQL, dependency review, repository governance and API image. Payment attempts, normalized provider outcomes and library fine assessments now reject currency strings outside the runtime's supported ISO currency values, including `ZZZ`. Durable payment/provider integration, ledger, loan-state and fine lifecycle acceptance remain open.
- **FIN-007 deterministic reconciliation preview — PR #1268:** merged as `d479f4388e5fe08e2b910389cc595fddbaf6cfe8`. Exact PR-head checks passed: CI, CodeQL, dependency review, repository governance and API image. Preview line IDs and currency totals now use locale-independent code-point ordering.
- **COM-002 explicit audience gate — PR #1169:** merged as `1eb7e272298482a6ae1b4c36f7282046d0c16a4f`. Exact PR-head checks passed: CI, CodeQL, dependency review, repository governance and API image. Publishing/scheduling requires a valid explicit tenant-owned audience; recipient resolution is bounded and fails closed for unresolved cohort selectors. Cohort integration, actual dispatch, provider receipts and live acceptance remain open.

### Original repository merges

- **FIN-007 deterministic reconciliation preview — PR #423:** merged as `3263b971a5ef1ab50bd25cb11fd68ff96ffd1ce2`. Exact PR-head checks passed: ULMS CI, CodeQL, dependency vulnerability audit and repository governance.
- **CI reliability — PR #426:** merged as `b480b2331f83ad01d06de005aea79ea3b6bf8fd3`. Exact PR-head checks passed: ULMS CI, CodeQL, dependency vulnerability audit and repository governance. Recursive workspace test execution is serialized with pnpm workspace concurrency 1.

### Latest mainline workflow state at observation

- Development main: `d479f4388e5fe08e2b910389cc595fddbaf6cfe8`. Repository governance and API image completed successfully; ULMS continuous integration and CodeQL were still in progress.
- Original main: `b480b2331f83ad01d06de005aea79ea3b6bf8fd3`. Dependency vulnerability audit completed successfully; ULMS CI, CodeQL and repository governance were still in progress.

### Cross-repository parity and acceptance boundary

The CI scheduling correction and FIN-007 deterministic ordering change have now been applied in both repositories through their native layouts. The MAC-002 approval-to-sync and COM-002 audience-recipient changes, and the FIN-003/LIB-005 currency validation change, were merged only in the development repository in this batch. The original repository does not currently expose matching `payment-attempt-policy` or `library-fine-policy` files in its mainline tree; no source parity is claimed for those policy modules. The original and development repository structures, package toolchains, migration systems and tests remain distinct.

These merges are bounded engineering increments, not module completion. No production deployment, external payment/configuration operation, or live university acceptance was performed. Keep the 91-module register evidence-gated; do not promote partial foundations to complete based on these merges.



### Canonical 91-module register comparison — 27 December 2026

A direct comparison of both default-branch Markdown catalogues confirms:
- Both catalogues contain 91 module rows.
- All 91 module IDs match exactly; neither repository has a missing or extra module ID.
- Both catalogues currently classify all 91 rows as **In progress**, with 0 Planned and 0 Fully implemented/verified.
- The module metadata fields (ID, workstream, module name, dependencies and status) match for all 91 rows.
- Acceptance/evidence descriptions differ for 36 rows. These differences are meaningful evidence drift, not missing module IDs; the richer repository-specific implementation and acceptance history must be reconciled row by row rather than overwriting either catalogue.
- The canonical 16-workstream execution register is also stored at different paths: `docs/roadmap/16-workstream-frontend-execution-register-2026-12-19.md` in the development repository and `DOCS/ULMS-16-Workstream-Frontend-Execution-Register.md` in the original repository.

The 91 In progress labels describe active/partial foundations, not 91 completed modules. Live acceptance remains 0 verified in the canonical register. The next parity task is acceptance-evidence reconciliation across the 36 differing rows and the 16 workstream execution registers.


### Module-catalogue evidence drift inventory — 27 December 2026

A row-by-row comparison of the two current mainline Markdown catalogues confirms 91 rows in each repository, identical module IDs and identical ID/workstream/name/dependency/status metadata. The 36 rows below have non-identical acceptance/evidence text:

ACA-001, ACA-006, ACA-007, ACA-008, ANA-003, COM-001, COM-002, COM-003, COM-005, DEV-002, FIN-002, FIN-003, FIN-006, IAM-004, INT-001, INT-002, LIB-003, LIB-004, LIB-005, LRN-001, LRN-002, LRN-007, MAC-004, OFF-002, OFF-003, OFF-004, OPS-001, OPS-002, PLT-001, PLT-003, PLT-006, PPL-001, PPL-002, PPL-003, PPL-004, PPL-005.

This is a documentation/evidence reconciliation queue, not a finding that either repository's source is complete or that the longer row is automatically more authoritative. In the sampled differences, the original repository often carries additional merged-PR references and historical implementation detail, while the development catalogue often has a shorter current-scope/acceptance summary. Both types of information must be retained where still valid.

Reconciliation protocol for each listed row:
1. Trace every claimed capability to current mainline source paths and merged commits in each repository; exclude stale draft/stacked branch claims.
2. Verify exact-head CI/security results and identify whether tests are unit, HTTP, replica-set, cross-tenant or browser-level; do not treat one category as another.
3. Preserve repository-specific implementation facts and identify true source-parity gaps explicitly.
4. Keep module status In progress until all applicable lifecycle, security, persistence, operations, accessibility and live acceptance gates are evidenced.
5. Update both catalogue rows and both workstream registers from the reconciled evidence, retaining dated history rather than overwriting valid implementation records.

The 36-row queue is now explicit and bounded. No module status was changed by this text audit, and no completion or production acceptance is inferred.


### Cross-repository parity execution update — 27 December 2026

- Original repository PR #430 merged to `main` as `d5d53231e79ac8e44c7df8d35c3852b81487b554` after all four exact-head workflows passed: ULMS CI, CodeQL, dependency vulnerability audit and repository governance. The PR records the 36-row catalogue evidence-drift inventory and the row-by-row reconciliation protocol.
- Development repository PR #1273 remains merged as `83d808aac9d83891df0f2faaa1feab36106bb13f` and records the matching 36-row inventory. The two documentation changes now exist on their respective default branches.
- This closes the documentation-inventory parity task only. It does not reconcile the 36 row descriptions, synchronize source code, complete any module, or establish production acceptance. Continue source-and-test verification row by row; retain repository-specific evidence.


### 16-workstream execution-register parity finding — 27 December 2026

A direct inspection of both current mainline workstream registers found a further documentation-shape divergence beyond the 36 module-row evidence differences:
- Development path: `docs/roadmap/16-workstream-frontend-execution-register-2026-12-19.md`.
- Original path: `DOCS/ULMS-16-Workstream-Frontend-Execution-Register.md`.
- Both enumerate the same 16 workstream scopes, but the original register's 16-row overview includes explicit per-workstream execution status and evidence summaries (for example, PLANNED, PARTIAL and IN PROGRESS), while the development overview lists the 16 scopes without a corresponding status column. The development register has detailed implementation records in later sections, but the overview does not provide equivalent status visibility.

Reconciliation action: preserve the richer detailed records from both repositories, then align a concise status/evidence field for all 16 workstreams in both native register formats. Derive each status from current mainline source and tests; do not infer completion from roadmap labels, frontend screens or stacked draft PRs. This is an additional parity item and does not change module or workstream completion status.


### Stacked delivery branch reconciliation — 27 December 2026

The development repository's historical LIB-001/LRN-001/COM-002 stacked branch chain was compared with current main rather than merged wholesale:

- Development PR #687 (LIB-001 API foundation) was closed as superseded. Current main already contains the library catalog API, its native migration `0054-library-catalog.ts`, module registration, strict tenant-owned storage, transactional outbox integration, hardened plain-object/input validation, and service/migration tests. The branch's proposed migration `0056-library-catalog.ts` is stale and would conflict with the current migration sequence.
- The branch's proposed standalone `LibraryCatalogWorkspace` is also not required as-is: current main already mounts `LibraryWorkspace`, which includes authenticated tenant-scoped catalog search/create, response validation, tenant/session data clearing, retry/error/empty states, and digital-resource workspace integration.
- Development PR #689 contains a distinct learning increment: course-offering selection and response validation in `LearningWorkspace`. The current mainline `LearningWorkspace.tsx` does not yet include the branch's `learning-offerings` helper; this remains a candidate for selective port after review against current course-offering and enrollment contracts.
- Development PR #691 contains distinct notice/audience targeting work: notice publishing APIs, per-notice audience policies, bounded recipient resolution and a communications workspace. Current mainline has tenant audience-segment APIs but not the complete notice publishing/audience-policy stack in those branch paths. This work remains a candidate for selective port, not an accepted complete lifecycle.
- Development PR #692 contains the stacked learning/communications changes plus a library UI implementation that duplicates an already more integrated mainline `LibraryWorkspace`. Do not merge the stacked branch directly; extract only still-missing learning and communications increments after current-main integration and tests.

The original stacked branches are hundreds of commits ahead and hundreds behind current main with a merge base at the 20 December execution snapshot. They are unsafe to merge wholesale. PR #687's superseded code is retained as historical evidence; PRs #689, #691 and #692 remain under selective reconciliation. No module completion or production acceptance is inferred from this audit.


## Live parallel-engineering checkpoint — 2026-12-28

This checkpoint records the latest mainline commit evidence observed during the 2026-12-28 repository inspection. It is an incremental status receipt, not a full tree-parity audit or a module-acceptance declaration.

### Current mainline activity observed

- Development repository `developulms/ulms`: latest observed commit `b6084c5d54471c6233ce95f7e5fc3ce950fbc30c` — `fix(fin): validate current student ledger state before append (#1298)`. The immediately preceding observed increments include MAC deployment-worker append-only lease history (#1297), payment-intent current-state validation (#1296), fee/refund ISO currency validation (#1295/#1294), and tenant-scoped MongoDB filter snapshot hardening (#1293).
- Original repository `helloinnovators4/ulms`: latest observed commit `170e4d0fc368dc83c210f967b4e143ed5d88222a` — `feat(finance): add tenant-bound payment intent and verified events (#443)`. Nearby observed increments include immutable receipt policy (#442), admissions transactional outbox enforcement (#441), and programme evidence updates.

### Reconciliation implications

- Both repositories remain active and contain distinct, valuable implementation histories. Continue to preserve each repository's native API, frontend, migration, test-runner, workflow and package-manager conventions.
- The latest observations show finance, platform operations/MAC and tenant-data-boundary work progressing in parallel. They do not prove all 16 workstreams are equally advanced or that the two repositories are source-equivalent.
- The existing 91-module register remains evidence-gated: In Progress denotes partial/active implementation, not completion. No module is promoted by this checkpoint.
- Exact-head workflow results, current open-PR mergeability, full tree-level path/blob comparison, all 36 known catalogue evidence differences, all 16 workstream status parity and live deployment/tenant acceptance still require separate verification. No CI pass, merge, deployment or production acceptance is inferred from commit search alone.

### Next execution batch

1. Refresh both default-branch heads and enumerate open/draft PRs with exact-head checks.
2. Reconcile the 36 module evidence-drift rows against current source, tests and merged commits; preserve repository-specific evidence.
3. Align status/evidence visibility for all 16 workstreams in each repository's native register.
4. Select independent current-mainline module increments across platform/security, academic/learning, finance/library, MAC/MAD, integrations/offline and operations; avoid stale stacked branches.
5. Keep every module In Progress until its complete lifecycle, tenant/security, persistence, UI/API, automated, operational and live acceptance gates are demonstrated.


### Learning-workspace selective-port recheck — 2026-12-28

A fresh default-branch source inspection supersedes the earlier stacked-branch note that described the course-offering helper as merely a candidate for selective port:

- Development mainline now contains `apps/web/src/learning-offerings.mjs` (blob `804073329269bae372169bff2731a3af1c1a0874`), its declaration `learning-offerings.d.mts`, and focused tests `learning-offerings.test.mjs` (blob `f0720e6482187783526c82e7c24295fe5248c9d9`).
- Current `LearningWorkspace.tsx` imports and uses `parseActiveLearningOfferings` and `learningOfferingLabel`. It loads active offerings from the authenticated academic API, rejects invalid/mixed-tenant offering responses, scopes instructor assignment loads and mutations to the selected verified offering, and invalidates pending requests and tenant-scoped state on tenant/session changes.
- The development workspace regression suite also covers offering-bound responses and stale asynchronous work. These are frontend contract/workspace safeguards; they do not prove backend authorization, database tenant isolation, or live authenticated acceptance.
- The recovered/original repository's inspected default-branch path inventory lists `LearningWorkspace.tsx` and the learning-offerings helper as development-only paths, so source parity in the original repository is not established by this finding.

Reconciliation action: retain the development implementation and its tests; do not re-port the stale PR branch or duplicate the helper. Update the original repository's learning frontend only through a deliberate architecture/toolchain-aware port after reviewing its current App routing, API contracts, package scripts and test conventions. Keep LRN-001 In Progress until backend and replica-set/browser/tenant acceptance gates pass.


### COM-004 render-boundary hardening — 2026-12-28

A current-main implementation increment was committed directly to `developulms/ulms`:

- Source: `services/api/src/notifications/communication-template.policy.ts`, commit `387452527f9c5fdfa547b7b5fbf21395fd2f2fed`.
- Tests: `services/api/test/communication-template.policy.test.cjs`, commit `9319f346d40c7bdfee1b9476228a6f51390358af`.
- The renderer now re-normalizes the supplied template at the final render boundary and uses only the validated immutable snapshot for declared/required-variable checks and final subject/body rendering.
- Regression tests cover forged duplicate variable declarations, accessor-backed template fields and proxy reflection traps; the test asserts hostile getters/traps are not executed.

Security boundary: this hardens the in-process rendering policy only. It does not complete COM-004 persistence, template CRUD/approval, IAM/ABAC, audit/outbox, channel-specific output encoding, delivery-provider integration, browser E2E or replica-set tenant-isolation acceptance. COM-004 remains In Progress.

Verification: the GitHub workflow lookup for exact test commit `9319f346d40c7bdfee1b9476228a6f51390358af` returned no associated workflow runs at the time of this check. Do not treat the source/test commits as CI-verified until exact-head CI and security workflows are observed passing.


### COM-002 persisted-membership snapshot hardening — 2026-12-28

A further implementation increment is present on the development repository's open COM-002 branch `fix/com-002-persisted-membership-validation-20261228` (PR #1299), not yet merged to main and not yet ported to the original repository.

- Source commit: `b540ce9516d168980892db82983a7f43a41ec48c`.
- Regression-test commit: `d64e266842254033feaa4d6f235399577ac0aad3`.
- Membership documents are snapshotted from own data descriptors; accessors, inherited records and proxies are rejected without invoking their traps.
- Persisted role arrays are bounded to 200 canonical role codes and must be dense native arrays containing only own data entries; sparse, accessor-backed, decorated and proxied arrays cannot qualify a recipient through a role selector.
- Existing trusted-tenant, active-membership, selector bounds, 5,000-recipient limit and optional transaction-session behavior are preserved.
- Direct explicit-user resolution remains supported when a membership has no role assignments.

Acceptance boundary: this is recipient-boundary hardening only. It does not complete canonical cohort/department/campus membership sources, dispatch-time re-resolution, preferences/consent enforcement, delivery receipts/retries, live replica-set cross-tenant acceptance or authenticated browser E2E. COM-002 remains In Progress.

Verification: exact-head workflow lookup for `d64e266842254033feaa4d6f235399577ac0aad3` returned no associated runs at the time of this checkpoint. The branch remains draft/unmerged; no CI pass or module completion is claimed.


### OFF-002 IndexedDB identity-snapshot correction — 2026-12-28

A focused implementation correction was committed on the development repository's existing OFF-002 branch `feature/off-002-indexeddb-local-persistence` (PR #701), which is stacked on the digital-library delivery branch and is not merge-ready.

- Implementation commit: `2ab04f05e5b0b61dcb0e96d5ddcbfe7d3a5e21f8`.
- Regression-test commit: `dd7c254450107df8d66df4a5104c2c8aadd7de82`.
- Corrected the store's captured-identity usage: writes now persist tenant and subject identifiers from the immutable identity snapshot, rather than rereading a caller-mutable identity object after store creation.
- Extended the identity-mutation regression test to assert persisted tenant, subject and compound scope metadata remain bound to the original authenticated identity.
- Corrected a literal escaped newline sequence in the source declaration while editing the same boundary; the resulting source now contains ordinary line separation.

Acceptance boundary: OFF-002 remains In Progress. This does not complete authenticated session lifecycle integration, secure logout/tenant-switch clearing, durable sync queue/conflict handling, service-worker coordination, quota/eviction strategy, browser IndexedDB E2E, or replica-set/server reconciliation acceptance. The original repository has not received a code port because its matching OFF-002 implementation and dependency structure have not been established. Exact-head CI lookup returned no workflow runs at the checkpoint; no test/CI pass is claimed.


### Follow-up CI evidence — COM-002 and COM-004 — 2026-12-28

The COM-002 exact-head workflows for regression-test commit `d64e266842254033feaa4d6f235399577ac0aad3` subsequently completed successfully:
- ULMS CI: `52210988758` — success (workspace install, typecheck, build and tests).
- CodeQL: `52210988788` — success.
- Repository governance: `52210988739` — success.
- API container image: `52210988769` — success.
- Dependency review: `52210988719` — success.

The earlier COM-004 test commit also completed ULMS CI successfully (run `52210798791`) and API container build successfully (run `52210798848`); repository governance had passed. CodeQL run `52210798839` was still running at the last recorded poll.

These are CI results only. The corresponding draft PRs remain unmerged and reported mergeability false at the latest PR inspection; no module acceptance promotion or production deployment is claimed. COM-002 still requires live end-to-end recipient/consent/delivery acceptance; COM-004 still requires persistence, approval, IAM/ABAC, delivery-provider and browser acceptance.


### COM-004 CodeQL follow-up — 2026-12-28

CodeQL run `52210798839` for the COM-004 test commit `9319f346d40c7bdfee1b9476228a6f51390358af` subsequently completed successfully. Combined with previously recorded successful ULMS CI, API container build and repository governance, all observed automated checks for that commit are green. This does not resolve the PR's mergeability conflict or outstanding runtime acceptance gates.


### Mainline catalogue and OFF-002 / library branch reconciliation — 2026-12-28

A fresh read of the development repository's default-branch canonical catalogue and the current stacked PRs supersedes older planning snapshots and the provisional OFF-002 branch interpretation above:

- Canonical catalogue `docs/ULMS-91-Module-Catalog.md` reports **91 atomic modules; 91 In Progress; 0 Planned; 0 fully implemented and verified; 0 production-accepted**. The 91 In Progress labels mean partial/active delivery, not completion. Historical 12/79 and 34/57 snapshots in earlier notes/PR descriptions are not current status authority.
- Canonical OFF-002 implementation on `main` is `apps/web/src/scoped-offline-cache.mjs` with its corresponding tests. It partitions approved read-only content by tenant and user, validates payloads and stored entries, bounds TTL, and binds tenant/session lifecycle cleanup. Its catalogue row still lists browser E2E, quota/migration/cross-tab handling and durable sync/conflict resolution as outstanding.
- PR #701 (`feature/off-002-indexeddb-local-persistence`, head `dd7c254450107df8d66df4a5104c2c8aadd7de82`) is a stacked, draft branch based on PR #699, not the canonical OFF-002 implementation. Its `offline-data-store.mjs` is an alternative adapter and must not be merged as a competing OFF-002 store. The identity-snapshot correction recorded above is branch-only; exact-head workflow lookup returned no runs. Retain only independently valuable tests/requirements after reconciliation against the canonical adapter.
- PR #699 is itself draft and stacked on ANA-001. PR #701 also contains library loans and holds (candidate LIB-003/LIB-004 scope), which must be reviewed and split/rebased against the current mainline catalogue and dependency graph rather than merged through the OFF-002 branch.
- REC-002 PR #723 remains a draft stacked on REC-001. Its review-queue endpoint is permission-gated, uses the tenant-scoped collection factory, returns submitted assessments only, is bounded to 100 and writes a transactional outbox event. Exact-head CI, CodeQL, API image, governance and dependency-review runs all succeeded (head `bb5ba6811be855888af44e6ffa02bc16015ce2e4`). Replica-set tenant isolation, institution-approved role/ABAC mapping, browser E2E/accessibility and regulatory policy acceptance remain open.
- Current exact-head checks were also observed successful for COM-002 (head `d64e266842254033feaa4d6f235399577ac0aad3`) and FIN-007 (head `6e19d9182242f9950f5a296a474b3d6f6f2a6f8a`): ULMS CI, CodeQL, API container image, repository governance and dependency review. COM-004 head `4ba4f041e71b9fdacabb1fbac83081a94aeb295f` has the same five check categories successful. All three PRs remain draft/unmerged and currently report `mergeable=false`; green checks do not override the mergeability/dependency and acceptance gates.

Reconciliation rule: do not promote or port branch-only work until it is compared to the canonical mainline source and exact module row. Do not mark any module complete based on a policy helper, draft PR or green CI alone. Keep both repositories' catalogues and parity registers synchronized only with verified, path-specific evidence.


### LIB-003 loan-token boundary hardening — 2026-12-28

A focused defensive validation increment was committed to the development repository's stacked library/offline branch `feature/off-002-indexeddb-local-persistence` (PR #701):

- Service commit: `2d25dc68b43bb1ff8320fa317b1d0520acb8eb26` in `services/api/src/library/library-loan.service.ts`.
- Regression-test commit / current branch head: `94586f03d93cccb508e53223460bfb59aa132e9c` in `services/api/test/library-loan-service.test.cjs`.
- Loan mutation concurrency-token validation now rejects JavaScript Proxy objects before prototype/key/descriptor reflection, preventing hostile proxy traps from running while parsing `expectedUpdatedAt`.
- Regression coverage asserts proxy reflection traps are never invoked and the service rejects the token as a bad request.

Verification: exact-head workflow lookup for `94586f03d93cccb508e53223460bfb59aa132e9c` returned no runs at this checkpoint; no test/CI pass is claimed. PR #701 remains draft, stacked on draft PR #699, and reports `mergeable=false`. This is branch-only LIB-003 candidate hardening, not a mainline release or module acceptance. The duplicate OFF-002 adapter in the same branch remains excluded from canonical integration.


### MAC credential broker input-boundary hardening — 2026-12-28

Development repository PR #1079, branch `implementation/mac-credential-broker-boundary`, received an additional security and correctness increment:

- `services/api/src/mac/mac-credential-broker.ts`, commit `56e95a8efa40a83bbfe4e20539de7ce97bfc33a7`: credential scope is now snapshotted from exactly five enumerable own data properties; Proxy objects, accessors, inherited/non-plain objects and extra/missing keys are rejected before resolver invocation. The frozen snapshot, not caller-owned mutable input, is passed to the secret resolver.
- The canonical vault reference prefix now uses the same validated identifier representation as its path matcher. This fixes a mismatch where colon-bearing tenant/account IDs were permitted by validation and the regex but were percent-encoded by the prefix check and rejected.
- Regression tests in `services/api/test/mac-credential-broker.test.cjs`, final branch head `88fa8268f07a2520ef95a3130b79d0af89afbded`, cover proxy/accessor non-execution and valid colon-bearing identifiers.

Verification: exact-head push workflow lookup returned no runs at this checkpoint; tests and CI are therefore **not yet verified**. PR #1079 remains draft and stacked on `implementation/mac-privileged-queue-claims`; no live secret-manager adapter is connected, and deployment remains default-deny. This branch increment does not complete IAM-008, MAC credential governance or any deployment lifecycle module.


### MAC provider-topology input-boundary hardening — 2026-12-28

Development repository PR #1075, branch `implementation/mac-topology-selection-policy`, received defensive input normalization:

- Source commit `980bb9c3d329c3c80c8a249983cdaf8906856a98`, `services/api/src/integrations/hosting-topology-selection-policy.ts`: plain records now reject proxies, symbols, non-enumerable/accessor properties and inherited/non-plain prototypes before property reads. Provider inventory, request components, provider capability arrays and workload capability arrays are copied from dense bounded native arrays; proxy arrays, sparse arrays and decorated arrays fail closed before policy evaluation.
- Regression test commit / branch head `7d08cde4579f41d816d2993736e92b71d351029e`, `services/api/test/hosting-topology-selection-policy.test.cjs`: covers proxy provider/request arrays, proxy provider objects, accessor-backed request fields and proxy capability arrays, asserting traps/getters do not execute.

Verification: no exact-head workflow runs were returned for this PR #1075 branch at this checkpoint. The change is committed but not test/CI-verified. PR #1075 remains draft and stacked on the hosting-provider registry branch. Provider topology selection still reports `executionAuthorized: false`; it does not provision infrastructure or establish live provider connectivity.

MAC credential broker PR #1079 has governance, dependency-review and API-container checks successful for commit `88fa8268f07a2520ef95a3130b79d0af89afbded`; ULMS CI/typecheck/build and CodeQL were still in progress at the last poll. No complete CI/security pass is claimed yet.
