

### MAC credential broker CI verification correction — 2026-12-28

Follow-up exact-head workflow lookup for development repository PR #1079 commit `88fa8268f07a2520ef95a3130b79d0af89afbded` confirms all five required automated check categories completed successfully: ULMS continuous integration, CodeQL, ULMS API container image, repository governance and dependency review. This supersedes the earlier in-progress/no-runs wording above. PR #1079 remains draft and stacked; mergeability and live secret-manager/tenant acceptance remain unresolved. No module completion is claimed.

For development PR #1075, exact-head lookups for both `pull_request` and `push` events at `7d08cde4579f41d816d2993736e92b71d351029e` returned no workflow runs. The topology hardening remains unverified; do not infer test success from the committed regression tests. Provider execution remains disabled.


### FIN-006 fractional UTC timestamp correction — 2026-12-28

A defect was found in the development repository's draft refund/approval policy's UTC instant validator: its regular expression accepted one-to-three fractional-second digits, but the round-trip comparison rejected valid one- and two-digit fractions because JavaScript `Date#toISOString()` always emits three digits. Fixed in development branch `feature/fin-006-refund-adjustment-policy`:

- Source commit `e3ea8bd2281ff444fd722ba0ca56c84444a0ebf0`, `services/api/src/finance/refund-adjustment-policy.ts`: normalize accepted fractional seconds to three digits before canonical round-trip comparison. Calendar-invalid dates remain rejected; request output remains canonical ISO UTC.
- Regression-test commit / current branch head `8163934a67e6974e8a4849a9af60860ef11cce73`, `services/api/test/refund-adjustment-policy.test.cjs`: covers one-, two- and three-digit fractions for both refund request and approval timestamps.

Verification: push workflows were queued/pending at this checkpoint (ULMS CI, CodeQL, repository governance); no test or CI pass is claimed yet. Development PR #740 remains draft and unmerged; the fix does not implement refund persistence, atomic balance reservation, approval authorization, ledger reversal or payout.


### Two-repository engineering parity snapshot — 2027-01-02

This checkpoint records the observed repository state before further cross-repository backports. It is a reconciliation register, not a claim that the repositories are currently identical.

- Primary development repository: `developulms/ulms`, default branch `main`, observed head `305f02c357082589c94413fd6cfca2aa261b65fe`, recursive Git tree: 1,486 paths.
- Original repository: `helloinnovators4/ulms`, default branch `main`, observed head `0f6c6c94739be7e35a6cbcbcea4426a0fa844926`, recursive Git tree: 780 paths.
- Both trees were complete (GitHub did not mark either recursive tree as truncated). The path sets differ materially; the primary repository has many additional application, API and regression-test paths, while the original repository retains a distinct `DOCS/` programme including its 91-module traceability and acceptance registers.
- The repositories must not be made "equal" by replacing one tree with the other. Preserve original-only documentation and implementation, and reconcile by domain, file history, API contract and tests.

#### AI product changes and backport boundary

The primary repository has merged AI capability-integrity changes in PRs #1453 and #1454 (product-specific tool-grant validation and rejection of empty grants), plus an AI configuration acceptance-documentation correction in PR #1452. The original repository has an AI product workspace and its own `apps/api/src/ai/agent-product-profiles.ts` contract, but does not have the same server-side `allowedToolIds` profile model or `/agent/products` capability endpoint. Therefore those exact code changes are not mechanically portable. A proper backport requires an equivalent authorization contract and tests in the original repository's own API architecture; do not copy frontend validation that depends on a non-existent endpoint.

#### Reconciliation rules

1. Keep both repositories independently buildable and preserve each repository's unique files.
2. Port shared fixes only after matching the source and destination contracts and updating destination-specific tests.
3. Record each backport with source commit, destination commit, affected paths and exact verification results.
4. Do not equate catalogue route coverage, workflow labels or a merged PR with module operational acceptance.
5. Keep live provider, tenant-isolation, hosting and deployment claims separate from static source or CI evidence.

This snapshot does not claim whole-ecosystem completion, live production acceptance, or full repository parity.