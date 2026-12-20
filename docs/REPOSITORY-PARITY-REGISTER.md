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
