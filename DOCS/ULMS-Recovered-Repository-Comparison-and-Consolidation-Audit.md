# Recovered Repository Comparison and Consolidation Audit

**Audit date:** 2026-12-10  
**Canonical implementation repository:** [helloinnovators4/ulms](https://github.com/helloinnovators4/ulms)  
**Additional source repository:** [developulms/ulms](https://github.com/developulms/ulms)

## Executive decision

Keep `helloinnovators4/ulms` as the canonical implementation repository. Treat `developulms/ulms` as a source of additional implementation, documentation, governance and infrastructure material to be reviewed and selectively reconciled. Do not replace either repository wholesale and do not infer implementation completion from file counts, catalog entries, UI scaffolds or documentation alone.

The repositories have materially different layouts, dependency baselines, CI workflows, application/service boundaries and implementation histories. A safe consolidation requires domain-by-domain porting, dependency and API compatibility review, tenant/security review, tests and acceptance evidence.

## Snapshot evidence

The tree comparison used these exact main-branch commits:

- Original: `fd6f65faeaf7b1a08624ef80d6f3c629af2ff3ba` (after Phase 89 merge).
- Develop: `06d23afb4728a07fdca8d77959e2bb3227f8b667`.

The recursive Git trees were not truncated.

| Measure | Original | Develop |
|---|---:|---:|
| Tracked blob files | 346 | 216 |
| Shared paths | 17 | 17 |
| Paths unique to this snapshot | 329 | 199 |
| Shared paths with different blob content | 17 | 17 |

These are snapshot counts, not quality scores or module-completion measures. The shared-path comparison indicates the files at all 17 shared paths differ; those files require semantic review before any copy or merge.

## Verified additional material in develop repository

The develop snapshot contains additional paths not present in the original snapshot, including:

- `.github/CODEOWNERS`, Dependabot configuration, pull-request template, CodeQL, Dependency Review and repository-governance workflows.
- `CONTRIBUTING.md` and `SECURITY.md`.
- `docs/architecture/` specifications for tenant isolation, identity/access, MongoDB runtime, migrations, transactions, transactional outbox and system-worker security.
- `docs/governance/mac-mad.md` and release governance.
- `docs/interface/approved-interface-foundation.md`.
- `docs/modules/` and `docs/roadmap/` catalog and status material.
- Additional frontend workspace files and module-catalog data.
- `infra/`, `packages/`, `services/`, `tests/` and `tooling/` workspace roots.

The develop README describes a 91-module catalog with 6 in progress, 0 fully implemented, 0 verified and 85 not started. That is a develop-repository snapshot and must not be copied as the original repository's module count without reconciling its canonical module register against the original DOC-001–DOC-122 and module-delivery records.

## Original repository strengths to preserve

The original snapshot contains substantial implementation and evidence that must not be discarded, including:

- The Phase 01–89 implementation and security/academic history.
- Tenant-scoped MongoDB access, OIDC/JWKS authentication foundations, deny-by-default authorization and audit boundaries.
- Academic Gradebook, assessment moderation/publication, immutable results, release history and student released-result workflows.
- Real three-member MongoDB replica-set transaction, rollback, concurrency, election and commit-retry acceptance tests.
- The Phase 89 MongoDB driver security remediation and its pinned dependency/runtime changes.

## Known inconsistencies corrected in this consolidation branch

1. Root README Node.js prerequisite updated from 20.11 to 20.19.0 to match the root/API engine baseline and MongoDB driver 7.10.0 runtime requirement.
2. README Phase 88 candidate wording reconciled to its merged PR #235 status.
3. README Phase 89 merged status and exact merge commit added.
4. Canonical DOCS register Phase 89 entry updated from candidate to merged, while retaining outstanding post-merge and production verification gates.

## CI and security observations

- The develop CI workflow uses Node.js 22, pnpm 10.17.1 and newer major versions of GitHub Actions; the original currently uses pnpm 9.15.0 and Node.js 20. The original's new Node.js 20.19 minimum is consistent with the MongoDB driver remediation. Do not copy the develop toolchain wholesale without testing lockfile, workspace, runtime and action compatibility.
- The develop CI sample starts a single-node MongoDB replica set for integration tests, while the original CI workflow provisions a three-member MongoDB replica set and exercises primary-election/transaction behavior. Preserve the stronger original acceptance topology unless a separately reviewed test demonstrates equivalent or stronger coverage.
- The original post-Phase-89 main CI run [48609951914](https://github.com/helloinnovators4/ulms/actions/runs/48609951914) subsequently completed successfully. Production runtime inventory and deployment verification remain outstanding.
- The develop main-branch `services/api/package.json` also pins MongoDB Node.js driver `7.10.0` and declares Node.js `>=20.19.0`; its dependency-remediation record documents the same SRV-validation security issue. The MongoDB driver fix is therefore present in both repository snapshots; the remaining cross-repository value is the surrounding test, governance and runtime-context comparison, not a second copy of the driver bump.
- The original repository's branch-protection API inspection returned 403 (integration permission unavailable). Therefore branch protection configuration is not verified by this audit.
- Security workflow presence in the develop tree is not proof that its workflows are enabled, passing or configured as required checks.

## Selective consolidation queue

| Priority | Candidate | Required action before adoption |
|---|---|---|
| P0 | Repository security and governance workflows | Compare permissions, triggers, required checks, action pinning, secrets and branch rules; run in a dedicated PR. |
| P0 | Architecture/security documentation | Reconcile against current original source and tests; preserve explicit limitations and canonical document IDs. |
| P1 | MAC/MAD governance and interface foundation | Map to original Phase 13/40+ implementation; verify permission and audit boundaries; do not imply operational telemetry/control exists where it does not. |
| P1 | Frontend workspace/module explorer | Compare route, auth, tenant context, API contracts, accessibility and design-system behavior; port only tested components. |
| P1 | Module catalog and roadmap | Reconcile identifiers, counts, dependencies and status evidence against original canonical registers before adopting any count. |
| P2 | Workspace/package/service/infra layout | Establish a migration map from original apps/api and apps/web; avoid duplicate service ownership or divergent package managers. |
| P2 | Release, backup, observability and deployment material | Verify operational procedures and environment-specific safety before treating as executable production guidance. |

## Non-negotiable consolidation rules

1. No wholesale branch merge or directory copy between the repositories.
2. Preserve original production/security acceptance tests and historical phase evidence.
3. Every adopted code change must pass frozen-lockfile install, lint, typecheck, unit/integration tests, build and applicable MongoDB replica-set tests.
4. Every tenant-scoped operation must derive tenant identity from verified server-side context; never trust a client-supplied tenant identifier as authorization.
5. MAC is platform control/configuration; MAD is operational visibility. Keep shared service, authorization and audit foundations, but do not conflate their responsibilities.
6. Demo data remains isolated synthetic non-production data; never automatically seed production.
7. Update roadmap, module status and document registers in the same change as the implementation they describe.
8. Mark a module complete only when its defined acceptance criteria and evidence are satisfied. Scaffolds, catalogs and partial workstreams are not completed modules.
9. Keep production readiness blocked until real deployment topology, secrets, identity provider, database privileges, backups/recovery, monitoring, security review and operational acceptance are verified.

## Immediate next work

1. Verify the final result of the post-Phase-89 main CI run.
2. Review and port the develop repository's CI/security governance improvements in isolated PRs.
3. Build a canonical path/API/dependency mapping for the frontend and backend before moving workspace code.
4. Reconcile module catalog identifiers and status counts before adopting the develop catalog.
5. Continue the highest-priority original-repository implementation gaps, especially institutional enrollment lifecycle decisions/coordination, production identity/MFA, worker/audit runtime provisioning, production MongoDB topology and offline/device security.

## Status

This document records a repository snapshot comparison and a selective consolidation plan. It does not claim that cross-repository consolidation is complete, that develop-only features are production-ready, or that ULMS is production-ready.


## Consolidation execution update — 2026-12-10

The following selective consolidation items have since been implemented in the canonical repository and verified on their exact pull-request heads:

- PR [#237](https://github.com/helloinnovators4/ulms/pull/237), merge commit `c31ebf997ea7f56deea8c216c2a34ec8bdd904c8): reconciled Phase 88/89 documentation and added this repository comparison audit to the canonical DOCS register.
- PR [#238](https://github.com/helloinnovators4/ulms/pull/238), merge commit `c236260fcaa76078ea1bafbb9a6092b93c42e716`: pins both canonical CI jobs to Node.js 20.19.0, matching the root/API engine baseline. The three-member MongoDB replica-set test remains intact.
- PR [#239](https://github.com/helloinnovators4/ulms/pull/239), merge commit `d0a3f3ecb948ee6197654a8a9ea13ff3a91aed10`: adds scheduled/PR CodeQL analysis, a lockfile-based dependency vulnerability audit, and a governance check for canonical project registers.

### Dependency remediation evidence

The initial lockfile audit identified 3 critical and 2 high-severity findings affecting Vitest, Tinypool, Rollup and Vite. PR #239 also updates the dependency manifests and lockfile:

- Vitest: `3.2.7` (patched line at or above 3.2.6).
- Tinypool override: `2.1.2`.
- Rollup override: `4.59.0).
- Vite: `6.4.6` (patched line at or above 6.4.4).

The exact-head `pnpm audit --audit-level high` job passed after these updates. Exact-head CodeQL, governance, docs, lint, typecheck, unit tests, build, and three-member MongoDB replica-set integration checks also passed before PR #239 was merged. Post-merge CI and CodeQL were started for merge commit `d0a3f3e`; their completion is tracked separately and must not be inferred from PR-head success.

### Updated consolidation status

- P0 repository security/governance workflow adoption: implemented in PR #239; exact-head checks passed. Repository branch-protection/ruleset configuration remains unverified because the connected integration previously returned 403 for administration-level inspection.
- P0 architecture/security document adoption: still requires semantic reconciliation against original source, canonical DOC IDs, and executable acceptance evidence; not complete.
- P1 MAC/MAD, interface foundation, frontend workspace and module catalog: still require domain-by-domain mapping and tested implementation; not complete.
- P2 workspace/infra/service layout: still requires migration mapping and operational verification; not complete.

The 91-module figure in the develop repository remains a source-repository snapshot only. The canonical module count and module completion statuses must continue to be taken from the original repository's canonical registers and evidence, not copied from develop.



## Tenant-isolation review continuation — Phase 90 (2026-12-10)

A source-level review of MongoDB Node.js driver 7.10.0 found that the native `FindCursor.filter()` method replaces its query. Because the tenant-scoped repository returned the native cursor after adding the tenant predicate, the caller could replace that predicate. The review also found that TypeScript-only `private` fields did not provide runtime encapsulation for the raw MongoDB collection and tenant identifier.

PR [#242](https://github.com/helloinnovators4/ulms/pull/242) merged as `5af6eb639fe5b286872edb442af8f398f1588704`. The fix wraps native cursors in a restricted `sort/limit/toArray` facade and uses ECMAScript private fields for the cursor, raw collection and tenant ID. Regression tests cover the bypass API and runtime state exposure. Exact-head PR checks and post-merge main CI, CodeQL, dependency audit and governance all passed; post-merge CI [48618656883](https://github.com/helloinnovators4/ulms/actions/runs/48618656883), CodeQL [48618625034](https://github.com/helloinnovators4/ulms/actions/runs/48618625034), dependency audit [48618624751](https://github.com/helloinnovators4/ulms/actions/runs/48618624751), and governance [48618625172](https://github.com/helloinnovators4/ulms/actions/runs/48618625172) completed successfully.

This is a specific repository-boundary correction, not proof of end-to-end tenant isolation across workers, caches, object storage, search, exports, analytics or deployed infrastructure. The remaining cross-system isolation and production acceptance work stays open.


## Live repository snapshot refresh — 2026-12-10 (after Phase 97)

This addendum refreshes the comparison without rewriting the earlier historical snapshot above. The recursive Git tree comparison was repeated against the exact current main commits:

- Canonical original `helloinnovators4/ulms`: `11bfcd7d9b45b2cf549a220b9b8655546f13359a` (Phase 97 merge).
- Additional source `developulms/ulms`: `06d23afb4728a07fdca8d77959e2bb3227f8b667`.

| Measure | Original | Develop |
|---|---:|---:|
| Recursive tree entries (including directories) | 378 | 252 |
| Tracked blob files | 361 | 216 |
| Shared paths | 19 | 19 |
| Shared paths with identical blob content | 0 | 0 |
| Shared paths with different blob content | 19 | 19 |
| Blob paths unique to snapshot | 342 | 197 |

These are exact tree-path/blob counts, not quality scores, feature counts or module-completion measures. The 19 shared paths all differ at the blob level and still require semantic review; a matching path is not evidence of equivalent behavior.

### Phase 97 consolidation execution

PR [#251](https://github.com/helloinnovators4/ulms/pull/251) merged on 2026-12-10 as `11bfcd7d9b45b2cf549a220b9b8655546f13359a`. It bounds tenant-scoped cursor materialization to a default of 200 rows and validates explicit limits from 1 through 500. Exact-head PR checks passed, including the three-member MongoDB replica-set integration, CodeQL, dependency audit and repository governance. Post-merge governance and dependency audit passed; post-merge ULMS CI and CodeQL were still running at the time of this refresh and must be checked before being recorded as passed.

This is persistence-boundary hardening, not a functional module completion. The canonical functional-module accounting remains 32 specified / 0 complete / 7 foundation-only / 25 not started (0%) as recorded by the module register; do not infer module progress from phase count or tree size.

### Current consolidation direction

The canonical repository remains `helloinnovators4/ulms`. The develop repository remains a source of selectively adoptable frontend, workspace, architecture, governance and integration material. Preserve the no-wholesale-merge rule. Continue with evidence-led mapping of the frontend/API architecture, module catalog, MAC/MAD control and visibility boundaries, and missing domain workflows. Keep production readiness blocked until the documented live identity-provider, database-role, deployment, backup/recovery, monitoring and operational acceptance gates are satisfied.
