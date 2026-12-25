# Repository parity register

**Canonical product:** one ULMS ecosystem represented in two independently governed GitHub repositories.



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


## Current repository and catalogue reconciliation — 2026-12-23

| Measure | Development mainline | Original mainline |
|---|---:|---:|
| Observed main head | `dec13f45fd709f663da4efdf2d05aa914413c8c4` | `59b4f6e92bc7311cab449639b9285b944178238f` |
| Recursive tree files | 1,160 | 503 |
| Canonical module catalogue snapshot | 91 In progress / 0 Planned | 75 In progress / 16 Planned |
| Fully verified/production-accepted whole modules | 0 / 0 | 0 / 0 at the inspected catalogue snapshot |

The tree counts are file counts, not module counts or a measure of code quality. The catalogues represent different snapshots and must not be silently overwritten or treated as synchronized. The original repository's existing `docs/modules/catalog.md` is retained as its own snapshot. The development catalogue is mirrored separately as `docs/modules/catalog-development-mainline-2026-12-23.md` so reviewers can compare row-level changes without erasing the original's historical state.

### Documentation mirror in progress

- PR #354 mirrors the 2026-12-23 global ecosystem research and implementation audit into the original repository's lowercase `docs/research/` tree.
- The same PR adds the development mainline catalogue snapshot under a distinct filename for comparison.
- At the time of this checkpoint, PR #354 is open; its verification workflows are still running. Do not call the mirror merged or CI-verified.
- This is documentation parity only. No source-code, frontend, API, migration or production parity is implied.

### Current engineering rule

Continue path-level reconciliation using stable module IDs and explicit evidence. Preserve original-only implementations until the development repository has equivalent tests and acceptance. Reconcile the two catalogue snapshots through reviewed row-level decisions; do not bulk-copy the 91-row development catalogue over the original's 75/16 snapshot.


## Post-mirror exact-head checkpoint — 2026-12-23

This section supersedes the earlier "documentation mirror in progress" status for PR #354.

| Measure | Development repository | Original repository |
|---|---:|---:|
| Default branch head | `4d0e42a410c8564b4e933bea5b14add7bdb3800d` | `85db1bcd1f0e051bd49ed21b1ad7f7f09cb57da7` |
| Recursive tree files | 1,160 | 505 |
| Catalogue rows | 91 | 91 |
| Catalogue status | 91 In progress / 0 Planned | 75 In progress / 16 Planned |
| Whole modules verified complete | 0 | 0 in inspected catalogue snapshot |

### PR #354 result

- Original repository PR #354 is **merged** at `85db1bcd1f0e051bd49ed21b1ad7f7f09cb57da7`.
- It mirrors the 2026-12-23 global ecosystem research audit and adds a separately named development-mainline catalogue snapshot.
- Its exact-head CodeQL, canonical-register verification, dependency audit, TypeScript/JavaScript analysis, repository verification and MongoDB replica-set workflows completed successfully.
- The original repository's own `docs/modules/catalog.md` remains unchanged as the historical 75 In progress / 16 Planned snapshot. The development catalogue is preserved separately for comparison.
- Documentation parity has improved; source-code, API, frontend, migration, release and production parity are not established.

### Newer development-only work after this mirror

The development repository has since merged PR #1048 (regional privacy/cross-border/AI governance) and PR #1049 (PPL-005 document-policy boundary hardening). PR #1051, #1052 and #1053 are separate development branches under validation and are not represented as merged in this original-repository snapshot.

### Reconciliation rules

1. Do not overwrite the original 75/16 catalogue snapshot with the development 91/0 status.
2. Compare module rows by stable ID and acceptance evidence; preserve original-only code until equivalent tests and acceptance exist.
3. Mirror research and governance docs with source commit references and exact-head CI evidence.
4. Continue path-level source comparison; tree counts are not module counts or quality measures.
5. Report production acceptance separately from CI success and code presence.


## Corrected live repository and catalogue reconciliation — 23 December 2026

This section supersedes the earlier tree counts and clarifies the two distinct catalogue paths in the original repository. Counts below were recomputed from recursive Git trees and parsed catalogue rows on the repositories' current `main` branches during this audit.

| Measure | Development repository (`developulms/ulms`) | Original repository (`helloinnovators4/ulms`) |
|---|---:|---:|
| Recursive tree entries | 1,233 | 530 |
| Shared relative paths | 106 | 106 |
| Repository-only relative paths | 1,127 development-only | 424 original-only |
| Canonical 91-module catalogue | `docs/modules/catalog.md` | `DOCS/ULMS-91-Module-Catalog.md` |
| Canonical catalogue rows | 91 | 91 |
| Canonical status | 91 In progress / 0 Planned | 91 In progress / 0 Planned |
| Whole modules verified complete | 0 | 0 |

**Path comparison interpretation:** 106 is the number of relative file paths present in both recursive trees. It does not prove those files have identical content, and path-only comparison does not establish functional or release parity. The 424 original-only and 1,127 development-only paths demonstrate substantial repository divergence; do not bulk-copy either tree over the other.

### Catalogue-path correction

- The original repository's canonical 91-row catalogue is `DOCS/ULMS-91-Module-Catalog.md`, with 91 In progress and 0 Planned.
- The original repository also contains `docs/modules/catalog.md`, a distinct delivery-branch snapshot with 75 In progress and 16 Planned. It is not the canonical current primary catalogue and must not be used alone to describe primary-main status.
- The development repository's canonical current catalogue is `docs/modules/catalog.md`, with 91 In progress and 0 Planned.
- Each canonical catalogue contains 91 module IDs. A row-level comparison found 85 identical rows and six evidence differences: PPL-001, PPL-002, PPL-003, FIN-002, FIN-003 and FIN-006. Most differences reflect later development-mainline evidence. FIN-002 also contains duplicated outstanding-work text in the original row and requires a reviewed cleanup.
- All 91 modules remain In progress; 0 whole modules are verified complete. A route, policy, test file or partial PR does not establish module acceptance.

### Current post-mirror changes and active work

- Development mainline merged PR #1048 (regional privacy, cross-border and AI governance controls), #1049 (PPL-005 document-policy hostile-input hardening), and #1058 (91-module workstream count correction).
- Development PR #1054 has a newer official-source research refresh on its branch, including OpenAPI 3.2.1, OpenTelemetry semantic conventions 1.46.0, ISO 21001:2025 and the enacted EU AI Act Digital Omnibus timeline. It remains a draft and has no reported exact-head workflow runs.
- Original PR #353 has the matching research-source refresh on its branch; it remains a draft and is not mergeable at the latest inspection.
- Development PR #759 advances COM-001's frontend announcement command/response contract with strict data-only input validation, tenant-scoped audiences, a 100-scope cap and explicit-offset timestamps. Its latest exact-head CI and CodeQL are in progress; it remains a draft.
- Development PRs #1050 and #1051 have successful reported exact-head checks but remain drafts; do not merge them without completing review and lifecycle scope.
- The 91-module catalogue is a planning/traceability baseline. Production readiness, module completion and frontend acceptance remain unverified until each module passes its own API, authorization, tenant isolation, persistence, audit/outbox, UI, accessibility and integration criteria.

### Reconciliation action

1. Keep both canonical 91-row catalogues and preserve the original-only 75/16 delivery snapshot as historical evidence.
2. Reconcile the six differing module rows by stable ID and explicit evidence; preserve original-only implementation and tests until equivalent development-mainline behavior is proven.
3. Compare shared paths by blob/content hashes and module ownership before selecting changes.
4. Mirror research updates with source commit references, but do not imply source-code parity from documentation parity.
5. Continue all 16 workstreams in parallel, including whole-project frontend integration; maintain a 91-row acceptance ledger with explicit verified evidence.


### Blob-only comparison clarification

The preceding 1,233 / 530 totals count all recursive tree entries, including directories. For direct comparison with the exhaustive blob inventory, the current mainline blob-only figures are:

| Measure | Development repository | Original repository |
|---|---:|---:|
| Blob/file entries | 1,160 | 505 |
| Shared blob paths | 93 | 93 |
| Shared paths with identical blob SHA | 44 | 44 |
| Shared paths with different blob SHA | 49 | 49 |
| Development-only blob paths | 1,067 | 1,067 |
| Original-only blob paths | 412 | 412 |
| Blob-path Jaccard similarity | 5.92% | 5.92% |

The exhaustive path inventory is preserved in development PR #1057. The 412 original-only paths and 49 differing shared paths must be reviewed semantically; matching names or path counts do not establish equivalent behavior.

The catalogue-path correction above is also important: the original canonical catalogue is uppercase `DOCS/ULMS-91-Module-Catalog.md` (91 In progress / 0 Planned). The original lowercase `docs/modules/catalog.md` is a separate historical 75/16 delivery snapshot. Both repositories' canonical 91-row catalogues contain 85 identical module rows and six evidence differences (PPL-001, PPL-002, PPL-003, FIN-002, FIN-003 and FIN-006). All 91 remain In progress, with 0 whole modules verified complete.


## PPL-005 continuation — proxy trust-boundary review — 2026-12-25

- Primary PR #1147 advanced beyond the earlier getter-trap snapshot approach. Code review identified that a hostile JavaScript Proxy can also spoof `getOwnPropertyDescriptor` results; descriptor snapshots alone are therefore not a sufficient trust boundary for arbitrary proxies.
- The current PR head rejects Proxy objects at the API boundary using Node's `util.types.isProxy` before descriptor reflection, then snapshots ordinary own enumerable data properties into a null-prototype record. Regression tests cover getter traps, descriptor-spoofing traps, persisted metadata, release metadata and reflection failures.
- Current primary PR head: `2cac147feefa6026f01886cc4ba83ae209c57d54`. Four exact-head checks (governance, workspace install/typecheck/build, dependency review and CodeQL) were queued at the last observation. API image check status is not yet available at this head. Do not claim pass or merge until all required checks complete.
- Companion parity remains unresolved: its recursive main-tree search did not find an equivalent `person-document-policy` path or named document/credential implementation. This is a path-level evidence gap, not proof the capability is wholly absent. Perform a bounded architecture review before implementing an equivalent in its native architecture; do not copy primary files blindly.
- PPL-005 remains In progress and not live-accepted. Storage encryption, scanning, authenticated APIs, durable persistence, retention/legal hold, credential signing/verification, user workspaces and replica-set/browser acceptance remain open.


## ANA-003 continuation — export policy proxy trust boundary — 2026-12-25

- Primary draft PR #1146 was reviewed after PPL-005 exposed that descriptor snapshots alone do not defeat a Proxy that spoofs `getOwnPropertyDescriptor`. The analytics export policy used the same descriptor-snapshot pattern in its strict record and array validators.
- The branch now rejects Proxy objects before reflection for both strict records and bounded string arrays, using Node's `util.types.isProxy`; tests cover spoofed trusted-context descriptors, report descriptors and array-element descriptors, alongside the prior getter/reflection cases.
- Latest PR #1146 head: `f9fbdfe535ede25ae41760043f62a979b32f6df8`. Governance, dependency review, CodeQL, workspace build/typecheck and API image checks were queued at the last observation. Do not claim passing checks or merge until all exact-head checks complete.
- This is a primary-only security increment at present; companion parity must be checked by semantic source mapping before any port. ANA-003 remains In progress: durable export jobs/outbox, encrypted artifact storage, execution worker, delivery integration, authenticated API/UI and acceptance remain outstanding.


## FIN-006 continuation — refund record proxy trust boundary — 2026-12-25

- Review of draft PR #1091 found the same descriptor-spoofing exposure: `Object.getOwnPropertyDescriptors` can invoke Proxy reflection traps and return spoofed descriptors. The refund policy now rejects Proxy inputs before reflection using Node's `util.types.isProxy`, while retaining own enumerable data-property snapshots for ordinary objects.
- Added regression coverage for descriptor spoofing at refund request and persisted refund-record boundaries. Latest PR head: `e52c061fa42b63ef4b524bb7d942c0eba4166eb5`; no exact-head check runs were returned at the last observation. Do not claim passing checks or merge.
- FIN-006 remains In progress. Transactional refund reservations, ledger reversal, provider refund adapters, durable audit/outbox, authenticated APIs, workspaces and replica-set/browser acceptance remain open. Companion semantic parity review is still required.
