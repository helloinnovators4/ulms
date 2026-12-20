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
